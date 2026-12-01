// Reminders & Deadlines in the Calendar (5.84, upgraded 5.97):
// Unified helpers for recurring reminders (once, weekly, alternate, monthly),
// urgency-coded deadlines & reminders, section filtering, quick-add, inline
// check-off, and drag-and-drop rescheduling across Board, To-do lists, Engine,
// and Calendar.
import { DDdueName, DDdueUrgency, DDdueDone, DDdueToggleDone, DDdueClean } from "./deadlines.js";
import { DDvalidDate, DDaddDays, DDcalendarSystem } from "./dates.js";
import { DDtodoToggleDue, DDtodoMoveDue } from "./todos.js";
import { DDlifeItems, DDlifeAdd, DDlifePath, DDsectionTint } from "./life-board.js";
import { DDdefaultMinutes } from "./measure.js";

const partFormats = new Map();
function dateParts(date, system = "gregory") {
  const cal = system === "persian" ? "persian" : "gregory";
  if (!partFormats.has(cal))
    partFormats.set(cal, new Intl.DateTimeFormat("en", { calendar: cal, year: "numeric", month: "numeric", day: "numeric", numberingSystem: "latn", timeZone: "UTC" }));
  const out = {};
  for (const p of partFormats.get(cal).formatToParts(new Date(date + "T12:00:00Z")))
    if (p.type === "year" || p.type === "month" || p.type === "day") out[p.type] = +p.value;
  return out;
}

// Monthly recurrence with month-end clamping in the active calendar system
// (Gregorian or Persian): a reminder created on the 31st (or Persian 30th/31st)
// clamps gracefully to the last day of shorter months (e.g. Feb 28/29, Esfand 29/30).
function matchesMonthly(startDate, date, system) {
  const sp = dateParts(startDate, system), dp = dateParts(date, system);
  if (dp.day === sp.day) return true;
  if (sp.day > dp.day) {
    const tomorrow = dateParts(DDaddDays(date, 1), system);
    return tomorrow.day === 1;
  }
  return false;
}

// The Calendar's reminders that come on `date` (a repeating one is done one day at a time).
export function DDremindersOn(reminders = [], date, system) {
  if (!DDvalidDate(date)) return [];
  const cal = system === "persian" || system === "gregory" ? system : DDcalendarSystem();
  return (reminders || [])
    .filter((reminder) => {
      if (!DDvalidDate(reminder?.date) || reminder.date > date) return false;
      if (reminder.repeat === "monthly") return matchesMonthly(reminder.date, date, cal);
      const days = Math.round((Date.parse(date + "T12:00:00Z") - Date.parse(reminder.date + "T12:00:00Z")) / 86400000);
      return reminder.repeat === "weekly" ? days % 7 === 0 : reminder.repeat === "alternate" ? days % 2 === 0 : reminder.date === date;
    })
    .map((reminder) => (reminder.repeat !== "once" && reminder.completedDates?.includes(date) ? { ...reminder, done: true } : reminder));
}

// The next day a reminder comes on, from `from` on ("" when it has passed).
export function DDreminderNextOn(reminder, from, system) {
  if (!DDvalidDate(reminder?.date) || !DDvalidDate(from)) return "";
  if (reminder.date >= from) return reminder.date;
  if (reminder.repeat === "monthly") {
    const cal = system === "persian" || system === "gregory" ? system : DDcalendarSystem();
    for (let i = 0; i <= 35; i++) {
      const candidate = DDaddDays(from, i);
      if (matchesMonthly(reminder.date, candidate, cal)) return candidate;
    }
    return "";
  }
  const step = reminder.repeat === "weekly" ? 7 : reminder.repeat === "alternate" ? 2 : 0;
  if (!step) return "";
  const days = Math.round((Date.parse(from + "T12:00:00Z") - Date.parse(reminder.date + "T12:00:00Z")) / 86400000);
  return DDaddDays(reminder.date, Math.ceil(days / step) * step);
}

const isDueDone = (item) => (item?.type === "todo" ? !!item.done : DDdueDone(item));

// One day's rows: the Calendar's reminders first (all day), then to-do tasks with a time, by time.
// `due` is that day's deadlines; the ones without a time come back as `deadlines`.
export function DDcalDayRows(reminders = [], due = [], language, today = "") {
  const timed = (due || []).filter((i) => i.time).sort((a, b) => a.time.localeCompare(b.time));
  return {
    rows: [
      ...(reminders || []).map((r) => ({
        kind: "reminder",
        id: r.id,
        title: r.title,
        done: !!r.done,
        repeat: r.repeat || "once",
        urgency: r.done ? "done" : "reminder",
      })),
      ...timed.map((i) => ({
        kind: "timed",
        id: i.id,
        title: DDdueName(i, language),
        time: i.time,
        done: !!i.done,
        urgency: i.done ? "done" : "reminder",
        item: i,
      })),
    ],
    deadlines: (due || [])
      .filter((i) => !i.time)
      .map((i) => {
        const done = isDueDone(i);
        return {
          ...i,
          done,
          urgency: today ? DDdueUrgency(i.due, today, done) : (done ? "done" : "future"),
        };
      }),
  };
}

// Overdue and imminent (today / tomorrow) non-done deadlines for the collapsible top radar strip.
export function DDcalRadarItems(dueItems = [], today, language) {
  if (!DDvalidDate(today)) return { overdue: [], imminent: [], all: [] };
  const tomorrow = DDaddDays(today, 1), overdue = [], imminent = [];
  for (const item of dueItems || []) {
    const due = DDdueClean(item?.due);
    if (!due || item.time || isDueDone(item) || due > tomorrow) continue;
    const entry = {
      id: item.id,
      due,
      title: DDdueName(item, language),
      urgency: due < today ? "overdue" : "imminent",
      item,
    };
    if (due < today) overdue.push(entry);
    else imminent.push(entry);
  }
  const byDue = (a, b) => a.due.localeCompare(b.due) || a.title.localeCompare(b.title);
  overdue.sort(byDue);
  imminent.sort(byDue);
  return { overdue, imminent, all: [...overdue, ...imminent] };
}

// Resolve the Board section ID for any Feed item, to-do item, or daily task.
export function DDcalSectionOf(item, lifeItems = []) {
  if (!item) return "";
  if (item.type === "section") return item.id || "";
  if (item.parent) return item.parent;
  if (item.from) return item.from;
  if (item.type === "todo" && String(item.id || "").startsWith("todo:life:")) {
    const noteId = String(item.id).slice(10).replace(/:\d+$/, "");
    const found = (lifeItems || []).find((i) => i.id === noteId);
    return found?.parent || "";
  }
  return "";
}

// True when `itemSectionId` is `filterSectionId` or nested inside it.
export function DDcalInSection(itemSectionId, filterSectionId, lifeItems = []) {
  if (!filterSectionId) return true;
  if (!itemSectionId) return false;
  if (itemSectionId === filterSectionId) return true;
  return DDlifePath(lifeItems || [], itemSectionId).some((s) => s.id === filterSectionId);
}

// Apply Plan & Deadlines quick filters (type + Board section) to a day's items.
export function DDcalFilterDay({ rows = [], deadlines = [], blocks = [] }, { type = "all", section = "" } = {}, lifeItems = []) {
  const showDeadlines = type === "all" || type === "deadlines";
  const showReminders = type === "all" || type === "reminders";
  const filteredDeadlines = showDeadlines
    ? deadlines.filter((d) => !section || DDcalInSection(DDcalSectionOf(d, lifeItems), section, lifeItems))
    : [];
  const filteredRows = showReminders
    ? rows.filter((r) => {
        if (!section) return true;
        if (r.kind === "timed" && r.item) return DDcalInSection(DDcalSectionOf(r.item, lifeItems), section, lifeItems);
        return false;
      })
    : [];
  const filteredBlocks = (blocks || []).filter((b) => !section || DDcalInSection(b.from || "", section, lifeItems));
  return { rows: filteredRows, deadlines: filteredDeadlines, blocks: filteredBlocks };
}

function emptyDay(date) {
  return { date, heavy: 0, tpl: "", focus: "", mood: "", journal: "", blocks: [], bugs: [], notes: [], canvas: null, pause: null };
}

// Unified quick-add from Calendar (+ button on Month cell or Week column):
// - "deadline": real sticky note with `due` on the Board (setup.life.items)
// - "reminder": setup.reminders entry (supports once/weekly/alternate/monthly)
// - "task": days[date].blocks entry (synced with Engine/Plan)
export function DDcalQuickAdd(snapshot, { kind, date, title, sectionId = "", repeat = "once", note = "", parseTask, id = crypto.randomUUID() }) {
  const cleanTitle = String(title || "").trim();
  if (!snapshot || !DDvalidDate(date) || !cleanTitle) return { data: snapshot, id: "", kind };
  const data = structuredClone(snapshot);
  data.setup ||= {};
  if (kind === "deadline") {
    const current = DDlifeItems(data.setup);
    const parent = sectionId && current.some((i) => i.id === sectionId && i.type === "section") ? sectionId : "";
    const tint = parent ? DDsectionTint(current, parent) : null;
    const nextItems = DDlifeAdd(current, {
      id,
      type: "sticky",
      parent,
      text: cleanTitle.slice(0, 4000),
      due: date,
      color: tint?.fill || "#FFE299",
    });
    data.setup.life = { v: 2, ...(data.setup.life || {}), items: nextItems, links: data.setup.life?.links || [] };
    return { data, id, kind: "deadline" };
  }
  if (kind === "reminder") {
    const validRepeat = ["once", "weekly", "alternate", "monthly"].includes(repeat) ? repeat : "once";
    const item = {
      id,
      date,
      title: cleanTitle.slice(0, 300),
      repeat: validRepeat,
      done: false,
      type: data.setup.types?.[0]?.id || "other",
      lane: data.setup.lanes?.[0]?.id || "",
      min: 0,
      note: String(note || "").trim().slice(0, 2000),
    };
    data.setup.reminders = [item, ...(data.setup.reminders || [])];
    return { data, id, kind: "reminder" };
  }
  if (kind === "task") {
    data.days ||= {};
    const target = data.days[date] || (data.days[date] = emptyDay(date));
    const parsed = parseTask ? parseTask(cleanTitle, target) : null;
    const task = parsed || {
      id,
      name: cleanTitle.slice(0, 300),
      type: "",
      lane: data.setup.lanes?.[0]?.id || "",
      min: DDdefaultMinutes(data.setup?.preferences),
      note: "",
      pri: 0,
      emo: "",
      done: false,
      expanded: true,
      subtasks: [],
    };
    target.blocks.push(task);
    return { data, id: task.id, kind: "task" };
  }
  return { data: snapshot, id: "", kind };
}

// Unified drag-and-drop rescheduling across Month & Week views.
// Updates the true underlying source: Board item `due`, to-do line `📅YYYY-MM-DD`
// (preserving any `THH:MM`), reminder `date`, or moving a `block` between days.
export function DDcalReschedule(snapshot, dragItem, targetDate) {
  if (!snapshot || !dragItem || !DDvalidDate(targetDate)) return snapshot;
  const { kind, id, from } = dragItem;
  if (!id) return snapshot;
  if (kind === "todo" || kind === "timed" || (kind === "due" && String(id).startsWith("todo:"))) {
    return DDtodoMoveDue(snapshot, id, targetDate);
  }
  if (kind === "life" || kind === "due") {
    const items = DDlifeItems(snapshot.setup);
    const found = items.find((i) => i.id === id);
    if (!found || found.due === targetDate) return snapshot;
    const data = structuredClone(snapshot);
    const nextItems = DDlifeItems(data.setup).map((i) => (i.id === id ? { ...i, due: targetDate } : i));
    data.setup.life = { v: 2, ...(data.setup.life || {}), items: nextItems, links: data.setup.life?.links || [] };
    return data;
  }
  if (kind === "reminder") {
    const rem = (snapshot.setup?.reminders || []).find((r) => r.id === id);
    if (!rem || rem.date === targetDate) return snapshot;
    const data = structuredClone(snapshot);
    data.setup.reminders = (data.setup.reminders || []).map((r) => (r.id === id ? { ...r, date: targetDate } : r));
    return data;
  }
  if (kind === "block" && DDvalidDate(from) && from !== targetDate) {
    const sourceDay = snapshot.days?.[from];
    const block = (sourceDay?.blocks || []).find((b) => b.id === id);
    if (!block) return snapshot;
    const data = structuredClone(snapshot);
    data.days[from].blocks = data.days[from].blocks.filter((b) => b.id !== id);
    const dest = data.days[targetDate] || (data.days[targetDate] = emptyDay(targetDate));
    dest.blocks.push(structuredClone(block));
    return data;
  }
  return snapshot;
}

// Unified inline check-off across Month cells, Week columns, and Day Drawer:
// - reminder: toggles `done` (or `completedDates` for repeating)
// - todo / timed: toggles `- [ ]` ↔ `- [x]` in underlying Board/day to-do note
// - life / due: toggles `dueDone` on Board sticky/section
// - block: toggles `done` on daily task
export function DDcalToggleDone(snapshot, item, date) {
  if (!snapshot || !item?.id) return snapshot;
  const { kind, id } = item;
  if (kind === "todo" || kind === "timed" || (kind === "due" && String(id).startsWith("todo:"))) {
    return DDtodoToggleDue(snapshot, id);
  }
  if (kind === "life" || kind === "due") {
    const items = DDlifeItems(snapshot.setup);
    if (!items.some((i) => i.id === id)) return snapshot;
    const data = structuredClone(snapshot);
    const nextItems = DDlifeItems(data.setup).map((i) => (i.id === id ? DDdueToggleDone(i) : i));
    data.setup.life = { v: 2, ...(data.setup.life || {}), items: nextItems, links: data.setup.life?.links || [] };
    return data;
  }
  if (kind === "reminder") {
    const reminder = (snapshot.setup?.reminders || []).find((r) => r.id === id);
    if (!reminder || !DDvalidDate(date)) return snapshot;
    const current = DDremindersOn([reminder], date)[0];
    if (!current) return snapshot;
    const done = !current.done;
    const data = structuredClone(snapshot);
    const target = data.setup.reminders.find((r) => r.id === id);
    if (target.repeat === "once") target.done = done;
    else {
      target.done = false;
      const dates = new Set(target.completedDates || []);
      if (done) dates.add(date);
      else dates.delete(date);
      target.completedDates = [...dates].sort();
    }
    return data;
  }
  if (kind === "block" && DDvalidDate(date)) {
    const day = snapshot.days?.[date];
    if (!(day?.blocks || []).some((b) => b.id === id)) return snapshot;
    const data = structuredClone(snapshot);
    const b = data.days[date].blocks.find((x) => x.id === id);
    b.done = !b.done;
    return data;
  }
  return snapshot;
}

// Asking the day panel to open a reminder: it opens there, and its day is picked.
export const DDremOpenEvent = "debug-day-open-reminder";
export function DDopenReminder(id, date) {
  try { window.dispatchEvent(new CustomEvent(DDremOpenEvent, { detail: { id, date } })); } catch {}
}
// A to-do task (todo:<list>:<n>) or a Feed note with a deadline opens where it lives, on the Board.
export function DDremBoardTarget(item) {
  const id = String(item?.id || "");
  if (!id) return null;
  if (!id.startsWith("todo:")) return { life: id };
  const list = id.slice(5).replace(/:\d+$/, "");
  if (list.startsWith("life:")) return { life: list.slice(5) };
  const m = /^(\d{4}-\d{2}-\d{2}):(.+)$/.exec(list);
  return m ? { date: m[1], id: m[2] } : null;
}
export function DDopenOnBoard(item) {
  const detail = DDremBoardTarget(item);
  if (detail) try { window.dispatchEvent(new CustomEvent("debug-day-open-note", { detail })); } catch {}
  return !!detail;
}

// Small pictures: a ring like Reminders (filled with a check when done), a bell for a time, a diamond for a deadline.
export function DDremIcon(h, kind, done, size = 11) {
  const svg = (children) => h("svg", { viewBox: "0 0 12 12", width: size, height: size, "aria-hidden": true, className: "dd-rem-icon" }, ...children);
  if (kind === "timed")
    return svg([h("path", { key: "b", d: "M3 8.6V5.4a3 3 0 0 1 6 0v3.2l.9 1H2.1z", fill: "none", stroke: "currentColor", strokeWidth: 1.3, strokeLinejoin: "round" }), h("path", { key: "c", d: "M5 10.9a1.1 1.1 0 0 0 2 0", fill: "none", stroke: "currentColor", strokeWidth: 1.3, strokeLinecap: "round" })]);
  if (kind === "due") return svg([h("path", { key: "d", d: "M6 1.6 10.4 6 6 10.4 1.6 6z", fill: "currentColor" })]);
  return done
    ? svg([h("circle", { key: "f", cx: 6, cy: 6, r: 5.4, fill: "currentColor" }), h("path", { key: "k", d: "M3.6 6.1l1.6 1.6 3.2-3.4", fill: "none", stroke: "#fff", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round" })])
    : svg([h("circle", { key: "r", cx: 6, cy: 6, r: 4.8, fill: "none", stroke: "currentColor", strokeWidth: 1.5 })]);
}

// The lines inside a day of the month: deadlines and reminders with urgency coding,
// optional inline check-off, and drag-and-drop rescheduling.
export function DDcalRemLines(h, { rows = [], deadlines = [], date, language, max = 4, interactive = false, onToggle, onDragStart, onDragEnd }) {
  const t = (en, fa) => (language === "fa" ? fa : en);
  const all = [
    ...deadlines.map((i) => ({
      kind: "due",
      dragKind: String(i.id).startsWith("todo:") ? "todo" : "life",
      id: i.id,
      title: DDdueName(i, language),
      done: !!i.done,
      urgency: i.urgency || (i.done ? "done" : "future"),
      item: i,
    })),
    ...rows.map((r) => ({
      ...r,
      dragKind: r.kind === "timed" ? "todo" : "reminder",
      urgency: r.urgency || (r.done ? "done" : "reminder"),
    })),
  ];
  if (!all.length) return null;
  const shown = all.length > max ? all.slice(0, max - 1) : all, rest = all.length - shown.length, marks = all.slice(0, 4);
  return h("span", { className: "dd-cal-rems", "data-cal-remind": date },
    shown.map((r) => h("span", {
        key: r.kind + ":" + r.id,
        className: (r.kind === "due" ? "dd-cal-due-line" : "dd-cal-rem") + " dd-cal-pill",
        "data-cal-open": r.kind,
        "data-cal-open-id": r.id,
        "data-urgency": r.urgency,
        "data-done": r.done || undefined,
        "data-timed": r.time ? true : undefined,
        draggable: interactive ? true : undefined,
        onDragStart: interactive ? (e) => {
          e.stopPropagation();
          const payload = { kind: r.dragKind, id: r.id, from: date };
          try { e.dataTransfer.setData("text/plain", JSON.stringify(payload)); e.dataTransfer.effectAllowed = "move"; } catch {}
          onDragStart?.(payload);
        } : undefined,
        onDragEnd: interactive ? () => onDragEnd?.() : undefined,
        title: (r.time ? r.time + " · " : "") + r.title,
      },
      interactive && onToggle
        ? h("button", {
            type: "button",
            className: "dd-cal-pill-check",
            "data-cal-check": r.kind + ":" + r.id,
            "aria-pressed": !!r.done,
            "aria-label": (r.done ? t("Mark not done: ", "انجام‌نشده: ") : t("Mark done: ", "انجام شد: ")) + r.title,
            onClick: (e) => { e.stopPropagation(); onToggle(r, date); },
          }, DDremIcon(h, r.kind === "due" ? (r.done ? "reminder" : "due") : r.kind, r.done, 11))
        : DDremIcon(h, r.kind, r.done),
      r.time && h("time", null, r.time),
      h("span", { dir: "auto" }, r.title))),
    rest > 0 && h("span", { className: "dd-cal-more" }, t("+" + rest + " more", "+" + rest + " دیگر")),
    // A phone's small day shows a dot for each item, colored by urgency.
    marks.length > 0 && h("span", { className: "dd-cal-rem-dots", "aria-hidden": true }, marks.map((r) => h("i", { key: r.kind + ":" + r.id, "data-urgency": r.urgency, "data-done": r.done || undefined }))));
}

// A click inside a day: when it landed on a reminder/deadline line, open it.
// Returns true when it opened something.
export function DDcalOpenFrom(target, date, due = []) {
  const line = target?.closest?.("[data-cal-open]");
  if (!line) return false;
  const kind = line.getAttribute("data-cal-open"), id = line.getAttribute("data-cal-open-id");
  if (kind === "reminder") { DDopenReminder(id, date); return true; }
  const item = (due || []).find((i) => i.id === id);
  return item ? DDopenOnBoard(item) : false;
}

export const DDcalRemindersCSS = `
.dd-cal-rems{display:flex;flex-direction:column;gap:3px;min-width:0}
.dd-cal-rem,.dd-cal-due-line{display:flex;align-items:flex-start;gap:5px;min-width:0;padding:3px 6px;border-radius:7px;font-size:11.5px;font-weight:500;line-height:1.3;color:var(--ink);cursor:pointer;transition:background-color .12s}
.dd-cal-rem .dd-rem-icon,.dd-cal-due-line .dd-rem-icon{margin-top:2px;flex:none}
.dd-cal-pill[draggable=true]{cursor:grab}
.dd-cal-pill[draggable=true]:active{cursor:grabbing}
.dd-cal-pill-check{all:unset;box-sizing:border-box;flex:none;display:inline-grid;place-items:center;width:16px;height:16px;margin-top:1px;border-radius:50%;cursor:pointer;color:inherit}
.dd-cal-pill-check:hover{background:color-mix(in srgb,currentColor 14%,transparent)}
.dd-cal-pill-check .dd-rem-icon{margin-top:0}
/* Urgency & type color coding: Overdue = Red, Today/Tomorrow = Orange, Future = Neutral, Reminder = Purple, Done = Muted */
.dd-cal-pill[data-urgency="overdue"]{background:color-mix(in srgb,#E53935 13%,transparent);color:#B71C1C}
.dd-cal-pill[data-urgency="overdue"]:hover{background:color-mix(in srgb,#E53935 20%,transparent)}
.dd-cal-pill[data-urgency="overdue"] .dd-rem-icon{color:#E53935}
.dd-cal-pill[data-urgency="imminent"]{background:color-mix(in srgb,#F57C00 14%,transparent);color:#A84300}
.dd-cal-pill[data-urgency="imminent"]:hover{background:color-mix(in srgb,#F57C00 22%,transparent)}
.dd-cal-pill[data-urgency="imminent"] .dd-rem-icon{color:#F57C00}
.dd-cal-pill[data-urgency="future"]{background:var(--wash);color:var(--ink-2,var(--ink))}
.dd-cal-pill[data-urgency="future"]:hover{background:color-mix(in srgb,var(--ink) 11%,transparent)}
.dd-cal-pill[data-urgency="future"] .dd-rem-icon{color:var(--ink-3,var(--muted))}
.dd-cal-pill[data-urgency="reminder"]{background:color-mix(in srgb,var(--rem,#7A5AF8) 12%,transparent);color:var(--ink)}
.dd-cal-pill[data-urgency="reminder"]:hover{background:color-mix(in srgb,var(--rem,#7A5AF8) 20%,transparent)}
.dd-cal-pill[data-urgency="reminder"] .dd-rem-icon{color:var(--rem,#7A5AF8)}
.dd-cal-pill[data-urgency="done"],.dd-cal-pill[data-done]{background:color-mix(in srgb,var(--ink) 5%,transparent);color:var(--ink-3,var(--muted));opacity:.68}
.dd-cal-pill[data-urgency="done"] .dd-rem-icon,.dd-cal-pill[data-done] .dd-rem-icon{color:var(--ink-3,var(--muted))}
.dd-cal-pill[data-urgency="done"]>span,.dd-cal-pill[data-done]>span{text-decoration:line-through}
html[data-theme=dark] .dd-cal-pill[data-urgency="overdue"]{background:color-mix(in srgb,#FF453A 20%,transparent);color:#FF8A80}
html[data-theme=dark] .dd-cal-pill[data-urgency="overdue"] .dd-rem-icon{color:#FF6961}
html[data-theme=dark] .dd-cal-pill[data-urgency="imminent"]{background:color-mix(in srgb,#FF9F0A 20%,transparent);color:#FFCA7A}
html[data-theme=dark] .dd-cal-pill[data-urgency="imminent"] .dd-rem-icon{color:#FF9F0A}
@media (prefers-color-scheme:dark){
  html:root:not([data-theme=light]) .dd-cal-pill[data-urgency="overdue"]{background:color-mix(in srgb,#FF453A 20%,transparent);color:#FF8A80}
  html:root:not([data-theme=light]) .dd-cal-pill[data-urgency="overdue"] .dd-rem-icon{color:#FF6961}
  html:root:not([data-theme=light]) .dd-cal-pill[data-urgency="imminent"]{background:color-mix(in srgb,#FF9F0A 20%,transparent);color:#FFCA7A}
  html:root:not([data-theme=light]) .dd-cal-pill[data-urgency="imminent"] .dd-rem-icon{color:#FF9F0A}
}
.dd-cal-rem time{flex:none;font-weight:650;color:var(--rem-ink);font-variant-numeric:tabular-nums}
.dd-cal-rem>span,.dd-cal-due-line>span{min-width:0;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere}
.dd-cal-more{padding-inline-start:6px;font-size:11px;font-weight:600;color:var(--ink-3,var(--muted))}
.dd-cal-rem-dots{display:none}
@media (min-width:701px){.dd-review-root .dd-cal-marks .dd-cal-due{display:none}}
@media (max-width:700px){
 .dd-cal-rem,.dd-cal-due-line,.dd-cal-more{display:none}
 .dd-cal-rem-dots{display:flex;justify-content:center;gap:3px;margin-top:2px}
 .dd-cal-rem-dots i{width:6px;height:6px;border-radius:50%;background:var(--rem,#7A5AF8)}
 .dd-cal-rem-dots i[data-urgency="overdue"]{background:#E53935}
 .dd-cal-rem-dots i[data-urgency="imminent"]{background:#F57C00}
 .dd-cal-rem-dots i[data-urgency="future"]{background:var(--ink-3,#777)}
 .dd-cal-rem-dots i[data-done]{opacity:.35}
}
/* the day's reminders: rows like Reminders, a tap opens one */
.dd-review-root .dd-review-reminders>header{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:2px}
.dd-review-root .dd-review-reminders>header h2{display:flex;align-items:center;gap:7px;margin:0}
.dd-review-root .dd-review-reminders>header h2 .dd-rem-icon{color:var(--rem)}
.dd-rem-count{min-width:22px;padding:0 7px;border-radius:999px;background:color-mix(in srgb,var(--rem) 16%,transparent);color:var(--rem-ink);font-size:12px;font-weight:600;text-align:center;line-height:20px}
.dd-review-root .dd-review-reminder{display:grid;grid-template-columns:24px minmax(0,1fr);column-gap:10px;align-items:start;margin:0;padding:10px 0;border:0;border-block-start:1px solid var(--rule,var(--rule-2));border-radius:0}
.dd-review-root .dd-review-reminder:first-of-type{border-block-start:0}
.dd-review-root .dd-rem-check{display:grid;place-items:center;width:22px;height:22px;min-height:0;margin-top:1px;padding:0;border:1.6px solid var(--rem);border-radius:50%;background:none;color:#fff;cursor:pointer}
.dd-review-root .dd-rem-check[aria-pressed=true]{background:var(--rem)}
.dd-review-root .dd-rem-check svg{opacity:0}
.dd-review-root .dd-rem-check[aria-pressed=true] svg{opacity:1}
.dd-review-root .dd-rem-bell{display:grid;place-items:center;width:22px;height:22px;margin-top:1px;border-radius:50%;background:color-mix(in srgb,var(--rem) 16%,transparent);color:var(--rem)}
.dd-review-root .dd-rem-open{display:flex;align-items:center;gap:8px;width:100%;min-height:24px;padding:0;border:0;background:none;color:var(--ink);text-align:start;cursor:pointer}
.dd-review-root .dd-rem-open:hover{background:none}
.dd-rem-open>span{display:flex;flex-direction:column;gap:1px;flex:1;min-width:0}
.dd-review-root .dd-review-reminder .dd-rem-open strong{font-size:15px;font-weight:500;line-height:1.3;overflow-wrap:anywhere}
.dd-review-root .dd-review-reminder .dd-rem-open small{font-size:12.5px;color:var(--ink-3,var(--muted))}
.dd-rem-open time{font-weight:650;color:var(--rem-ink)}
.dd-review-reminder[data-done] .dd-rem-open strong{text-decoration:line-through;color:var(--muted)}
.dd-rem-open .dd-rem-go{flex:none;width:8px;height:8px;margin-inline-end:4px;border-block-start:1.6px solid var(--ink-4,var(--muted));border-inline-end:1.6px solid var(--ink-4,var(--muted));transform:rotate(45deg);transition:transform .15s}
[dir=rtl] .dd-rem-open .dd-rem-go{transform:rotate(-45deg)}
.dd-rem-open[aria-expanded=true] .dd-rem-go{transform:rotate(135deg)}
.dd-review-root .dd-review-reminder .dd-review-item-actions{grid-column:2;margin-top:6px}
.dd-review-root .dd-review-reminder[data-open]{animation:dd-rem-flash 1.2s ease-out}
@keyframes dd-rem-flash{0%{background:color-mix(in srgb,var(--rem) 18%,transparent)}100%{background:transparent}}
.dd-review-root .dd-review-reminder[data-open] .dd-review-item-actions{grid-row:3}
.dd-rem-detail{grid-row:2;grid-column:1/-1;display:grid;gap:10px;margin-top:10px;padding:12px;border-radius:16px;background:var(--wash)}
.dd-rem-detail label{display:grid;gap:4px;font-size:12px;font-weight:500;color:var(--ink-2,var(--muted))}
.dd-review-root .dd-rem-detail input,.dd-review-root .dd-rem-detail textarea{width:100%;min-height:38px;padding:8px 12px;border:0;border-radius:10px;background:var(--panel,var(--paper));color:var(--ink);font:inherit;font-size:14px;box-sizing:border-box}
.dd-review-root .dd-rem-detail textarea{min-height:64px;resize:vertical}
.dd-rem-repeat{display:flex;flex-wrap:wrap;gap:2px;padding:2px;border-radius:10px;background:color-mix(in srgb,var(--ink) 7%,transparent)}
.dd-review-root .dd-rem-repeat button{flex:1 1 auto;min-height:32px;padding:0 8px;white-space:nowrap;border:0;border-radius:8px;background:none;color:var(--ink-2,var(--muted));font-size:12px;font-weight:500;box-shadow:none}
.dd-review-root .dd-rem-repeat button[aria-checked=true]{background:var(--panel,var(--paper));color:var(--ink);box-shadow:0 1px 3px #0002}
.dd-rem-detail-actions{display:flex;justify-content:flex-end;gap:6px}
.dd-review-root .dd-rem-detail-actions button{min-height:34px;padding:0 16px;border-radius:999px;font-weight:600}
@media (pointer:coarse){.dd-review-root .dd-rem-check{width:28px;height:28px}.dd-review-root .dd-review-reminder{grid-template-columns:30px minmax(0,1fr)}}
@media (prefers-reduced-motion:reduce){.dd-review-root .dd-review-reminder[data-open]{animation:none}}
/* the week: pinned deadlines & reminders zone above daily tasks */
.dd-week-pinned{display:flex;flex-direction:column;gap:4px;margin:0;padding:0 0 6px;list-style:none;border-bottom:1px solid var(--rule)}
.dd-week-pinned li{display:flex;align-items:flex-start;gap:4px;min-width:0}
.dd-week-pinned .dd-cal-pill{flex:1;min-width:0}
.dd-week-pinned-open{all:unset;flex:1;min-width:0;display:flex;align-items:flex-start;gap:4px;cursor:pointer;color:inherit;font:inherit;text-align:start}
.dd-week-pinned-open>span{min-width:0;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;overflow-wrap:anywhere}
.dd-week-pinned-open time{flex:none;font-weight:650;color:var(--rem-ink);font-variant-numeric:tabular-nums}
`;
export function DDinstallCalReminders() {
  if (typeof document === "undefined" || document.getElementById("dd-cal-reminders")) return;
  document.head.append(Object.assign(document.createElement("style"), { id: "dd-cal-reminders", textContent: DDcalRemindersCSS }));
}
