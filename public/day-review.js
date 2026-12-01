import { DDcompletion, DDprogressLabel } from "./planner.js";
import { DDduration, DDtimeText, DDdefaultMinutes } from "./measure.js";
import { DDnoteTags, DDtagText } from "./note-tags.js";
import { DDmediaTitle } from "./media.js";
import { DDlifeItems, DDsectionTint, DDsectionPath } from "./life-board.js";
import { DDcarriedText } from "./engine.js";
import { DDdueOn, DDdueName, DDdueBetween, DDdueText } from "./deadlines.js";
import { DDtodoDueItems, DDtodoLists } from "./todos.js";
import { DDCalendarWeek, DDWeekReview, DDCalendarModes, DDCalSections } from "./calendar-week.js";
import { DDaddDays, DDvalidDate } from "./dates.js";
import { DDspentOf, DDspentText, DDdayFocused } from "./focus-time.js";
import { DDusualMinutes, DDdayLoad, DDloadName, DDmonthLoad, DDaltDay, DDaltMonth, DDshortTime, DDinstallCalendarLook } from "./calendar-look.js";
import { DDArchivedNote } from "./archive.js";
import {
  DDremindersOn,
  DDreminderNextOn,
  DDcalDayRows,
  DDcalRadarItems,
  DDcalFilterDay,
  DDcalQuickAdd,
  DDcalReschedule,
  DDcalToggleDone,
  DDcalRemLines,
  DDcalOpenFrom,
  DDremOpenEvent,
  DDopenReminder,
  DDopenOnBoard,
  DDremIcon,
  DDinstallCalReminders,
} from "./cal-reminders.js";
DDinstallCalendarLook();
DDinstallCalReminders();
// Calendar and feelings share one selected day. Reading a day never creates it.
export const DDreviewValidDate = DDvalidDate;
// Counted and waiting cards take no minutes from the day.
function DDreviewMinutes(block) {
  return block?.measure === "count" || block?.measure === "wait"
    ? 0
    : Number(block?.min) || 0;
}
export const DDreviewShift = DDaddDays;
const DDreviewFormats = new Map();
function DDreviewFormatter(language, calendar, options) {
  const key = JSON.stringify([language, calendar, options]);
  if (!DDreviewFormats.has(key))
    DDreviewFormats.set(
      key,
      new Intl.DateTimeFormat(language === "fa" ? "fa-IR" : "en-GB", {
        calendar,
        timeZone: "UTC",
        ...options,
      }),
    );
  return DDreviewFormats.get(key);
}
export function DDreviewParts(date, calendar = "gregory") {
  const formatter = DDreviewFormatter("en", calendar, {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    numberingSystem: "latn",
  });
  return Object.fromEntries(
    formatter
      .formatToParts(new Date(date + "T12:00:00Z"))
      .filter((part) => ["year", "month", "day"].includes(part.type))
      .map((part) => [part.type, +part.value]),
  );
}
export function DDreviewMonth(date, calendar = "gregory", weekStart = 6) {
  const parts = DDreviewParts(date, calendar),
    start = DDreviewShift(date, 1 - parts.day);
  let length = 28;
  while (
    length < 32 &&
    DDreviewParts(DDreviewShift(start, length), calendar).day !== 1
  )
    length++;
  const weekday = new Date(start + "T12:00:00Z").getUTCDay(),
    gridStart = DDreviewShift(start, -((weekday - weekStart + 7) % 7));
  return {
    start,
    length,
    previous: DDreviewShift(start, -1),
    next: DDreviewShift(start, length),
    cells: Array.from({ length: 42 }, (_, index) => {
      const date = DDreviewShift(gridStart, index),
        value = DDreviewParts(date, calendar);
      return {
        date,
        day: value.day,
        inMonth: value.year === parts.year && value.month === parts.month,
      };
    }),
  };
}
export function DDreviewDateLabel(
  date,
  language = "en",
  calendar = language === "fa" ? "persian" : "gregory",
) {
  const formatter = DDreviewFormatter(language, calendar, {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }),
    value = new Date(date + "T12:00:00Z");
  if (language !== "fa") return formatter.format(value);
  const parts = Object.fromEntries(
    formatter.formatToParts(value).map((part) => [part.type, part.value]),
  );
  return (
    parts.weekday + "، " + parts.day + " " + parts.month + " " + parts.year
  );
}
export function DDreviewEmptyDay(date) {
  return {
    date,
    heavy: 0,
    tpl: "",
    focus: "",
    mood: "",
    journal: "",
    blocks: [],
    bugs: [],
    notes: [],
    canvas: null,
    pause: null,
  };
}
export function DDreviewSummary(day = {}, setup = {}) {
  // A task carried on to a later day counts there, not here (5.86.2).
  const lanes = setup.lanes || [],
    blocks = (day.blocks || []).filter((block) => !block.carriedTo),
    planned = blocks.filter(
      (block) => !lanes.length || lanes.some((lane) => lane.id === block.lane),
    );
  return {
    completionPct: DDcompletion(day, lanes.map((l) => l.id)).percent,
    tasks: blocks.length,
    completed: blocks.filter((block) => block.done).length,
    plannedMinutes: planned.reduce(
      (sum, block) => sum + DDreviewMinutes(block),
      0,
    ),
    doneMinutes: planned
      .filter((block) => block.done)
      .reduce((sum, block) => sum + DDreviewMinutes(block), 0),
    parked: blocks.length - planned.length,
    feelings: (day.bugs || []).length,
    openFeelings: (day.bugs || []).filter((bug) => !bug.fixed).length,
    notes: (day.notes || []).length,
    // Time focused with the timer, in seconds (5.88.0).
    focused: DDdayFocused(day),
  };
}
export function DDreviewReminders(reminders = [], date, system) {
  return DDremindersOn(reminders, date, system);
}
export function DDreviewSetReminderDone(snapshot, date, reminderId, done, system) {
  const reminder = snapshot.setup.reminders?.find(
      (item) => item.id === reminderId,
    ),
    current = reminder && DDreviewReminders([reminder], date, system)[0];
  if (!DDreviewValidDate(date) || !current || !!current.done === done)
    return snapshot;
  const data = structuredClone(snapshot),
    item = data.setup.reminders.find((item) => item.id === reminderId);
  if (item.repeat === "once") item.done = done;
  else {
    item.done = false;
    const dates = new Set(item.completedDates || []);
    if (done) dates.add(date);
    else dates.delete(date);
    item.completedDates = [...dates].sort();
  }
  return data;
}
export function DDreviewField(snapshot, date, field, value) {
  if (
    !DDreviewValidDate(date) ||
    !["mood", "focus", "journal"].includes(field) ||
    typeof value !== "string" ||
    (snapshot.days[date]?.[field] || "") === value
  )
    return snapshot;
  const data = structuredClone(snapshot),
    day = data.days[date] || (data.days[date] = DDreviewEmptyDay(date));
  day[field] = value.slice(0, field === "mood" ? 16 : 4000);
  return data;
}
export function DDreviewSaveFeeling(
  snapshot,
  { date, id, text, category, blockId, antidote },
  classify,
) {
  if (
    !DDreviewValidDate(date) ||
    typeof text !== "string" ||
    !text.trim() ||
    (id && !snapshot.days[date]?.bugs?.some((bug) => bug.id === id))
  )
    return snapshot;
  const data = structuredClone(snapshot),
    day = data.days[date] || (data.days[date] = DDreviewEmptyDay(date));
  const existing = id && day.bugs.find((bug) => bug.id === id),
    block = day.blocks.find((block) => block.id === blockId);
  const chosenCategory = category || existing?.category || "inner",
    detected = classify?.(text, chosenCategory) || {},
    validCategory = ["inner", "plan", "creative", "energy"].includes(
      chosenCategory,
    )
      ? chosenCategory
      : "inner";
  const item = {
    ...(existing || { id: crypto.randomUUID(), fixed: false, type: "" }),
    text: text.trim().slice(0, 4000),
    category: validCategory,
    triggerTag: detected.triggerTag || existing?.triggerTag || "",
    blockId: blockId === undefined ? existing?.blockId || "" : block?.id || "",
    on: blockId === undefined ? existing?.on || "" : block?.name || "",
    antidote: (typeof antidote === "string"
      ? antidote
      : existing?.antidote || ""
    )
      .trim()
      .slice(0, 4000),
  };
  if (existing) Object.assign(existing, item);
  else day.bugs.unshift(item);
  return data;
}
export function DDreviewFeelingAction(snapshot, date, id, action) {
  if (
    !["toggle", "delete"].includes(action) ||
    !snapshot.days[date]?.bugs?.some((bug) => bug.id === id)
  )
    return snapshot;
  const data = structuredClone(snapshot),
    day = data.days[date],
    item = day.bugs.find((bug) => bug.id === id);
  if (action === "toggle") item.fixed = !item.fixed;
  else {
    day.bugs = day.bugs.filter((bug) => bug.id !== id);
    const board = day.canvas?.board4,
      ref = "bug:" + id;
    if (board) {
      board.links = (board.links || []).filter(
        (link) => link.from !== ref && link.to !== ref,
      );
      for (const layout of Object.values(board.layouts || {}))
        delete layout[ref];
      if (board.styles) delete board.styles[ref];
      if (Array.isArray(board.stack))
        board.stack = board.stack.filter((value) => value !== ref);
      for (const [key, link] of Object.entries(board.overrides || {}))
        if (link.from === ref || link.to === ref) delete board.overrides[key];
      for (const field of ["locked", "hidden"])
        if (board[field])
          board[field] = board[field].filter((value) => value !== ref);
      for (const [key, refs] of Object.entries(board.groups || {})) {
        board.groups[key] = refs.filter((value) => value !== ref);
        if (board.groups[key].length < 2) delete board.groups[key];
      }
    }
  }
  return data;
}
export function DDreviewScheduleReminder(
  snapshot,
  date,
  reminderId,
  taskId = crypto.randomUUID(),
) {
  const reminder = snapshot.setup.reminders?.find(
    (item) => item.id === reminderId,
  );
  if (
    !DDreviewValidDate(date) ||
    !reminder ||
    !DDreviewReminders([reminder], date).some((item) => !item.done)
  )
    return snapshot;
  const data = structuredClone(snapshot),
    day = data.days[date] || (data.days[date] = DDreviewEmptyDay(date));
  day.blocks.push({
    id: taskId,
    name: reminder.title,
    type: "",
    lane: reminder.lane || data.setup.lanes?.[0]?.id || "",
    min: Number(reminder.min) > 0 ? reminder.min : DDdefaultMinutes(data.setup?.preferences),
    note: reminder.note || "",
    pri: 1,
    emo: "",
    done: false,
    expanded: true,
    subtasks: [],
  });
  return DDreviewSetReminderDone(data, date, reminderId, true);
}
const DDreviewCategories = [
  ["inner", "Feelings", "احساسات"],
  ["plan", "Plans & time", "برنامه و زمان"],
  ["creative", "Starting & ideas", "شروع و ایده‌ها"],
  ["energy", "Energy & rest", "انرژی و استراحت"],
];
export const DDfeelingTopics = DDreviewCategories;
const DDreviewMoods = [
  ["😫", "A hard day", "روز سخت"],
  ["😕", "Not great", "چندان خوب نیست"],
  ["😐", "Okay", "معمولی"],
  ["🙂", "Good", "خوب"],
  ["😄", "Very good", "خیلی خوب"],
  ["🔥", "Energized", "پرانرژی"],
];
function DDreviewLocal(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") ?? fallback;
  } catch {
    return fallback;
  }
}
function DDreviewRemember(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}
export function DDreviewDraft(value) {
  const source = value && typeof value === "object" ? value : {};
  return {
    text: typeof source.text === "string" ? source.text.slice(0, 4000) : "",
    category: DDreviewCategories.some(([id]) => id === source.category)
      ? source.category
      : "inner",
    blockId: typeof source.blockId === "string" ? source.blockId : undefined,
    antidote:
      typeof source.antidote === "string" ? source.antidote.slice(0, 4000) : "",
  };
}
function DDreviewDrafts() {
  const saved = DDreviewLocal("debug-day:feeling-drafts", {});
  if (!saved || typeof saved !== "object" || Array.isArray(saved)) return {};
  return Object.fromEntries(
    Object.entries(saved)
      .filter(([date]) => DDreviewValidDate(date))
      .map(([date, draft]) => [date, DDreviewDraft(draft)]),
  );
}
function DDreviewEdits() {
  const value = DDreviewLocal("debug-day:feeling-edits", {});
  return value && typeof value === "object" && !Array.isArray(value)
    ? value
    : {};
}
function DDreviewUI(R, language) {
  return {
    h: R.createElement,
    fa: language === "fa",
    t: (en, fa) => (language === "fa" ? fa : en),
    n: (value) =>
      new Intl.NumberFormat(language === "fa" ? "fa-IR" : "en-GB").format(
        value,
      ),
  };
}

// Collapsible Top Radar Strip: renders ONLY when >=1 overdue or today/tomorrow deadline exists.
function DDCalRadar({ React: R, dueItems, today, language, onJump }) {
  const { h, t, n } = DDreviewUI(R, language);
  const [open, setOpen] = R.useState(false);
  const radar = R.useMemo(() => DDcalRadarItems(dueItems, today, language), [dueItems, today, language]);
  if (!radar.all.length) return null;
  return h(
    "div",
    {
      className: "dd-cal-radar",
      "data-cal-radar": radar.all.length,
      "data-has-overdue": radar.overdue.length > 0 ? "true" : undefined,
      "data-open": open ? "true" : undefined,
      role: "region",
      "aria-label": t("Overdue and upcoming deadlines", "ددلاین‌های عقب‌افتاده و نزدیک"),
    },
    h(
      "button",
      {
        type: "button",
        className: "dd-cal-radar-head",
        "data-cal-radar-toggle": true,
        "aria-expanded": open,
        onClick: () => setOpen((v) => !v),
      },
      h(
        "span",
        { className: "dd-cal-radar-counts" },
        radar.overdue.length > 0 &&
          h(
            "span",
            { className: "dd-cal-radar-badge", "data-urgency": "overdue" },
            n(radar.overdue.length) + " " + t("overdue", "عقب‌افتاده"),
          ),
        radar.imminent.length > 0 &&
          h(
            "span",
            { className: "dd-cal-radar-badge", "data-urgency": "imminent" },
            n(radar.imminent.length) + " " + t("today / tomorrow", "امروز / فردا"),
          ),
      ),
      h("span", { className: "dd-cal-radar-chevron", "aria-hidden": true }, "▾"),
    ),
    open &&
      h(
        "ul",
        { className: "dd-cal-radar-list" },
        radar.all.map((entry) =>
          h(
            "li",
            { key: entry.id },
            h(
              "button",
              {
                type: "button",
                "data-cal-radar-item": entry.id,
                "data-urgency": entry.urgency,
                onClick: () => onJump(entry),
              },
              h("span", { dir: "auto" }, entry.title),
              h("small", null, DDdueText(entry.due, today, language)),
            ),
          ),
        ),
      ),
  );
}

// Quick Filter Bar: Type (All / Deadlines only / Reminders only) + Board section pills.
function DDCalFilterBar({ React: R, filters, onChange, lifeItems, language }) {
  const { h, t } = DDreviewUI(R, language);
  const sections = R.useMemo(
    () =>
      (lifeItems || [])
        .filter((i) => i.type === "section" && String(i.text || "").trim())
        .map((s) => ({
          id: s.id,
          name: DDsectionPath(lifeItems, s.id, 24).short,
          color: DDsectionTint(lifeItems, s.id)?.fill || "var(--ink-3)",
        })),
    [lifeItems],
  );
  const active = filters.type !== "all" || !!filters.section;
  return h(
    "div",
    {
      className: "dd-cal-filters",
      "data-cal-filters": true,
      "data-cal-filters-active": active ? "true" : undefined,
      role: "region",
      "aria-label": t("Filter calendar", "فیلتر تقویم"),
    },
    h(
      "div",
      { className: "dd-cal-filter-group", role: "group", "aria-label": t("Filter by type", "فیلتر بر اساس نوع") },
      [
        ["all", t("All", "همه")],
        ["deadlines", t("Deadlines only", "فقط ددلاین‌ها")],
        ["reminders", t("Reminders only", "فقط یادآورها")],
      ].map(([id, label]) =>
        h(
          "button",
          {
            key: id,
            type: "button",
            "data-cal-filter-type": id,
            "aria-pressed": filters.type === id,
            onClick: () => onChange({ ...filters, type: id }),
          },
          label,
        ),
      ),
    ),
    sections.length > 0 && h("span", { className: "dd-cal-filter-sep", "aria-hidden": true }),
    sections.length > 0 &&
      h(
        "div",
        { className: "dd-cal-filter-group", role: "group", "aria-label": t("Filter by section", "فیلتر بر اساس سکشن") },
        sections.slice(0, 10).map((s) =>
          h(
            "button",
            {
              key: s.id,
              type: "button",
              "data-cal-filter-section": s.id,
              "aria-pressed": filters.section === s.id,
              onClick: () => onChange({ ...filters, section: filters.section === s.id ? "" : s.id }),
            },
            h("span", { className: "dd-cal-filter-dot", style: { background: s.color }, "aria-hidden": true }),
            h("span", { dir: "auto" }, s.name),
          ),
        ),
      ),
    active &&
      h(
        "button",
        {
          type: "button",
          className: "dd-cal-filter-reset",
          "data-cal-filter-reset": true,
          onClick: () => onChange({ type: "all", section: "" }),
        },
        t("Reset", "پاک کردن فیلتر"),
      ),
  );
}

// Quick-Add Popover (+) for any day in Month or Week view.
function DDCalQuickAddPopover({ React: R, date, system, language, lifeItems, onSubmit, onClose }) {
  const { h, fa, t } = DDreviewUI(R, language);
  const [kind, setKind] = R.useState("deadline");
  const [title, setTitle] = R.useState("");
  const [sectionId, setSectionId] = R.useState("");
  const [repeat, setRepeat] = R.useState("once");
  const [note, setNote] = R.useState("");
  const inputRef = R.useRef(null);
  const sections = R.useMemo(
    () =>
      (lifeItems || [])
        .filter((i) => i.type === "section" && String(i.text || "").trim())
        .map((s) => ({ id: s.id, name: DDsectionPath(lifeItems, s.id, 30).full })),
    [lifeItems],
  );
  R.useEffect(() => {
    inputRef.current?.focus();
    const onKey = (e) => { if (e.key === "Escape") { e.preventDefault(); onClose(); } };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  function handle(e) {
    e.preventDefault();
    if (!title.trim()) return;
    onSubmit({ kind, date, title: title.trim(), sectionId, repeat, note });
    onClose();
  }
  return h(
    "div",
    {
      className: "dd-cal-quick-backdrop",
      onClick: (e) => { if (e.target === e.currentTarget) onClose(); },
    },
    h(
      "div",
      {
        className: "dd-cal-quick-pop",
        role: "dialog",
        "aria-modal": true,
        "aria-label": t("Quick add", "افزودن سریع"),
        dir: fa ? "rtl" : "ltr",
        "data-quick-add-dialog": date,
      },
      h(
        "header",
        null,
        h("h3", null, DDreviewDateLabel(date, language, system)),
        h("button", { type: "button", className: "dd-day-drawer-close", "aria-label": t("Close", "بستن"), onClick: onClose }, "×"),
      ),
      h(
        "div",
        { className: "dd-cal-quick-tabs", role: "group", "aria-label": t("Item type", "نوع مورد") },
        [
          ["deadline", t("Deadline", "ددلاین")],
          ["reminder", t("Reminder", "یادآور")],
          ["task", t("Task", "کار")],
        ].map(([id, label]) =>
          h("button", { key: id, type: "button", "data-quick-kind": id, "aria-pressed": kind === id, onClick: () => setKind(id) }, label),
        ),
      ),
      h(
        "form",
        { className: "dd-cal-quick-form", onSubmit: handle },
        h(
          "label",
          null,
          kind === "deadline" ? t("Deadline title (saved as a Board note)", "عنوان ددلاین (نوت در برد)") : kind === "reminder" ? t("Reminder title", "عنوان یادآور") : t("Task name", "نام کار"),
          h("input", {
            ref: inputRef,
            value: title,
            maxLength: 300,
            dir: "auto",
            "data-quick-title": true,
            placeholder: kind === "deadline" ? t("e.g. Deliver cover art", "مثلاً تحویل کاور") : kind === "reminder" ? t("e.g. Pay studio rent", "مثلاً پرداخت اجاره") : t("One thing to do…", "یک کار برای انجام دادن…"),
            onChange: (e) => setTitle(e.target.value),
          }),
        ),
        kind === "deadline" &&
          h(
            "label",
            null,
            t("Board section (optional)", "سکشن برد (اختیاری)"),
            h(
              "select",
              { value: sectionId, "data-quick-section": true, onChange: (e) => setSectionId(e.target.value) },
              h("option", { value: "" }, t("Free on Board", "آزاد روی برد")),
              sections.map((s) => h("option", { key: s.id, value: s.id }, s.name)),
            ),
          ),
        kind === "reminder" &&
          h(
            R.Fragment,
            null,
            h(
              "label",
              null,
              t("Repeat", "تکرار"),
              h(
                "select",
                { value: repeat, "data-quick-repeat": true, onChange: (e) => setRepeat(e.target.value) },
                h("option", { value: "once" }, t("This day only", "فقط این روز")),
                h("option", { value: "weekly" }, t("Every week", "هر هفته")),
                h("option", { value: "alternate" }, t("Every other day", "یک روز در میان")),
                h("option", { value: "monthly" }, t("Every month", "ماهانه")),
              ),
            ),
            h(
              "label",
              null,
              t("Note (optional)", "یادداشت (اختیاری)"),
              h("input", { value: note, maxLength: 500, dir: "auto", "data-quick-note": true, onChange: (e) => setNote(e.target.value) }),
            ),
          ),
        h(
          "div",
          { className: "dd-cal-quick-actions" },
          h("button", { type: "button", className: "btn", onClick: onClose }, t("Cancel", "لغو")),
          h("button", { type: "submit", className: "btn solid", disabled: !title.trim(), "data-quick-submit": true }, t("Add", "افزودن")),
        ),
      ),
    ),
  );
}

function DDReviewCalendar({
  React: R,
  data,
  date,
  today,
  language,
  onSelect,
  onOpenDay,
  feelingsOnly = false,
  mode,
  onMode,
  viewMode = "plan",
  filters = { type: "all", section: "" },
  system,
  onSystemChange,
  onMonth: reportMonth,
  onQuickAdd,
  onToggleItem,
  onReschedule,
  setData,
  onToast,
}) {
  const { h, fa, t, n } = DDreviewUI(R, language),
    lifeItems = DDlifeItems(data.setup),
    dueItems = R.useMemo(() => [...lifeItems, ...DDtodoDueItems(DDtodoLists(data), { includeDone: true })], [data]),
    [anchor, setAnchor] = R.useState(date),
    [dragOver, setDragOver] = R.useState(null),
    dragRef = R.useRef(null),
    root = R.useRef(null),
    weekStart = system === "persian" ? 6 : 1;
  R.useEffect(() => setAnchor(date), [date]);
  const month = R.useMemo(
    () => DDreviewMonth(anchor, system, weekStart),
    [anchor, system, weekStart],
  );
  R.useEffect(() => reportMonth?.({ ...month, system }), [month.start, system]);
  const tabDate = month.cells.some((cell) => cell.date === date)
    ? date
    : month.start;
  function select(value, openDrawer = true) {
    if (!DDreviewValidDate(value)) return;
    setAnchor(value);
    if (openDrawer && onOpenDay) onOpenDay(value);
    else onSelect(value);
  }
  function key(event, cell) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      select(cell.date, true);
      return;
    }
    const offsets = {
      ArrowLeft: fa ? 1 : -1,
      ArrowRight: fa ? -1 : 1,
      ArrowUp: -7,
      ArrowDown: 7,
    };
    if (!Object.hasOwn(offsets, event.key)) return;
    event.preventDefault();
    event.stopPropagation();
    const next = DDreviewShift(cell.date, offsets[event.key]);
    select(next, false);
    requestAnimationFrame(() =>
      root.current?.querySelector('[data-review-date="' + next + '"]')?.focus(),
    );
  }
  function handleDrop(targetDate, e) {
    e.preventDefault();
    setDragOver(null);
    let move = dragRef.current;
    if (!move) try { move = JSON.parse(e.dataTransfer.getData("text/plain")); } catch {}
    dragRef.current = null;
    if (!move || !move.kind || !move.id || move.from === targetDate) return;
    onReschedule?.(move, targetDate);
  }
  const isPlan = !feelingsOnly && viewMode === "plan",
    isReport = !feelingsOnly && viewMode === "report",
    usual = R.useMemo(() => DDusualMinutes(data.days, today), [data.days, today]),
    monthDates = month.cells.filter((cell) => cell.inMonth).map((cell) => cell.date),
    monthLoad = isReport ? DDmonthLoad(data.days, monthDates, usual, today) : null,
    topLabel = monthLoad?.top && monthLoad.top.level >= 3
      ? DDreviewFormatter(language, system, { weekday: "short", day: "numeric" }).format(new Date(monthLoad.top.date + "T12:00:00Z"))
      : "";
  return h(
    "section",
    {
      className: "dd-review-calendar",
      ref: root,
      "aria-label": t("Choose a day", "انتخاب روز"),
    },
    h(
      "div",
      { className: "dd-review-calendar-head" },
      h(
        "div",
        null,
        h(
          "h2",
          { "aria-live": "polite" },
          DDreviewFormatter(language, system, { month: "long" }).format(
            new Date(month.start + "T12:00:00Z"),
          ) +
            " " +
            new Intl.NumberFormat(fa ? "fa-IR" : "en-GB", { useGrouping: false }).format(
              DDreviewParts(month.start, system).year,
            ),
        ),
        h("p", null, DDaltMonth(month.cells[Math.floor(month.cells.length / 2)].date, system, language)),
      ),
      h(
        "div",
        { className: "dd-cal-tools" },
        h(
          "div",
          { className: "dd-review-month-controls" },
          h(
            "button",
            {
              type: "button",
              onClick: () => setAnchor(month.previous),
              "aria-label": t("Previous month", "ماه قبل"),
            },
            fa ? "→" : "←",
          ),
          h(
            "button",
            { type: "button", onClick: () => select(today, false) },
            t("Today", "امروز"),
          ),
          h(
            "button",
            {
              type: "button",
              onClick: () => setAnchor(month.next),
              "aria-label": t("Next month", "ماه بعد"),
            },
            fa ? "←" : "→",
          ),
        ),
        onMode && h(DDCalendarModes, { React: R, mode, onMode, language }),
        h(
          "div",
          { className: "dd-cal-seg dd-review-system", role: "radiogroup", "aria-label": t("Calendar system", "نوع تقویم") },
          [["persian", t("Persian", "شمسی")], ["gregory", t("Gregorian", "میلادی")]].map(([id, label]) =>
            h("button", {
              key: id,
              type: "button",
              role: "radio",
              "aria-checked": system === id,
              "data-calendar-system": id,
              onClick: () => onSystemChange?.(id),
            }, label),
          ),
        ),
      ),
    ),
    isReport &&
      h(
        "ul",
        { className: "dd-cal-summary", "aria-label": t("This month", "این ماه") },
        h("li", null, h("b", null, n(monthLoad.done)), t("of ", "از ") + n(monthLoad.tasks) + t(" tasks done", " کار انجام شد")),
        monthLoad.finished > 0 && h("li", null, h("b", null, n(monthLoad.finished)), t(monthLoad.finished === 1 ? "day all done" : "days all done", "روز کامل")),
        monthLoad.full > 0 && h("li", null, h("b", null, n(monthLoad.full)), t(monthLoad.full === 1 ? "full day" : "full days", "روز پر")),
        topLabel && h("li", null, t("Fullest: ", "پرترین: "), h("b", null, topLabel)),
      ),
    !feelingsOnly &&
      h(DDArchivedNote, { React: R, data, from: month.start, to: DDreviewShift(month.start, month.length - 1), setData, onToast, language, scope: "month" }),
    h(
      "div",
      {
        className: "dd-review-month-grid",
        role: "group",
        "aria-label": t("Days of the month", "روزهای ماه"),
      },
      Array.from({ length: 7 }, (_, index) =>
        h(
          "span",
          {
            className: "dd-review-weekday",
            key: "weekday" + index,
            "aria-hidden": true,
          },
          DDreviewFormatter(language, "gregory", { weekday: "short" }).format(
            new Date(
              "2026-10-" +
                String(18 + ((weekStart + index) % 7)).padStart(2, "0") +
                "T12:00:00Z",
            ),
          ),
        ),
      ),
      month.cells.map((cell) => {
        const day = data.days[cell.date],
          summary = DDreviewSummary(day, data.setup),
          load = DDdayLoad(day, usual),
          due = feelingsOnly ? [] : DDdueOn(dueItems, cell.date),
          remList = feelingsOnly ? [] : DDreviewReminders(data.setup.reminders, cell.date, system),
          rawRows = DDcalDayRows(remList, due, language, today),
          filtered = isPlan ? DDcalFilterDay(rawRows, filters, lifeItems) : rawRows,
          reminders = filtered.rows.length,
          deadlines = filtered.deadlines,
          feelingCount = summary.feelings,
          other =
            day?.journal || summary.notes
              ? t("Note", "یادداشت")
              : day?.focus
                ? t("Focus", "هدف")
                : "";
        return h(
          "div",
          {
            key: cell.date,
            role: "button",
            "data-review-date": cell.date,
            "data-load": isReport ? load.level : undefined,
            "data-reminders": reminders || undefined,
            "data-all-done": isReport && load.allDone ? "true" : undefined,
            "aria-pressed": cell.date === date,
            tabIndex: cell.date === tabDate ? 0 : -1,
            "aria-current": cell.date === today ? "date" : undefined,
            "aria-label":
              DDreviewDateLabel(cell.date, language, system) +
              (isReport && load.tasks
                ? " · " + n(load.done) + t(" of ", " از ") + n(load.tasks) + t(" tasks done", " کار انجام شده") + " · " + DDloadName(load.level, language)
                : "") +
              (feelingCount ? " · " + n(feelingCount) + t(feelingCount === 1 ? " feeling" : " feelings", " احساس") : "") +
              (reminders ? t(" · reminder: ", " · یادآور: ") + filtered.rows.map((r) => (r.time ? r.time + " " : "") + r.title).join(", ") : "") +
              (deadlines.length ? t(" · deadline: ", " · ددلاین: ") + deadlines.map((i) => DDdueName(i, language)).join(", ") : ""),
            className:
              "dd-review-date" +
              (cell.inMonth ? "" : " outside") +
              (cell.date === today ? " today" : "") +
              (dragOver === cell.date ? " drag-over" : ""),
            onDragOver: isPlan ? (e) => { e.preventDefault(); e.dataTransfer.dropEffect = "move"; if (dragOver !== cell.date) setDragOver(cell.date); } : undefined,
            onDragLeave: isPlan ? (e) => { if (!e.currentTarget.contains(e.relatedTarget)) setDragOver(null); } : undefined,
            onDrop: isPlan ? (e) => handleDrop(cell.date, e) : undefined,
            onClick: (event) => {
              if (event.target.closest?.("[data-cal-check],[data-cal-quick-add]")) return;
              const line = event.target.closest?.("[data-cal-open]");
              if (line) {
                const kind = line.getAttribute("data-cal-open");
                if (kind === "reminder") {
                  select(cell.date, true);
                  DDcalOpenFrom(line, cell.date, due);
                } else {
                  DDcalOpenFrom(line, cell.date, due);
                }
                return;
              }
              select(cell.date, true);
            },
            onKeyDown: (event) => key(event, cell),
          },
          h(
            "span",
            { className: "dd-review-date-top" },
            h(
              "span",
              { className: "dd-cal-num" },
              h("strong", null, n(cell.day)),
              h("i", { className: "dd-cal-alt", "aria-hidden": true }, DDaltDay(cell.date, system, language)),
            ),
            h(
              "span",
              { className: "dd-cal-marks" },
              isReport && day?.mood && h("span", { className: "dd-review-date-mood", "aria-hidden": true }, day.mood),
              !feelingsOnly && onQuickAdd && h("button", {
                type: "button",
                className: "dd-cal-quick-add-btn",
                "data-cal-quick-add": cell.date,
                "aria-label": t("Quick add on ", "افزودن سریع در ") + cell.date,
                title: t("Quick add", "افزودن سریع"),
                onClick: (e) => { e.stopPropagation(); onQuickAdd(cell.date); },
              }, "+"),
            ),
          ),
          h(
            "span",
            { className: "dd-cal-body" },
            // Mode 1 (Plan & Deadlines): ONLY Deadlines & Reminders — zero daily report noise.
            isPlan && DDcalRemLines(h, {
              rows: filtered.rows,
              deadlines,
              date: cell.date,
              language,
              max: 4,
              interactive: true,
              onToggle: onToggleItem,
              onDragStart: (payload) => { dragRef.current = payload; },
              onDragEnd: () => { dragRef.current = null; setDragOver(null); },
            }),
            // Mode 2 (Daily Report): load heatmap, progress bar, done/total + hours, section bar — no full deadline/reminder list competition.
            isReport && !load.tasks && other && h("span", { className: "dd-cal-word", "aria-hidden": true }, other),
            isReport &&
              load.tasks > 0 &&
              h(
                "span",
                { className: "dd-cal-meta", "aria-hidden": true },
                h("span", null, load.allDone ? h("span", { className: "dd-cal-check" }, "✓ ") : null, h("b", null, n(load.done)), "/" + n(load.tasks)),
                load.planned > 0 && h("span", null, DDshortTime(load.planned, language)),
              ),
            isReport && load.tasks > 0 && h("span", { className: "dd-cal-meter", "aria-hidden": true }, h("i", { style: { width: summary.completionPct + "%" } })),
            isReport && h(DDCalSections, { React: R, day, items: lifeItems }),
          ),
        );
      }),
    ),
    isPlan &&
      h(
        "div",
        { className: "dd-cal-legend" },
        h("span", null, h("i", { className: "dd-cal-legend-dot", "data-urgency": "overdue" }), t("Overdue", "عقب‌افتاده")),
        h("span", null, h("i", { className: "dd-cal-legend-dot", "data-urgency": "imminent" }), t("Today / Tomorrow", "امروز / فردا")),
        h("span", null, h("i", { className: "dd-cal-legend-dot", "data-urgency": "future" }), t("Upcoming", "آینده")),
        h("span", null, h("i", { className: "dd-cal-legend-dot", "data-urgency": "reminder" }), t("Reminder", "یادآور")),
      ),
    isReport &&
      h(
        "div",
        { className: "dd-cal-legend" },
        [1, 2, 3, 4].map((level) =>
          h("span", { key: level }, h("i", { "data-load": level }), DDloadName(level, language)),
        ),
        h("span", null, h("span", { className: "dd-cal-meter" }, h("i", { style: { width: "60%" } })), t("done", "انجام‌شده")),
        h("span", { className: "dd-cal-usual" }, t("Full is measured against your usual day", "«پر» یعنی نسبت به یک روز معمول خودت")),
      ),
  );
}

// The next day a reminder comes on, from `from` on ("" when it has passed).
export function DDreminderNext(reminder, from, system) {
  return DDreminderNextOn(reminder, from, system);
}
// Everything coming, on any date (5.75): each reminder's next day and every
// deadline (Feed notes and to-do tasks) from today on, soonest first.
export function DDcalComing(reminders = [], dueItems = [], today, system) {
  const rows = new Map(), row = (date) => {
    if (!rows.has(date)) rows.set(date, { date, items: [], due: [] });
    return rows.get(date);
  };
  for (const r of reminders || []) {
    const date = DDreminderNext(r, today, system), item = date && DDreviewReminders([r], date, system)[0];
    if (item) row(date).items.push(item);
  }
  for (const d of DDdueBetween(dueItems, today, null)) row(d.due).due.push(d);
  return [...rows.values()].sort((a, b) => a.date.localeCompare(b.date));
}

function DDReviewMood({ React: R, data, date, language, setData, playful }) {
  const { h, t } = DDreviewUI(R, language),
    mood = data.days[date]?.mood || "";
  return h(
    "div",
    { className: "dd-review-mood" },
    h("h3", null, t("How was this day?", "حال این روزت چطور بود؟")),
    h(
      "div",
      { role: "group", "aria-label": t("Mood for this day", "حال این روز") },
      DDreviewMoods.map(([emoji, en, fa]) =>
        h(
          "button",
          {
            type: "button",
            key: emoji,
            "aria-pressed": mood === emoji,
            onClick: () =>
              setData((old) =>
                DDreviewField(
                  old,
                  date,
                  "mood",
                  old.days[date]?.mood === emoji ? "" : emoji,
                ),
              ),
          },
          playful ? h(playful.Emoji, { emoji, size: 26, "aria-hidden": true }) : h("span", { "aria-hidden": true }, emoji),
          t(en, fa),
        ),
      ),
    ),
    mood &&
      h(
        "button",
        {
          type: "button",
          className: "dd-review-text-button",
          onClick: () => setData((old) => DDreviewField(old, date, "mood", "")),
        },
        t("Clear mood", "پاک کردن حال ثبت‌شده"),
      ),
  );
}
function DDReviewFeelingForm({
  React: R,
  data,
  date,
  language,
  setData,
  classify,
  onToast,
  item,
  onFinish,
  quick = false,
}) {
  const { h, t } = DDreviewUI(R, language),
    [drafts, setDrafts] = R.useState(DDreviewDrafts),
    [editing, setEditing] = R.useState(() =>
      item
        ? DDreviewDraft(DDreviewEdits()[date + ":" + item.id] || item)
        : null,
    ),
    [error, setError] = R.useState(""),
    field = R.useRef(null);
  const draft = item ? editing : drafts[date] || DDreviewDraft();
  function change(patch) {
    setError("");
    if (item)
      setEditing((old) => {
        const next = { ...old, ...patch };
        DDreviewRemember("debug-day:feeling-edits", {
          ...DDreviewEdits(),
          [date + ":" + item.id]: next,
        });
        return next;
      });
    else
      setDrafts((old) => {
        const next = {
          ...old,
          [date]: { ...DDreviewDraft(old[date]), ...patch },
        };
        DDreviewRemember("debug-day:feeling-drafts", next);
        return next;
      });
  }
  function finish() {
    if (item) {
      const edits = DDreviewEdits();
      delete edits[date + ":" + item.id];
      DDreviewRemember("debug-day:feeling-edits", edits);
    }
    onFinish?.();
  }
  function submit(event) {
    event.preventDefault();
    if (!draft.text.trim()) {
      setError(t("Write a few words first.", "اول چند کلمه بنویس."));
      field.current?.focus();
      return;
    }
    setData((old) =>
      DDreviewSaveFeeling(old, { ...draft, date, id: item?.id }, classify),
    );
    if (!item)
      setDrafts((old) => {
        const next = { ...old };
        delete next[date];
        DDreviewRemember("debug-day:feeling-drafts", next);
        return next;
      });
    onToast?.(t("Feeling saved", "احساس ثبت شد"));
    finish();
    if (!item) field.current?.focus();
  }
  if (quick)
    return h(
      "form",
      { className: "dd-review-feeling-form quick", onSubmit: submit },
      h("input", {
        key: date,
        ref: field,
        dir: "auto",
        maxLength: 4000,
        value: draft.text,
        "aria-label": t("Feeling text", "متن احساس"),
        placeholder: t(
          "A feeling or something that happened…",
          "یک حس یا اتفاقی که افتاد…",
        ),
        onChange: (event) => change({ text: event.target.value }),
      }),
      h(
        "button",
        { type: "submit", className: "btn solid", disabled: !draft.text.trim() },
        t("Save feeling", "ثبت احساس"),
      ),
    );
  return h(
    "form",
    { className: "dd-review-feeling-form", onSubmit: submit },
    h(
      "label",
      null,
      t(
        "What are you feeling, or what happened?",
        "چه حسی داری یا چه اتفاقی افتاده؟",
      ),
      h("textarea", {
        key: date,
        ref: field,
        rows: 3,
        dir: "auto",
        maxLength: 4000,
        value: draft.text,
        "aria-label": t("Feeling text", "متن احساس"),
        placeholder: t(
          "For example: I felt rushed after sleeping late.",
          "مثلاً: دیر خوابیدم و امروز برای کارها عجله داشتم.",
        ),
        onChange: (event) => change({ text: event.target.value }),
      }),
    ),
    h(
      "details",
      { className: "dd-review-optional" },
      h("summary", null, t("Optional details", "جزئیات اختیاری")),
      h(
        "div",
        { className: "dd-review-form-grid" },
        h(
          "label",
          null,
          t("Topic", "موضوع"),
          h(
            "select",
            {
              value: draft.category,
              "aria-label": t("Feeling topic", "موضوع احساس"),
              onChange: (event) => change({ category: event.target.value }),
            },
            DDreviewCategories.map(([id, en, fa]) =>
              h("option", { value: id, key: id }, t(en, fa)),
            ),
          ),
        ),
        h(
          "label",
          null,
          t("Related task", "کار مرتبط"),
          h(
            "select",
            {
              value: draft.blockId ?? (item?.on ? "__existing__" : ""),
              "aria-label": t("Related task", "کار مرتبط"),
              onChange: (event) =>
                change({
                  blockId:
                    event.target.value === "__existing__"
                      ? undefined
                      : event.target.value,
                }),
            },
            item?.on &&
              draft.blockId === undefined &&
              h(
                "option",
                { value: "__existing__" },
                t("Current: ", "ارتباط فعلی: ") + item.on,
              ),
            h("option", { value: "" }, t("No specific task", "کار خاصی ندارد")),
            (data.days[date]?.blocks || []).map((block) =>
              h("option", { key: block.id, value: block.id }, block.name),
            ),
          ),
        ),
      ),
      h(
        "label",
        null,
        t("What could help?", "چه چیزی می‌تواند کمک کند؟"),
        h("input", {
          value: draft.antidote,
          maxLength: 4000,
          dir: "auto",
          onChange: (event) => change({ antidote: event.target.value }),
        }),
      ),
    ),
    error && h("p", { role: "alert" }, error),
    h(
      "div",
      { className: "dd-review-form-actions" },
      h(
        "button",
        {
          type: "submit",
          className: "btn solid",
          disabled: !draft.text.trim(),
        },
        item
          ? t("Save changes", "ذخیرهٔ تغییرات")
          : t("Save feeling", "ثبت احساس"),
      ),
      item &&
        h(
          "button",
          { type: "button", className: "btn", onClick: finish },
          t("Cancel", "لغو"),
        ),
      !item &&
        h(
          "small",
          null,
          t(
            "Saved to the selected day above.",
            "برای روز انتخاب‌شده در بالای این بخش ثبت می‌شود.",
          ),
        ),
    ),
  );
}
export function DDFeelingsPanel({
  React: R,
  data,
  date,
  language,
  setData,
  classify,
  onToast,
  RowTools,
  effectsFor,
  compact = false,
  playful,
  onBrowse,
  PanelIcon,
}) {
  const { h, t, n } = DDreviewUI(R, language),
    [filter, setFilter] = R.useState("all"),
    [editing, setEditing] = R.useState(null),
    [armed, setArmed] = R.useState(null),
    day = data.days[date] || DDreviewEmptyDay(date),
    all = day.bugs || [],
    rows = all.filter(
      (item) =>
        filter === "all" || (filter === "closed" ? item.fixed : !item.fixed),
    );
  R.useEffect(() => {
    setEditing(null);
    setArmed(null);
  }, [date]);
  if (compact)
    return h(
      "section",
      {
        className: "dd-review-feelings compact",
        dir: language === "fa" ? "rtl" : "ltr",
        "data-panel": "feelings",
        "data-section-id": "bugs",
        "aria-label": t("Feelings for this day", "احساسات این روز"),
      },
      h(
        "div",
        { className: "dd-review-section-heading" },
        h(
          "h2",
          null,
          PanelIcon && h(PanelIcon, { React: R, id: "feelings" }),
          t("Feelings & events", "احساسات و اتفاق‌ها"),
          all.length > 0 && h("small", null, " · " + n(all.filter((item) => !item.fixed).length) + t(" open", " باز")),
        ),
        onBrowse &&
          h(
            "button",
            { type: "button", className: "btn", onClick: onBrowse },
            t("Details in Feelings", "جزئیات در احساسات"),
          ),
      ),
      h(DDReviewFeelingForm, {
        React: R,
        data,
        date,
        language,
        setData,
        classify,
        onToast,
        quick: true,
      }),
      all.length > 0 &&
        h(
          "ul",
          { className: "dd-feelings-quick-list" },
          all.map((item) =>
            h(
              "li",
              {
                key: item.id,
                "data-feeling-id": item.id,
                className: item.fixed ? "closed" : "",
                style: item.color ? { "--feeling-color": item.color } : undefined,
              },
              h(
                "button",
                {
                  type: "button",
                  className: "dd-feeling-tick",
                  "aria-pressed": !!item.fixed,
                  "aria-label": item.fixed
                    ? t("Reopen", "باز کردن دوباره") + ": " + item.text
                    : t("Close entry", "بستن این مورد") + ": " + item.text,
                  onClick: () =>
                    setData((old) =>
                      DDreviewFeelingAction(old, date, item.id, "toggle"),
                    ),
                },
                item.fixed ? "✓" : "",
              ),
              h("span", { dir: "auto" }, item.text),
              item.on && h("small", { dir: "auto" }, item.on),
            ),
          ),
        ),
    );
  return h(
    "section",
    {
      className: "dd-review-feelings",
      dir: language === "fa" ? "rtl" : "ltr",
      "data-panel": "feelings",
      "aria-label": t("Feelings for this day", "احساسات این روز"),
    },
    h(
      "div",
      { className: "dd-review-section-heading" },
      h(
        "div",
        null,
        h(
          "h2",
          null,
          PanelIcon && h(PanelIcon, { React: R, id: "feelings" }),
          t("Feelings & events", "احساسات و اتفاق‌ها"),
        ),
        h(
          "p",
          null,
          t(
            "A few words are enough. You do not need to choose a category.",
            "چند کلمه کافی است؛ لازم نیست دسته‌بندی انتخاب کنی.",
          ),
        ),
      ),
    ),
    h(DDReviewMood, { React: R, data, date, language, setData, playful }),
    h(DDReviewFeelingForm, {
      React: R,
      data,
      date,
      language,
      setData,
      classify,
      onToast,
    }),
    h(
      "div",
      { className: "dd-review-log-heading" },
      h(
        "h3",
        null,
        t("Saved entries", "ثبت‌های این روز"),
        " · ",
        n(all.length),
      ),
      all.length > 0 &&
        h(
          "div",
          {
            className: "dd-review-log-filters",
            role: "group",
            "aria-label": t("Entry status", "وضعیت ثبت‌ها"),
          },
          [
            ["all", "All", "همه"],
            ["open", "Open", "باز"],
            ["closed", "Closed", "بسته‌شده"],
          ].map(([id, en, fa]) =>
            h(
              "button",
              {
                key: id,
                type: "button",
                "aria-pressed": filter === id,
                onClick: () => setFilter(id),
              },
              t(en, fa),
            ),
          ),
        ),
    ),
    !rows.length &&
      h(
        "p",
        { className: "dd-review-empty" },
        all.length
          ? t("No entries with this status.", "موردی با این وضعیت نیست.")
          : t(
              "No feelings saved for this day yet. Use the box above to add one.",
              "هنوز احساسی برای این روز ثبت نشده. از کادر بالا شروع کن.",
            ),
      ),
    rows.map((item) => {
      const effects = effectsFor?.(day, item.id) || [];
      return h(
        "article",
        {
          key: item.id,
          className: "dd-review-feeling" + (item.fixed ? " closed" : ""),
          "data-feeling-id": item.id,
          style: item.color ? { "--feeling-color": item.color } : undefined,
        },
        editing === item.id
          ? h(DDReviewFeelingForm, {
              React: R,
              data,
              date,
              language,
              setData,
              classify,
              onToast,
              item,
              onFinish: () => setEditing(null),
            })
          : h(
              R.Fragment,
              null,
              h(
                "div",
                { className: "dd-review-feeling-heading" },
                h(
                  "span",
                  { className: "dd-review-status" },
                  item.fixed ? t("Closed", "بسته‌شده") : t("Open", "باز"),
                ),
                RowTools &&
                  h(RowTools, {
                    React: R,
                    language,
                    text: [item.text, item.antidote].filter(Boolean).join("\n"),
                    color: item.color,
                    onToast,
                    onColor: (color) =>
                      setData((old) => {
                        if (
                          !old.days[date]?.bugs?.some(
                            (bug) => bug.id === item.id,
                          )
                        )
                          return old;
                        const copy = structuredClone(old);
                        copy.days[date].bugs.find(
                          (bug) => bug.id === item.id,
                        ).color = color;
                        return copy;
                      }),
                  }),
              ),
              h(
                "p",
                { className: "dd-review-feeling-text", dir: "auto" },
                item.text,
              ),
              item.on &&
                h(
                  "p",
                  { className: "dd-review-context", dir: "auto" },
                  t("Related to: ", "مرتبط با: "),
                  item.on,
                ),
              item.antidote &&
                h(
                  "p",
                  { className: "dd-review-help", dir: "auto" },
                  t("What may help: ", "چیزی که کمک می‌کند: "),
                  item.antidote,
                ),
              effects.length > 0 &&
                h(
                  "div",
                  { className: "dd-review-effects" },
                  h(
                    "small",
                    null,
                    t(
                      "Connections from the board",
                      "ارتباط‌های ثبت‌شده در برد",
                    ),
                  ),
                  effects.map((effect, index) =>
                    h(
                      "p",
                      { key: index, dir: "auto" },
                      effect.title,
                      effect.label ? " — " + effect.label : "",
                    ),
                  ),
                ),
              h(
                "div",
                { className: "dd-review-item-actions" },
                h(
                  "button",
                  {
                    type: "button",
                    onClick: () =>
                      setData((old) =>
                        DDreviewFeelingAction(old, date, item.id, "toggle"),
                      ),
                  },
                  item.fixed
                    ? t("Reopen", "باز کردن دوباره")
                    : t("Close entry", "بستن این مورد"),
                ),
                h(
                  "button",
                  { type: "button", onClick: () => setEditing(item.id) },
                  t("Edit", "ویرایش"),
                ),
                h(
                  "button",
                  {
                    type: "button",
                    className: armed === item.id ? "danger" : "",
                    onClick: () => {
                      if (armed !== item.id) {
                        setArmed(item.id);
                        return;
                      }
                      setData((old) =>
                        DDreviewFeelingAction(old, date, item.id, "delete"),
                      );
                      setArmed(null);
                      onToast?.(t("Entry deleted", "مورد حذف شد"));
                    },
                  },
                  armed === item.id
                    ? t("Confirm delete", "تأیید حذف")
                    : t("Delete", "حذف"),
                ),
                armed === item.id &&
                  h(
                    "button",
                    { type: "button", onClick: () => setArmed(null) },
                    t("Cancel", "لغو"),
                  ),
              ),
            ),
      );
    }),
  );
}

// Deadlines section inside the Day Drawer (with inline check-off + click to open on Board).
function DDReviewDeadlines({ React: R, deadlines, today, language, onToggleItem, focusDeadlineId }) {
  const { h, t, n } = DDreviewUI(R, language);
  if (!deadlines.length) return null;
  return h(
    "section",
    { className: "dd-review-deadlines", "aria-label": t("Deadlines", "ددلاین‌ها") },
    h(
      "header",
      null,
      h("h2", null, DDremIcon(h, "due", false, 13), t("Deadlines", "ددلاین‌ها")),
      h("span", { className: "dd-rem-count" }, n(deadlines.length)),
    ),
    h(
      "ul",
      { className: "dd-drawer-deadline-list" },
      deadlines.map((item) => {
        const title = DDdueName(item, language);
        return h(
          "li",
          {
            key: item.id,
            className: "dd-drawer-deadline",
            "data-drawer-deadline": item.id,
            "data-urgency": item.urgency,
            "data-done": item.done || undefined,
            "data-focused": focusDeadlineId === item.id ? "true" : undefined,
          },
          h(
            "button",
            {
              type: "button",
              className: "dd-drawer-deadline-check",
              "data-drawer-deadline-check": item.id,
              "aria-pressed": !!item.done,
              "aria-label": (item.done ? t("Mark not done: ", "انجام‌نشده: ") : t("Mark done: ", "انجام شد: ")) + title,
              onClick: () => onToggleItem?.({ kind: "due", id: item.id }, item.due),
            },
            item.done ? "✓" : "",
          ),
          h(
            "button",
            {
              type: "button",
              className: "dd-drawer-deadline-open",
              onClick: () => DDopenOnBoard(item),
            },
            h("span", { dir: "auto" }, title),
            h("small", null, DDdueText(item.due, today, language) + " · " + t("Open on Board", "باز کردن در برد")),
          ),
        );
      }),
    ),
  );
}

function DDReviewTasks({
  React: R,
  playful,
  data,
  date,
  language,
  setData,
  onOpenPlan,
  onToggleTask,
  onMoveTask,
  parseTask,
  onToast,
}) {
  const { h, t, n } = DDreviewUI(R, language),
    [text, setText] = R.useState(""),
    [move, setMove] = R.useState({}),
    [error, setError] = R.useState(""),
    day = data.days[date] || DDreviewEmptyDay(date);
  R.useEffect(() => {
    setText("");
    setError("");
    setMove({});
  }, [date]);
  function add(event) {
    event.preventDefault();
    const task = parseTask(text, day);
    if (!task) {
      setError(t("Enter a task name.", "نام کار را بنویس."));
      return;
    }
    setData((old) => {
      const copy = structuredClone(old),
        target = copy.days[date] || (copy.days[date] = DDreviewEmptyDay(date));
      target.blocks.push(task);
      return copy;
    });
    setText("");
    setError("");
    onToast?.(t("Task added to this day", "کار به این روز اضافه شد"));
  }
  return h(
    "section",
    { className: "dd-review-tasks" },
    h(
      "div",
      { className: "dd-review-section-heading" },
      h("h2", null, t("Tasks", "کارها"), " · ", n(day.blocks.length)),
      h(
        "button",
        { type: "button", className: "btn", onClick: () => onOpenPlan(date) },
        t("Open this day in the Engine", "باز کردن این روز در انجین"),
      ),
    ),
    !day.blocks.length &&
      h(
        "p",
        { className: "dd-review-empty" },
        t("No saved tasks on this day.", "کاری برای این روز ثبت نشده."),
      ),
    day.blocks.map((block) =>
      h(
        "article",
        {
          key: block.id,
          className: "dd-review-task" + (block.done ? " done" : "") + (block.carriedTo ? " carried" : ""),
          "data-review-task": block.id,
        },
        h(
          "div",
          { className: "dd-review-task-main" },
          h(
            "button",
            {
              type: "button",
              className: "dd-review-check",
              "aria-label":
                t("Toggle task: ", "تغییر وضعیت کار: ") + block.name,
              "aria-pressed": !!block.done,
              onClick: () => onToggleTask(date, block.id),
            },
            block.done ? "✓" : "○",
          ),
          h(
            "button",
            {
              type: "button",
              className: "dd-review-task-name",
              onClick: () => onOpenPlan(date, block.id),
              dir: "auto",
            },
            playful && block.emo && h("span", { "aria-hidden": true }, h(playful.Emoji, { emoji: block.emo, size: 23 })),
            block.name,
          ),
          h(
            "span",
            { className: "dd-review-minutes" },
            block.carriedTo
              ? DDcarriedText(block, language)
              : block.measure === "count"
              ? n(block.count || 0) + "/" + n(block.times || 1) + t(" times", " بار")
              : block.measure === "wait"
                ? t("Waiting", "در انتظار")
                : DDtimeText(block.min, language),
          ),
          DDspentOf(block) >= 60 && h("span", { className: "dd-review-spent", "data-spent": DDspentOf(block) }, DDspentText(DDspentOf(block), language)),
        ),
        h(
          "details",
          { className: "dd-review-task-options" },
          h("summary", null, t("Task options", "گزینه‌های کار")),
          block.note && h("p", { dir: "auto" }, block.note),
          h(
            "div",
            { className: "dd-review-move" },
            h(
              "label",
              null,
              t(
                "Move to a different day (Gregorian)",
                "انتقال به روز دیگر (تاریخ میلادی)",
              ),
              h("input", {
                type: "date",
                value: move[block.id] || "",
                min: "1900-01-01",
                "aria-label":
                  t("New date for ", "تاریخ جدید برای ") + block.name,
                onChange: (event) => {
                  const value = event.target.value;
                  setMove((old) => ({
                    ...old,
                    [block.id]: value,
                  }));
                },
              }),
            ),
            h(
              "button",
              {
                type: "button",
                disabled:
                  !DDreviewValidDate(move[block.id]) || move[block.id] === date,
                onClick: () => {
                  onMoveTask(date, move[block.id], block.id);
                  onToast?.(t("Task moved", "کار منتقل شد"));
                },
              },
              t("Move task", "انتقال کار"),
            ),
          ),
        ),
      ),
    ),
    h(
      "form",
      { className: "dd-review-task-add", onSubmit: add },
      h(
        "label",
        null,
        t("Add a task for this day", "افزودن کار برای این روز"),
        h("input", {
          value: text,
          maxLength: 4000,
          dir: "auto",
          "aria-label": t("New task for this day", "کار جدید برای این روز"),
          placeholder: t("One thing to do…", "یک کار برای انجام دادن…"),
          onChange: (event) => setText(event.target.value),
        }),
      ),
      h(
        "button",
        { type: "submit", className: "btn solid", disabled: !text.trim() },
        t("Add task", "افزودن کار"),
      ),
    ),
    error && h("p", { role: "alert" }, error),
  );
}
function DDReviewReminders({
  React: R,
  data,
  date,
  system,
  language,
  setData,
  onScheduleReminder,
  onSelectDay,
  onToggleItem,
  onToast,
  first = false,
}) {
  const { h, t, n } = DDreviewUI(R, language),
    [text, setText] = R.useState(""),
    [repeat, setRepeat] = R.useState("once"),
    [on, setOn] = R.useState(date),
    [armed, setArmed] = R.useState(null),
    [open, setOpen] = R.useState(null),
    [draft, setDraft] = R.useState(null),
    root = R.useRef(null),
    reminders = DDreviewReminders(data.setup.reminders, date, system),
    timed = DDcalDayRows([], DDdueOn([...DDlifeItems(data.setup), ...DDtodoDueItems(DDtodoLists(data), { includeDone: true })], date), language).rows,
    openId = open && open.date === date ? open.id : null,
    current = openId && (data.setup.reminders || []).find((item) => item.id === openId);
  R.useEffect(() => {
    setText("");
    setRepeat("once");
    setOn(date);
    setArmed(null);
  }, [date]);
  R.useEffect(() => {
    const go = (event) => {
      const d = event.detail || {};
      if (d.id && d.date) setOpen({ id: d.id, date: d.date, at: Date.now() });
      else setOpen(null);
    };
    window.addEventListener(DDremOpenEvent, go);
    return () => window.removeEventListener(DDremOpenEvent, go);
  }, []);
  R.useEffect(() => {
    if (!current) { setDraft(null); return; }
    setDraft({ id: current.id, title: current.title || "", note: current.note || "" });
    const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
    requestAnimationFrame(() => root.current?.querySelector('[data-reminder-id="' + CSS.escape(current.id) + '"]')?.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" }));
  }, [openId, open?.at]);
  const toggleOpen = (id) => {
    const next = openId === id ? null : id;
    setOpen(next ? { id: next, date, at: Date.now() } : null);
    DDopenReminder(next, next ? date : null);
  };
  const edit = (id, patch) =>
    setData((old) => ({
      ...old,
      setup: {
        ...old.setup,
        reminders: (old.setup.reminders || []).map((item) => (item.id === id ? { ...item, ...patch } : item)),
      },
    }));
  const saveText = () => {
    if (!draft || !current) return;
    const title = draft.title.trim();
    if ((title && title !== current.title) || draft.note !== (current.note || ""))
      edit(current.id, { ...(title ? { title } : {}), note: draft.note });
  };
  const changeRepeat = (value) => {
    if (!current || value === (current.repeat || "once")) return;
    const keep = DDreviewReminders([{ ...current, repeat: value }], date, system).length > 0;
    edit(current.id, keep ? { repeat: value } : { repeat: value, date });
  };
  const moveTo = (value) => {
    if (!current || !DDreviewValidDate(value) || value === current.date) return;
    edit(current.id, { date: value });
    if (!DDreviewReminders([{ ...current, date: value }], date, system).length) {
      setOpen({ id: current.id, date: value, at: Date.now() });
      onSelectDay?.(value);
      onToast?.(t("Reminder moved to ", "یادآور رفت به ") + DDreviewDateLabel(value, language, system));
    }
  };
  function add(event) {
    event.preventDefault();
    if (!text.trim()) return;
    const when = DDreviewValidDate(on) ? on : date;
    const item = {
      id: crypto.randomUUID(),
      date: when,
      title: text.trim(),
      repeat,
      done: false,
      type: data.setup.types?.[0]?.id || "other",
      lane: data.setup.lanes?.[0]?.id || "",
      min: 0,
      note: "",
    };
    setData((old) => ({
      ...old,
      setup: {
        ...old.setup,
        reminders: [item, ...(old.setup.reminders || [])],
      },
    }));
    setText("");
    setOn(date);
    onToast?.(when === date ? t("Reminder added", "یادآور اضافه شد") : t("Reminder added for ", "یادآور اضافه شد برای ") + when);
  }
  const repeatName = (value) =>
    value === "weekly"
      ? t("Every week", "هر هفته")
      : value === "alternate"
        ? t("Every other day", "یک روز در میان")
        : value === "monthly"
          ? t("Every month", "ماهانه")
          : t("This day only", "فقط این روز");
  const isRepeating = (value) => value === "weekly" || value === "alternate" || value === "monthly";
  const count = reminders.length + timed.length;
  return h(
    "section",
    { className: "dd-review-reminders", ref: root, "data-first": first || undefined },
    h(
      "header",
      null,
      h("h2", null, DDremIcon(h, "timed", false, 15), t("Reminders", "یادآورها")),
      count > 0 && h("span", { className: "dd-rem-count" }, n(count)),
    ),
    !count &&
      h(
        "p",
        { className: "dd-review-empty" },
        t("No reminders for this day.", "یادآوری برای این روز نیست."),
      ),
    reminders.map((item) =>
      h(
        "article",
        { key: item.id, className: "dd-review-reminder", "data-reminder-id": item.id, "data-done": item.done || undefined, "data-open": openId === item.id || undefined },
        h(
          "button",
          {
            type: "button",
            className: "dd-rem-check",
            "aria-pressed": !!item.done,
            "aria-label": item.done ? t("Reopen reminder", "باز کردن یادآور") : t("Mark this occurrence done", "انجام این نوبت"),
            title: item.done ? t("Reopen reminder", "باز کردن یادآور") : t("Mark this occurrence done", "انجام این نوبت"),
            onClick: () => setData((old) => DDreviewSetReminderDone(old, date, item.id, !item.done, system)),
          },
          h("svg", { viewBox: "0 0 12 12", width: 12, height: 12, "aria-hidden": true }, h("path", { d: "M3.2 6.2l1.8 1.8 3.8-4", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" })),
        ),
        h(
          "button",
          { type: "button", className: "dd-rem-open", "aria-expanded": openId === item.id, onClick: () => toggleOpen(item.id) },
          h(
            "span",
            null,
            h("strong", { dir: "auto" }, openId === item.id && draft?.id === item.id ? draft.title.trim() || item.title : item.title),
            h(
              "small",
              null,
              (isRepeating(item.repeat) ? "↻ " : "") + repeatName(item.repeat),
              item.done ? " · " + t("Done for this day", "این نوبت انجام‌شده") : "",
              item.note && openId !== item.id ? " · " + t("has a note", "یادداشت دارد") : "",
            ),
          ),
          h("i", { className: "dd-rem-go", "aria-hidden": true }),
        ),
        h(
          "div",
          { className: "dd-review-item-actions" },
          !item.done &&
            h(
              "button",
              { type: "button", onClick: () => onScheduleReminder(item, date) },
              t("Make a task in the Engine", "تبدیل به کار در انجین"),
            ),
          h(
            "button",
            {
              type: "button",
              onClick: () => {
                if (armed !== item.id) {
                  setArmed(item.id);
                  return;
                }
                setData((old) => ({
                  ...old,
                  setup: {
                    ...old.setup,
                    reminders: (old.setup.reminders || []).filter(
                      (reminder) => reminder.id !== item.id,
                    ),
                  },
                }));
                setArmed(null);
                if (openId === item.id) toggleOpen(item.id);
              },
            },
            armed === item.id
              ? t("Confirm delete", "تأیید حذف")
              : item.repeat === "once"
                ? t("Delete", "حذف")
                : t("Delete repeating reminder", "حذف یادآور تکراری"),
          ),
          armed === item.id &&
            h(
              "button",
              { type: "button", onClick: () => setArmed(null) },
              t("Cancel", "لغو"),
            ),
        ),
        openId === item.id && current && draft?.id === item.id &&
          h(
            "div",
            { className: "dd-rem-detail", role: "group", "aria-label": t("Reminder details", "جزئیات یادآور") },
            h(
              "label",
              null,
              t("Title", "عنوان"),
              h("input", {
                value: draft.title,
                maxLength: 300,
                dir: "auto",
                "data-rem-title": true,
                onChange: (event) => setDraft({ ...draft, title: event.target.value }),
                onBlur: saveText,
                onKeyDown: (event) => { if (event.key === "Enter") { event.preventDefault(); saveText(); event.currentTarget.blur(); } },
              }),
            ),
            h(
              "label",
              null,
              current.repeat === "once" ? t("Day", "روز") : t("Starts on", "شروع از"),
              h("input", { type: "date", value: current.date, "data-rem-date": true, onChange: (event) => moveTo(event.target.value) }),
            ),
            h(
              "div",
              { className: "dd-rem-repeat", role: "radiogroup", "aria-label": t("Repeat", "تکرار") },
              ["once", "weekly", "alternate", "monthly"].map((value) =>
                h("button", { key: value, type: "button", role: "radio", "aria-checked": (current.repeat || "once") === value, "data-rem-repeat": value, onClick: () => changeRepeat(value) }, repeatName(value)),
              ),
            ),
            h(
              "label",
              null,
              t("Note", "یادداشت"),
              h("textarea", {
                value: draft.note,
                rows: 2,
                maxLength: 2000,
                dir: "auto",
                placeholder: t("Anything to remember with it", "هر چیزی که همراهش یادت باشد"),
                "data-rem-note": true,
                onChange: (event) => setDraft({ ...draft, note: event.target.value }),
                onBlur: saveText,
              }),
            ),
            h(
              "div",
              { className: "dd-rem-detail-actions" },
              h("button", { type: "button", className: "btn solid", "data-rem-done": true, onClick: () => { saveText(); toggleOpen(item.id); } }, t("Done", "تمام")),
            ),
          ),
      ),
    ),
    timed.map((item) =>
      h(
        "article",
        { key: item.id, className: "dd-review-reminder", "data-reminder-todo": item.id, "data-done": item.done || undefined },
        h(
          "button",
          {
            type: "button",
            className: "dd-rem-check",
            "aria-pressed": !!item.done,
            "aria-label": (item.done ? t("Mark not done: ", "انجام‌نشده: ") : t("Mark done: ", "انجام شد: ")) + item.title,
            onClick: () => onToggleItem?.({ kind: "timed", id: item.id }, date),
          },
          h("svg", { viewBox: "0 0 12 12", width: 12, height: 12, "aria-hidden": true }, h("path", { d: "M3.2 6.2l1.8 1.8 3.8-4", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" })),
        ),
        h(
          "button",
          { type: "button", className: "dd-rem-open", "aria-label": item.time + " · " + item.title + " · " + t("open on the Board", "باز کردن در برد"), onClick: () => DDopenOnBoard(item.item) },
          h(
            "span",
            null,
            h("strong", { dir: "auto" }, item.title),
            h("small", null, h("time", null, item.time), " · ", t("A task in a to-do list · open on the Board", "کاری در یک لیست · باز کردن در برد")),
          ),
          h("i", { className: "dd-rem-go", "aria-hidden": true }),
        ),
      ),
    ),
    h(
      "details",
      null,
      h("summary", null, t("Add a reminder", "افزودن یادآور")),
      h(
        "form",
        { className: "dd-review-reminder-add", onSubmit: add },
        h(
          "label",
          null,
          t("Reminder text", "متن یادآور"),
          h("input", {
            value: text,
            maxLength: 300,
            dir: "auto",
            onChange: (event) => setText(event.target.value),
            "aria-label": t("Reminder text", "متن یادآور"),
          }),
        ),
        h(
          "label",
          null,
          t("On", "در روز"),
          h("input", {
            type: "date",
            value: on,
            onChange: (event) => setOn(event.target.value || date),
            "aria-label": t("Reminder day", "روز یادآور"),
          }),
        ),
        h(
          "label",
          null,
          t("Repeat", "تکرار"),
          h(
            "select",
            {
              value: repeat,
              onChange: (event) => setRepeat(event.target.value),
            },
            h("option", { value: "once" }, t("This day only", "فقط این روز")),
            h("option", { value: "weekly" }, t("Every week", "هر هفته")),
            h("option", { value: "alternate" }, t("Every other day", "یک روز در میان")),
            h("option", { value: "monthly" }, t("Every month", "ماهانه")),
          ),
        ),
        h(
          "button",
          { type: "submit", className: "btn", disabled: !text.trim() },
          t("Save reminder", "ثبت یادآور"),
        ),
      ),
    ),
  );
}
function DDReviewDay({
  React: R,
  data,
  date,
  today,
  system,
  language,
  setData,
  onOpenPlan,
  onToggleTask,
  onToggleItem,
  onMoveTask,
  parseTask,
  onScheduleReminder,
  classify,
  onToast,
  RowTools,
  effectsFor,
  feelingsOnly = false,
  playful,
  PanelIcon,
  onSelectDay,
  onClose,
  viewMode = "plan",
  focusDeadlineId = null,
}) {
  const { h, t, n } = DDreviewUI(R, language),
    day = data.days[date] || DDreviewEmptyDay(date),
    summary = DDreviewSummary(day, data.setup),
    worries = (data.setup.worries || []).filter(
      (item) => item.createdAt === date,
    ),
    id = feelingsOnly ? "dd-feelings-day" : "dd-calendar-day",
    usual = R.useMemo(() => DDusualMinutes(data.days, today), [data.days, today]),
    load = DDdayLoad(day, usual),
    dueItems = R.useMemo(() => [...DDlifeItems(data.setup), ...DDtodoDueItems(DDtodoLists(data), { includeDone: true })], [data]),
    dayDeadlines = feelingsOnly ? [] : DDcalDayRows([], DDdueOn(dueItems, date), language, today).deadlines,
    remindersFirst = !feelingsOnly && (DDreviewReminders(data.setup.reminders, date, system).length > 0 || DDdueOn(dueItems, date).some((item) => item.time));

  const overviewCard = !feelingsOnly && h(
    "div",
    { className: "dd-review-overview", "data-load": load.level },
    h(
      "h2",
      null,
      t("How the day looks", "این روز چطور است"),
      h("span", { className: "dd-cal-load-word" }, DDloadName(load.level, language)),
    ),
    load.tasks > 0 && h("span", { className: "dd-cal-meter", "aria-hidden": true }, h("i", { style: { width: summary.completionPct + "%" } })),
    h(
      "dl",
      null,
      h(
        "div",
        null,
        h("dt", null, t("Tasks done", "کارهای انجام‌شده")),
        h(
          "dd",
          null,
          n(summary.completed),
          t(" of ", " از "),
          n(summary.tasks),
        ),
      ),
      h(
        "div",
        null,
        h("dt", null, t("Planned time", "زمان برنامه")),
        h("dd", null, DDduration(summary.plannedMinutes, language)),
      ),
      h(
        "div",
        null,
        h("dt", null, t("Progress", "پیشرفت")),
        h("dd", { className: "dd-day-progress", title: DDprogressLabel(language), "data-completion": summary.completionPct }, n(summary.completionPct), "%"),
      ),
      summary.focused >= 60 &&
        h(
          "div",
          { className: "dd-review-focused" },
          h("dt", null, t("Focused", "تمرکز با تایمر")),
          h("dd", null, DDduration(Math.round(summary.focused / 60), language)),
        ),
      summary.feelings > 0 &&
        h(
          "div",
          null,
          h("dt", null, t("Feelings & events", "احساسات و اتفاق‌ها")),
          h("dd", null, n(summary.feelings)),
        ),
      day.focus &&
        h(
          "div",
          { className: "dd-review-focus" },
          h("dt", null, t("Focus", "تمرکز")),
          h("dd", { dir: "auto" }, day.focus),
        ),
    ),
    load.level === 4 &&
      date >= today &&
      h(
        "p",
        { className: "dd-cal-hint" },
        t(
          "This day is fuller than your usual. Park something if it feels like too much.",
          "این روز از روز معمولت پرتر است. اگر زیاد به نظر می‌رسد، چیزی را پارک کن.",
        ),
      ),
  );

  return h(
    "section",
    {
      className: "dd-review-day",
      id,
      "aria-label": t("Selected day details", "جزئیات روز انتخاب‌شده"),
    },
    h(
      "header",
      { className: "dd-review-day-heading" },
      h(
        "div",
        null,
        h(
          "small",
          null,
          date === today
            ? t("Today", "امروز")
            : date < today
              ? t("Past day", "روز گذشته")
              : t("Coming day", "روز پیش رو"),
        ),
        h("h2", { "aria-live": "polite" }, DDreviewDateLabel(date, language, system)),
        h("time", { dateTime: date, dir: "ltr" }, date),
      ),
      onClose &&
        h(
          "button",
          {
            type: "button",
            className: "dd-day-drawer-close",
            "data-drawer-close": true,
            "aria-label": t("Close day panel", "بستن جزئیات روز"),
            onClick: onClose,
          },
          "×",
        ),
    ),
    !feelingsOnly &&
      h(DDArchivedNote, { React: R, data, from: date, setData, onToast, language, scope: "day" }),
    // In Daily Report mode, Overview sits right at the top; in Plan mode, Deadlines & Reminders lead.
    viewMode === "report" && overviewCard,
    !feelingsOnly && h(DDReviewDeadlines, { React: R, deadlines: dayDeadlines, today, language, onToggleItem, focusDeadlineId }),
    !feelingsOnly && h(DDReviewReminders, { React: R, data, date, system, language, setData, onScheduleReminder, onSelectDay, onToggleItem, onToast, first: remindersFirst }),
    !feelingsOnly &&
      h(DDReviewTasks, {
        React: R,
        playful,
        data,
        date,
        language,
        setData,
        onOpenPlan,
        onToggleTask,
        onMoveTask,
        parseTask,
        onToast,
      }),
    viewMode !== "report" && overviewCard,
    feelingsOnly
      ? h(DDFeelingsPanel, {
          playful,
          React: R,
          data,
          date,
          language,
          setData,
          classify,
          onToast,
          RowTools,
          effectsFor,
          PanelIcon,
        })
      : null,
    feelingsOnly &&
      worries.length > 0 &&
      h(
        "section",
        { className: "dd-review-worries" },
        h(
          "h2",
          null,
          t("Worries parked on this day", "نگرانی‌های ثبت‌شده در این روز"),
        ),
        h(
          "p",
          null,
          t(
            "Worries stay in Worry parking across days.",
            "این نگرانی‌ها در جای نگرانی‌ها می‌مانند و به روز بعد هم دسترسی داری.",
          ),
        ),
        worries.map((item) => h("p", { key: item.id, dir: "auto" }, item.text)),
        h(
          "button",
          {
            type: "button",
            className: "btn",
            onClick: () =>
              window.dispatchEvent(
                new CustomEvent("debug-day-open-capture", { detail: "worry" }),
              ),
          },
          t("Open Worry parking", "باز کردن جای نگرانی‌ها"),
        ),
      ),
    ((notes) =>
      feelingsOnly
        ? h(
            "section",
            { className: "dd-review-notes" },
            h("h2", null, t("Day note", "یادداشت روز")),
            h("textarea", {
              value: day.journal || "",
              rows: 3,
              maxLength: 4000,
              dir: "auto",
              "aria-label": t("Day note", "یادداشت روز"),
              placeholder: t(
                "Anything you want to remember about this day…",
                "هر چیزی که می‌خواهی از این روز یادت بماند…",
              ),
              onChange: (event) => {
                const value = event.target.value;
                setData((old) => DDreviewField(old, date, "journal", value));
              },
            }),
            h(
              "small",
              null,
              t("Changes save automatically.", "تغییرات خودکار ذخیره می‌شوند."),
            ),
            notes.length > 0 &&
              h(
                "details",
                null,
                h(
                  "summary",
                  null,
                  t("Notes saved on the board", "نوت‌های ثبت‌شده در برد"),
                  " · ",
                  n(notes.length),
                ),
                notes.map((note) =>
                  h("p", { key: note.id, dir: "auto" }, note.label || note.text || DDmediaTitle(note), DDnoteTags(note).length > 0 && h("small", { className: "dd-review-note-tags" }, DDtagText(DDnoteTags(note)))),
                ),
              ),
          )
        : (day.journal || notes.length > 0) &&
          h(
            "section",
            { className: "dd-review-notes brief" },
            h("h2", null, t("Day note", "یادداشت روز")),
            day.journal &&
              h("p", { className: "dd-review-note-text", dir: "auto" }, day.journal),
            notes.length > 0 &&
              h(
                "details",
                null,
                h(
                  "summary",
                  null,
                  t("Notes saved on the board", "نوت‌های ثبت‌شده در برد"),
                  " · ",
                  n(notes.length),
                ),
                notes.map((note) =>
                  h("p", { key: note.id, dir: "auto" }, note.label || note.text || DDmediaTitle(note), DDnoteTags(note).length > 0 && h("small", { className: "dd-review-note-tags" }, DDtagText(DDnoteTags(note)))),
                ),
              ),
          ))((day.notes || []).filter((note) => note.kind !== "emoji")),
  );
}

// Slide-Over Day Drawer wrapper (backdrop click, close button, Escape key).
function DDDayDrawer({ React: R, open, onClose, language, children }) {
  const { h, fa, t } = DDreviewUI(R, language);
  R.useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  if (!open) return null;
  return h(
    "div",
    {
      className: "dd-day-drawer-backdrop",
      "data-day-drawer-backdrop": true,
      dir: fa ? "rtl" : "ltr",
      onClick: (e) => { if (e.target === e.currentTarget) onClose(); },
    },
    h(
      "div",
      {
        className: "dd-day-drawer",
        role: "dialog",
        "aria-modal": true,
        "aria-label": t("Day details", "جزئیات روز"),
        "data-day-drawer": "open",
      },
      children,
    ),
  );
}

export const DDcalendarSections = [
  ["day", "calendar", "Day", "روز"],
];
export function DDCalendarView(props) {
  const { React: R, language, feelingsOnly = false, onSection, sections } = props,
    section = props.section || (feelingsOnly ? "feelings" : "day"),
    { h, t } = DDreviewUI(R, language),
    parts = DDcalendarSections.filter(([id]) => !sections || sections.includes(id)),
    feelings = section === "feelings";
  return h(
    "div",
    {
      className: "dd-review-root",
      "data-section": section,
      dir: language === "fa" ? "rtl" : "ltr",
      "data-panel": parts.find(([id]) => id === section)?.[1] || "calendar",
    },
    h(
      "header",
      { className: "dd-review-page-heading" },
      h(
        "div",
        null,
        h(
          "h1",
          null,
          props.PanelIcon && h(props.PanelIcon, { React: R, id: "calendar" }),
          t("Calendar", "تقویم"),
        ),
        h(
          "p",
          null,
          t(
            "Deadlines, reminders, and your daily rhythm in one place.",
            "ددلاین‌ها، یادآورها و ریتم روزهایت در یک جا.",
          ),
        ),
      ),
      onSection &&
        parts.length > 1 &&
        h(
          "div",
          {
            className: "dd-review-sections",
            role: "tablist",
            "aria-label": t("Calendar sections", "بخش‌های تقویم"),
          },
          parts.map(([id, panel, en, fa]) =>
            h(
              "button",
              {
                key: id,
                type: "button",
                role: "tab",
                "data-panel": panel,
                "aria-selected": section === id,
                onClick: () => onSection(id),
              },
              props.PanelIcon && h(props.PanelIcon, { React: R, id: panel }),
              t(en, fa),
            ),
          ),
        ),
    ),
    h(DDCalendarColumns, { ...props, feelings }),
  );
}

// Unified Full-Width Calendar + 2-State Mode Toggle + Slide-Over Day Drawer.
function DDCalendarColumns(props) {
  const { React: R, feelings, data, today, language, setData, onSelectDay, onMoveTask, parseTask, onToast } = props,
    { h, fa, t } = DDreviewUI(R, language),
    [viewMode, setViewMode] = R.useState(() => (DDreviewLocal("debug-day:calendar-view-mode", "plan") === "report" ? "report" : "plan")),
    onViewMode = (value) => { setViewMode(value); DDreviewRemember("debug-day:calendar-view-mode", value); },
    [mode, setMode] = R.useState(() => (DDreviewLocal("debug-day:calendar-mode", "month") === "week" ? "week" : "month")),
    onMode = (value) => { setMode(value); DDreviewRemember("debug-day:calendar-mode", value); },
    [preference, setPreference] = R.useState(() => DDreviewLocal("debug-day:review-calendar", null)),
    system = ["persian", "gregory"].includes(preference) ? preference : fa ? "persian" : "gregory",
    onSystemChange = (id) => { setPreference(id); DDreviewRemember("debug-day:review-calendar", id); },
    [filters, setFilters] = R.useState({ type: "all", section: "" }),
    [drawerOpen, setDrawerOpen] = R.useState(false),
    [focusDeadlineId, setFocusDeadlineId] = R.useState(null),
    [quickAddDate, setQuickAddDate] = R.useState(null),
    lifeItems = DDlifeItems(data.setup),
    dueItems = R.useMemo(() => [...lifeItems, ...DDtodoDueItems(DDtodoLists(data), { includeDone: true })], [data]);

  // Opening a reminder from anywhere also opens the Day Drawer.
  R.useEffect(() => {
    const onOpen = (e) => { if (e.detail?.id && e.detail?.date) setDrawerOpen(true); };
    window.addEventListener(DDremOpenEvent, onOpen);
    return () => window.removeEventListener(DDremOpenEvent, onOpen);
  }, []);

  const openDay = (d) => {
    setFocusDeadlineId(null);
    onSelectDay?.(d);
    setDrawerOpen(true);
  };
  const jumpFromRadar = (entry) => {
    setFocusDeadlineId(entry.id);
    onSelectDay?.(entry.due);
    setDrawerOpen(true);
  };
  const handleToggleItem = (item, itemDate) => {
    setData((old) => DDcalToggleDone(old, item, itemDate));
  };
  const handleReschedule = (move, targetDate) => {
    if (move.kind === "block" && onMoveTask) {
      onMoveTask(move.from, targetDate, move.id);
      onSelectDay?.(targetDate);
      onToast?.(t("Task moved", "کار منتقل شد"));
      return;
    }
    setData((old) => DDcalReschedule(old, move, targetDate));
    onToast?.(t("Rescheduled to ", "منتقل شد به ") + DDreviewDateLabel(targetDate, language, system));
  };
  const handleQuickAddSubmit = (spec) => {
    setData((old) => DDcalQuickAdd(old, { ...spec, parseTask }).data);
    onToast?.(
      spec.kind === "deadline"
        ? t("Deadline added to Board", "ددلاین روی برد اضافه شد")
        : spec.kind === "reminder"
          ? t("Reminder added", "یادآور اضافه شد")
          : t("Task added", "کار اضافه شد"),
    );
  };

  if (feelings) {
    return h(
      "div",
      { className: "dd-review-columns dd-feelings-columns" },
      h(DDReviewCalendar, {
        ...props,
        feelingsOnly: true,
        onSelect: onSelectDay,
        mode: "month",
        onMode: null,
        viewMode: "report",
        system,
        onSystemChange,
      }),
      h(DDReviewDay, { ...props, system, feelingsOnly: true, viewMode: "report" }),
    );
  }

  return h(
    "div",
    { className: "dd-cal-shell", "data-cal-view": viewMode },
    h(
      "div",
      { className: "dd-cal-mode-bar", style: { display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "10px", marginBottom: "12px" } },
      h(
        "div",
        { className: "dd-cal-view-toggle", role: "group", "aria-label": t("Calendar mode", "حالت تقویم") },
        [
          ["plan", t("Plan & Deadlines", "برنامه و ددلاین")],
          ["report", t("Daily Report", "گزارش روز")],
        ].map(([id, label]) =>
          h(
            "button",
            {
              key: id,
              type: "button",
              "data-cal-view-mode": id,
              "aria-pressed": viewMode === id,
              onClick: () => onViewMode(id),
            },
            label,
          ),
        ),
      ),
    ),
    viewMode === "plan" && h(DDCalRadar, { React: R, dueItems, today, language, onJump: jumpFromRadar }),
    viewMode === "plan" && h(DDCalFilterBar, { React: R, filters, onChange: setFilters, lifeItems, language }),
    h(
      "div",
      { className: "dd-review-columns" + (mode === "week" ? " dd-week-columns" : "") },
      mode === "week"
        ? h(
            R.Fragment,
            null,
            h(DDCalendarWeek, {
              ...props,
              mode,
              onMode,
              viewMode,
              filters,
              system,
              onSystemChange,
              onOpenDay: openDay,
              onToggleItem: handleToggleItem,
              onReschedule: handleReschedule,
              onQuickAdd: (d) => setQuickAddDate(d),
            }),
            h(DDWeekReview, props),
          )
        : h(DDReviewCalendar, {
            ...props,
            feelingsOnly: false,
            onSelect: onSelectDay,
            onOpenDay: openDay,
            mode,
            onMode,
            viewMode,
            filters,
            system,
            onSystemChange,
            onQuickAdd: (d) => setQuickAddDate(d),
            onToggleItem: handleToggleItem,
            onReschedule: handleReschedule,
          }),
    ),
    h(
      DDDayDrawer,
      { React: R, open: drawerOpen, onClose: () => setDrawerOpen(false), language },
      h(DDReviewDay, {
        ...props,
        system,
        feelingsOnly: false,
        viewMode,
        focusDeadlineId,
        onToggleItem: handleToggleItem,
        onClose: () => setDrawerOpen(false),
      }),
    ),
    quickAddDate &&
      h(DDCalQuickAddPopover, {
        React: R,
        date: quickAddDate,
        system,
        language,
        lifeItems,
        onSubmit: handleQuickAddSubmit,
        onClose: () => setQuickAddDate(null),
      }),
  );
}
