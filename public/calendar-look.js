// The Calendar's month (5.57, upgraded 5.97): unified full-width layout with
// slide-over Day Drawer across both "Plan & Deadlines" and "Daily Report" modes.
// In Daily Report mode, each day shows how full it was against your own usual
// day and how much got done. Nothing here is a score or a target.
import { DDplanMinutes } from "./measure.js";
import { DDenergyOf } from "./energy.js";
import { DDcompletion } from "./planner.js";

const named = (b) => b && String(b.name || "").trim();
// A heavy task weighs a little more than its minutes; a task with no time
// still counts for something.
const weight = (b) => (DDplanMinutes(b) || 30) + (DDenergyOf(b) === "heavy" ? 45 : 0);

// The middle of how much you usually plan on a day that has tasks (last 60
// days before `today`). Falls back to 5 hours until there are a few days.
export function DDusualMinutes(days = {}, today = "") {
  const list = Object.values(days || {})
    .filter((d) => d?.date && (!today || (d.date < today && d.date >= shift(today, -60))))
    .map((d) => (d.blocks || []).filter(named).reduce((sum, b) => sum + weight(b), 0))
    .filter((m) => m > 0)
    .sort((a, b) => a - b);
  if (list.length < 5) return 300;
  const middle = list[Math.floor(list.length / 2)];
  return Math.max(120, middle);
}
function shift(date, amount) {
  const d = new Date(date + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + amount);
  return d.toISOString().slice(0, 10);
}

// One day: how full (level 0 = nothing, 1 light, 2 steady, 3 full, 4 packed)
// and how much is done. `share` is the day's Progress (5.85.3): the same
// measure as the percent everywhere else (planner.js DDcompletion, by
// priority), so the bar and the number never disagree. Fullness stays by time.
export function DDdayLoad(day, usual = 300, laneIds) {
  // A task carried on to a later day counts there, not here (5.86.2).
  const blocks = (day?.blocks || []).filter((b) => named(b) && !b.carriedTo),
    minutes = blocks.reduce((sum, b) => sum + weight(b), 0),
    done = blocks.filter((b) => b.done),
    ratio = usual > 0 ? minutes / usual : 0;
  return {
    tasks: blocks.length,
    done: done.length,
    minutes,
    planned: blocks.reduce((sum, b) => sum + (DDplanMinutes(b) || 0), 0),
    share: DDcompletion(day, laneIds).percent,
    allDone: blocks.length > 0 && done.length === blocks.length,
    level: !blocks.length ? 0 : ratio < 0.5 ? 1 : ratio < 1.05 ? 2 : ratio < 1.4 ? 3 : 4,
  };
}

export function DDloadName(level, language) {
  const fa = language === "fa";
  return [
    fa ? "خالی" : "Empty",
    fa ? "سبک" : "Light",
    fa ? "معمولی" : "Steady",
    fa ? "پر" : "Full",
    fa ? "خیلی پر" : "Packed",
  ][level] || "";
}

// The month in a line: tasks done, full days and the fullest day so far.
export function DDmonthLoad(days = {}, dates = [], usual = 300, today = "") {
  let tasks = 0, done = 0, full = 0, finished = 0, top = null;
  for (const date of dates) {
    const load = DDdayLoad(days[date], usual);
    if (!load.tasks) continue;
    tasks += load.tasks;
    done += load.done;
    if (load.level >= 3) full += 1;
    if (load.allDone && (!today || date <= today)) finished += 1;
    if (!top || load.minutes > top.minutes) top = { date, minutes: load.minutes, level: load.level };
  }
  return { tasks, done, full, finished, top };
}

// The other calendar's day number, shown small beside the main one.
const altFormats = new Map();
export function DDaltDay(date, system, language) {
  const other = system === "persian" ? "gregory" : "persian",
    key = other + language;
  if (!altFormats.has(key))
    altFormats.set(key, new Intl.DateTimeFormat(language === "fa" ? "fa-IR" : "en-GB", { calendar: other, day: "numeric", timeZone: "UTC" }));
  try { return altFormats.get(key).format(new Date(date + "T12:00:00Z")); } catch { return ""; }
}
export function DDaltMonth(date, system, language) {
  const other = system === "persian" ? "gregory" : "persian";
  try {
    return new Intl.DateTimeFormat(language === "fa" ? "fa-IR" : "en-GB", { calendar: other, month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(date + "T12:00:00Z"));
  } catch { return ""; }
}

// Short time for a small space: "45m", "3h", "3.5h" (Persian: "۴۵د"، "۳٫۵س").
export function DDshortTime(minutes, language) {
  const fa = language === "fa", m = Math.max(0, Math.round(minutes || 0));
  if (!m) return "";
  if (m < 60) return fa ? m.toLocaleString("fa-IR") + "د" : m + "m";
  const hours = Math.round(m / 30) / 2;
  return fa ? hours.toLocaleString("fa-IR") + "س" : hours + "h";
}

export const DDcalendarLookCSS = `
.dd-review-root{max-width:1440px;margin-inline:auto;--rem:#7A5AF8;--rem-ink:color-mix(in srgb,#7A5AF8 72%,var(--ink))}
/* Unified full-width layout in both Plan & Deadlines and Daily Report modes */
.dd-review-root .dd-review-columns{display:grid;grid-template-columns:minmax(0,1fr);gap:16px}
.dd-review-root .dd-review-columns.dd-feelings-columns{grid-template-columns:minmax(0,1fr) minmax(300px,380px);gap:20px}
.dd-review-root .dd-review-columns>.dd-review-calendar{position:static;min-width:0}
/* Top Calendar header + 2-state mode toggle */
.dd-review-root .dd-review-page-heading{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px 16px}
.dd-cal-view-toggle{display:inline-flex;gap:2px;padding:3px;border-radius:999px;background:var(--wash);box-shadow:inset 0 0 0 1px var(--rule)}
.dd-review-root .dd-cal-view-toggle button{min-height:34px;padding:0 16px;border:0;border-radius:999px;background:none;color:var(--ink-2,var(--muted));font:600 13.5px/1 var(--sans);cursor:pointer;white-space:nowrap;transition:background-color .14s,color .14s}
.dd-review-root .dd-cal-view-toggle button[aria-pressed=true]{background:var(--panel,var(--paper));color:var(--ink);box-shadow:0 3px 8px rgba(0,0,0,.1),0 0 0 .5px rgba(0,0,0,.05)}
html[data-theme=dark] .dd-review-root .dd-cal-view-toggle button[aria-pressed=true]{background:#636366}
@media (prefers-color-scheme:dark){html:root:not([data-theme=light]) .dd-review-root .dd-cal-view-toggle button[aria-pressed=true]{background:#636366}}
/* Collapsible Top Radar Strip (only renders when overdue or today/tomorrow deadlines exist) */
.dd-cal-radar{margin:0 0 12px;border-radius:16px;background:color-mix(in srgb,#F57C00 9%,var(--panel,var(--paper)));box-shadow:inset 0 0 0 1px color-mix(in srgb,#F57C00 24%,transparent);overflow:hidden}
.dd-cal-radar[data-has-overdue=true]{background:color-mix(in srgb,#E53935 8%,var(--panel,var(--paper)));box-shadow:inset 0 0 0 1px color-mix(in srgb,#E53935 22%,transparent)}
.dd-cal-radar-head{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;min-height:42px;padding:8px 14px;border:0;background:none;color:var(--ink);font:600 13px/1.3 var(--sans);cursor:pointer;text-align:start}
.dd-cal-radar-head:hover{background:color-mix(in srgb,var(--ink) 4%,transparent)}
.dd-cal-radar-counts{display:flex;align-items:center;flex-wrap:wrap;gap:8px}
.dd-cal-radar-badge{display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:999px;font-size:12px;font-weight:600}
.dd-cal-radar-badge[data-urgency="overdue"]{background:color-mix(in srgb,#E53935 16%,transparent);color:#B71C1C}
.dd-cal-radar-badge[data-urgency="imminent"]{background:color-mix(in srgb,#F57C00 16%,transparent);color:#A84300}
html[data-theme=dark] .dd-cal-radar-badge[data-urgency="overdue"]{color:#FF8A80}
html[data-theme=dark] .dd-cal-radar-badge[data-urgency="imminent"]{color:#FFCA7A}
@media (prefers-color-scheme:dark){
  html:root:not([data-theme=light]) .dd-cal-radar-badge[data-urgency="overdue"]{color:#FF8A80}
  html:root:not([data-theme=light]) .dd-cal-radar-badge[data-urgency="imminent"]{color:#FFCA7A}
}
.dd-cal-radar-chevron{font-size:12px;color:var(--ink-3,var(--muted));transition:transform .15s}
.dd-cal-radar[data-open=true] .dd-cal-radar-chevron{transform:rotate(180deg)}
.dd-cal-radar-list{display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0 14px 12px;list-style:none}
.dd-cal-radar-list button{display:inline-flex;align-items:center;gap:6px;max-width:280px;min-height:30px;padding:4px 10px;border:0;border-radius:999px;font:500 12.5px/1.2 var(--sans);cursor:pointer;text-align:start}
.dd-cal-radar-list button[data-urgency="overdue"]{background:color-mix(in srgb,#E53935 14%,var(--panel,var(--paper)));color:#B71C1C}
.dd-cal-radar-list button[data-urgency="imminent"]{background:color-mix(in srgb,#F57C00 14%,var(--panel,var(--paper)));color:#A84300}
html[data-theme=dark] .dd-cal-radar-list button[data-urgency="overdue"]{color:#FF8A80}
html[data-theme=dark] .dd-cal-radar-list button[data-urgency="imminent"]{color:#FFCA7A}
@media (prefers-color-scheme:dark){
  html:root:not([data-theme=light]) .dd-cal-radar-list button[data-urgency="overdue"]{color:#FF8A80}
  html:root:not([data-theme=light]) .dd-cal-radar-list button[data-urgency="imminent"]{color:#FFCA7A}
}
.dd-cal-radar-list button>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dd-cal-radar-list button>small{flex:none;opacity:.75;font-size:11px}
/* Quick Filter Bar */
.dd-cal-filters{display:flex;align-items:center;flex-wrap:wrap;gap:8px;margin:0 0 14px;padding:8px 10px;border-radius:14px;background:var(--wash)}
.dd-cal-filter-group{display:inline-flex;align-items:center;gap:3px;flex-wrap:wrap}
.dd-cal-filter-sep{width:1px;height:18px;background:var(--rule-2);margin-inline:4px}
.dd-review-root .dd-cal-filters button{display:inline-flex;align-items:center;gap:6px;min-height:28px;padding:0 11px;border:0;border-radius:999px;background:transparent;color:var(--ink-2,var(--muted));font:500 12.5px/1 var(--sans);cursor:pointer;white-space:nowrap}
.dd-review-root .dd-cal-filters button:hover{background:color-mix(in srgb,var(--ink) 7%,transparent);color:var(--ink)}
.dd-review-root .dd-cal-filters button[aria-pressed=true]{background:var(--panel,var(--paper));color:var(--ink);font-weight:600;box-shadow:0 1px 3px rgba(0,0,0,.1),0 0 0 .5px var(--rule-2)}
.dd-cal-filter-dot{width:8px;height:8px;border-radius:50%;flex:none;box-shadow:inset 0 0 0 1px rgba(0,0,0,.15)}
.dd-review-root .dd-cal-filter-reset{margin-inline-start:auto;color:var(--now,#0088FF)!important;font-weight:600!important}
/* Calendar shell & controls */
.dd-review-root .dd-review-calendar{padding:22px 22px 18px;border-radius:22px;border:1px solid var(--rule-2);background:var(--panel,var(--paper));box-shadow:0 1px 2px #0000000d}
.dd-review-root .dd-review-calendar-head{display:flex;justify-content:space-between;flex-wrap:wrap;align-items:center;margin-bottom:12px;gap:12px 16px}
.dd-review-root .dd-review-calendar-head h2{margin:0;font-size:28px;font-weight:650;letter-spacing:-.01em;line-height:1.2}
.dd-review-root .dd-review-calendar-head p{margin:2px 0 0;font-size:13px;color:var(--ink-3,var(--muted))}
.dd-cal-tools{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.dd-review-root .dd-cal-tools button{min-height:36px;padding:0 12px;border-radius:9px;font-size:13px}
.dd-review-root .dd-review-month-controls{display:flex;gap:4px;margin:0}
.dd-review-root .dd-review-month-controls button{min-height:36px;padding:0 12px;border-radius:9px}
.dd-review-root .dd-review-month-controls button:first-child,.dd-review-root .dd-review-month-controls button:last-child{width:36px;padding:0;font-size:16px}
.dd-cal-seg,.dd-review-root .dd-cal-modes{display:inline-flex;padding:3px;border-radius:10px;background:var(--wash);box-shadow:inset 0 0 0 1px var(--rule-2)}
.dd-review-root .dd-cal-seg button,.dd-review-root .dd-cal-modes button{min-height:30px;padding:0 10px;border:0;border-radius:7px;color:var(--ink-2,var(--muted));background:none;font-weight:500}
.dd-review-root .dd-cal-seg button[aria-checked=true],.dd-review-root .dd-cal-modes button[aria-pressed=true]{background:var(--paper);color:var(--ink);box-shadow:0 1px 2px #0002}
.dd-review-root .dd-cal-tools .dd-week-modes{margin:0}
.dd-cal-summary{display:flex;flex-wrap:wrap;gap:6px 18px;margin:10px 0 14px;padding:0;list-style:none;font-size:13px;color:var(--muted)}
.dd-cal-summary b{color:var(--ink);font-weight:600;font-size:15px;margin-inline-end:4px}
/* Spacious Month Grid */
.dd-review-root .dd-review-month-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}
.dd-review-root .dd-review-weekday{font:600 11.5px/2 var(--sans);letter-spacing:.04em;text-transform:uppercase;color:var(--ink-3,var(--muted));padding:0 4px 4px}
.dd-review-root .dd-review-month-grid .dd-review-date{position:relative;display:grid;grid-template-rows:auto 1fr auto;align-items:start;justify-items:stretch;min-height:124px;padding:10px 10px 8px;gap:6px;border:1px solid var(--rule);border-radius:16px;background:color-mix(in srgb,var(--load,transparent) 100%,var(--panel,var(--paper)));color:var(--ink);text-align:start;line-height:1.3;cursor:pointer;transition:border-color .12s,box-shadow .12s,background-color .12s;box-sizing:border-box}
.dd-review-root .dd-review-month-grid .dd-review-date:hover{border-color:var(--rule-2);background:color-mix(in srgb,var(--load,transparent) 100%,color-mix(in srgb,var(--wash) 55%,var(--panel,var(--paper))))}
.dd-review-root .dd-review-month-grid .dd-review-date.drag-over{border-color:var(--now,#0088FF);box-shadow:inset 0 0 0 2px var(--now,#0088FF);background:color-mix(in srgb,var(--now,#0088FF) 8%,var(--panel,var(--paper)))}
.dd-review-root [data-load="1"]{--load:color-mix(in srgb,var(--now,#1E9BB3) 7%,transparent)}
.dd-review-root [data-load="2"]{--load:color-mix(in srgb,var(--now,#1E9BB3) 14%,transparent)}
.dd-review-root [data-load="3"]{--load:color-mix(in srgb,var(--now,#1E9BB3) 23%,transparent)}
.dd-review-root [data-load="4"]{--load:color-mix(in srgb,#E8833A 24%,transparent)}
.dd-review-root .dd-review-month-grid .dd-review-date.outside{opacity:.42}
.dd-review-root .dd-review-month-grid .dd-review-date[aria-pressed=true]{border-color:var(--now,#0088FF);box-shadow:inset 0 0 0 2px var(--now,#0088FF)}
.dd-review-root .dd-review-month-grid .dd-review-date.today{box-shadow:none}
.dd-review-root .dd-review-month-grid .dd-review-date.today[aria-pressed=true]{box-shadow:inset 0 0 0 2px var(--now,#0088FF)}
.dd-review-root .dd-review-date-top{display:flex;align-items:center;justify-content:space-between;gap:4px;min-height:24px}
.dd-cal-num{display:inline-flex;align-items:baseline;gap:5px;min-width:0}
.dd-review-root .dd-review-date strong{font-size:16px;font-weight:600;line-height:1;font-variant-numeric:tabular-nums}
.dd-review-root .dd-review-date.today strong{display:inline-grid;place-items:center;min-width:26px;height:26px;margin:-4px 0 -4px -4px;padding:0 5px;border-radius:999px;background:var(--now,#1E9BB3);color:#fff;text-decoration:none}
[dir=rtl] .dd-review-root .dd-review-date.today strong{margin:-4px -4px -4px 0}
.dd-cal-alt{font-size:10.5px;font-style:normal;color:var(--ink-3,var(--muted));white-space:nowrap}
.dd-review-root .dd-review-date-mood{font-size:15px;line-height:1}
.dd-cal-marks{display:inline-flex;gap:4px;align-items:center}
/* Subtle + quick-add button on every day cell (hover/focus on desktop, accessible on touch) */
.dd-cal-quick-add-btn{display:inline-grid;place-items:center;width:22px;height:22px;min-width:0;min-height:0;padding:0;border:0;border-radius:50%;background:var(--wash);color:var(--ink-2,var(--muted));font:600 14px/1 var(--sans);cursor:pointer;opacity:0;transition:opacity .12s,background-color .12s,color .12s}
.dd-review-date:hover .dd-cal-quick-add-btn,.dd-review-date:focus-within .dd-cal-quick-add-btn,.dd-cal-quick-add-btn:focus-visible,.dd-week-day:hover .dd-cal-quick-add-btn,.dd-week-day:focus-within .dd-cal-quick-add-btn{opacity:1}
.dd-cal-quick-add-btn:hover{background:var(--now,#0088FF);color:#fff}
@media (hover:none),(pointer:coarse){.dd-cal-quick-add-btn{opacity:.85;width:28px;height:28px}}
.dd-cal-body{display:flex;flex-direction:column;gap:5px;min-height:0;min-width:0}
.dd-cal-shell[data-cal-view="report"] .dd-cal-body{justify-content:flex-end}
.dd-cal-meter{position:relative;display:block;height:6px;border-radius:999px;background:color-mix(in srgb,var(--ink) 12%,transparent);overflow:hidden}
.dd-cal-meter i{position:absolute;inset-block:0;inset-inline-start:0;border-radius:inherit;background:var(--ink)}
.dd-review-date[data-all-done=true] .dd-cal-meter i{background:#2BA672}
.dd-cal-meta{display:flex;justify-content:space-between;gap:4px;font-size:11.5px;line-height:1.2;color:var(--ink-2,var(--muted));font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden}
.dd-cal-meta b{font-weight:600;color:var(--ink)}
.dd-cal-check{color:#2BA672;font-weight:700}
.dd-cal-word{font-size:11px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dd-review-root .dd-review-date .dd-cal-sections{position:static;height:3px;margin:0;border-radius:999px;overflow:hidden}
.dd-review-root .dd-review-date small{display:none}
.dd-cal-legend{display:flex;flex-wrap:wrap;align-items:center;gap:8px 16px;margin-top:16px;padding-top:12px;border-top:1px solid var(--rule);font-size:12px;color:var(--ink-3,var(--muted))}
.dd-cal-legend span{display:inline-flex;align-items:center;gap:6px}
.dd-cal-legend i[data-load]{display:inline-block;width:14px;height:14px;border-radius:50%;border:0;background:color-mix(in srgb,var(--load,transparent) 100%,var(--paper))}
.dd-cal-legend .dd-cal-meter{width:28px;display:inline-block}
.dd-cal-legend-dot{display:inline-block;width:9px;height:9px;border-radius:50%}
.dd-cal-legend-dot[data-urgency="overdue"]{background:#E53935}
.dd-cal-legend-dot[data-urgency="imminent"]{background:#F57C00}
.dd-cal-legend-dot[data-urgency="future"]{background:var(--ink-3,#777)}
.dd-cal-legend-dot[data-urgency="reminder"]{background:var(--rem,#7A5AF8)}
.dd-review-root .dd-review-calendar-key{display:none}
/* Slide-over Day Drawer (right in LTR, left in RTL; bottom sheet on mobile) */
.dd-day-drawer-backdrop{position:fixed;inset:0;z-index:260;background:var(--scrim,rgba(0,0,0,.28));-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);display:flex;justify-content:flex-end}
.dd-day-drawer{width:min(460px,100vw);height:100%;max-height:100dvh;overflow-y:auto;padding:20px 20px 32px;background:var(--paper,#F2F2F7);color:var(--ink);box-shadow:-12px 0 40px -12px rgba(0,0,0,.28);box-sizing:border-box;display:flex;flex-direction:column;gap:14px;animation:dd-drawer-in .18s ease-out}
[dir=rtl] .dd-day-drawer{box-shadow:12px 0 40px -12px rgba(0,0,0,.28)}
@keyframes dd-drawer-in{from{opacity:.7;transform:translateX(24px)}to{opacity:1;transform:none}}
[dir=rtl] .dd-day-drawer{animation-name:dd-drawer-in-rtl}
@keyframes dd-drawer-in-rtl{from{opacity:.7;transform:translateX(-24px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.dd-day-drawer{animation:none}}
.dd-day-drawer-close{display:inline-grid;place-items:center;width:34px;height:34px;min-width:0;min-height:0;padding:0;border:0;border-radius:50%;background:var(--wash);color:var(--ink-2,var(--muted));font:500 20px/1 var(--sans);cursor:pointer;flex:none}
.dd-day-drawer-close:hover{background:color-mix(in srgb,var(--ink) 14%,transparent);color:var(--ink)}
/* Quick-Add Popover Dialog */
.dd-cal-quick-backdrop{position:fixed;inset:0;z-index:320;background:var(--scrim,rgba(0,0,0,.22));display:grid;place-items:center;padding:16px}
.dd-cal-quick-pop{width:min(380px,100%);padding:18px;border-radius:22px;background:var(--panel,var(--paper));color:var(--ink);box-shadow:0 24px 64px -16px rgba(0,0,0,.35),0 0 0 1px var(--rule-2);display:flex;flex-direction:column;gap:12px;box-sizing:border-box}
.dd-cal-quick-pop header{display:flex;align-items:center;justify-content:space-between;gap:8px}
.dd-cal-quick-pop header h3{margin:0;font:650 16px/1.25 var(--display,var(--sans))}
.dd-cal-quick-tabs{display:flex;gap:2px;padding:3px;border-radius:999px;background:var(--wash)}
.dd-cal-quick-tabs button{flex:1;min-height:32px;padding:0 10px;border:0;border-radius:999px;background:none;color:var(--ink-2,var(--muted));font:500 13px/1 var(--sans);cursor:pointer}
.dd-cal-quick-tabs button[aria-pressed=true]{background:var(--panel,var(--paper));color:var(--ink);font-weight:600;box-shadow:0 2px 6px rgba(0,0,0,.1)}
.dd-cal-quick-form{display:flex;flex-direction:column;gap:10px}
.dd-cal-quick-form label{display:flex;flex-direction:column;gap:4px;font-size:12px;font-weight:500;color:var(--ink-2,var(--muted))}
.dd-cal-quick-form input,.dd-cal-quick-form select,.dd-cal-quick-form textarea{width:100%;min-height:38px;padding:8px 12px;border:0;border-radius:10px;background:var(--wash);color:var(--ink);font:inherit;font-size:14px;box-sizing:border-box}
.dd-cal-quick-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:2px}
/* Day Drawer inner cards */
.dd-review-root .dd-review-day{display:flex;flex-direction:column;gap:12px}
.dd-review-root .dd-review-day>section,.dd-review-root .dd-review-day>.dd-review-overview{margin:0}
.dd-review-root .dd-review-day-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;padding-bottom:6px}
.dd-review-root .dd-review-day-heading h2{margin:0;font-size:20px;line-height:1.3}
.dd-review-root .dd-review-day-heading small{display:inline-block;margin:0 0 4px;padding:2px 9px;border-radius:999px;background:var(--wash);color:var(--ink-2,var(--muted));font-size:11.5px;font-weight:500}
.dd-review-root .dd-review-day-heading time{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.dd-review-root .dd-review-deadlines,.dd-review-root .dd-review-tasks,.dd-review-root .dd-review-reminders,.dd-review-root .dd-review-notes,.dd-review-root .dd-review-worries{padding:14px 16px;border-radius:18px;background:var(--panel,var(--paper));line-height:1.5;box-shadow:none;border:0}
.dd-review-root .dd-review-deadlines>header{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}
.dd-review-root .dd-review-deadlines>header h2{margin:0;display:flex;align-items:center;gap:6px;font-size:15px}
.dd-drawer-deadline-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.dd-drawer-deadline{display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:10px}
.dd-drawer-deadline[data-urgency="overdue"]{background:color-mix(in srgb,#E53935 10%,transparent)}
.dd-drawer-deadline[data-urgency="imminent"]{background:color-mix(in srgb,#F57C00 10%,transparent)}
.dd-drawer-deadline[data-urgency="future"]{background:var(--wash)}
.dd-drawer-deadline[data-done]{opacity:.62;background:color-mix(in srgb,var(--ink) 4%,transparent)}
.dd-drawer-deadline-check{display:grid;place-items:center;width:22px;height:22px;min-width:0;min-height:0;padding:0;border:1.6px solid currentColor;border-radius:50%;background:none;color:var(--ink-3);cursor:pointer;flex:none;font-size:12px}
.dd-drawer-deadline[data-urgency="overdue"] .dd-drawer-deadline-check{color:#E53935}
.dd-drawer-deadline[data-urgency="imminent"] .dd-drawer-deadline-check{color:#F57C00}
.dd-drawer-deadline-check[aria-pressed=true]{background:#2BA672;border-color:#2BA672;color:#fff!important}
.dd-drawer-deadline-open{all:unset;flex:1;min-width:0;display:flex;flex-direction:column;gap:1px;cursor:pointer;color:var(--ink);font-size:14px;font-weight:500}
.dd-drawer-deadline[data-done] .dd-drawer-deadline-open>span{text-decoration:line-through;color:var(--ink-3,var(--muted))}
.dd-drawer-deadline-open small{font-size:11.5px;color:var(--ink-3,var(--muted));font-weight:400}
.dd-review-root .dd-review-overview{padding:16px 18px;border-radius:18px;background:color-mix(in srgb,var(--load,transparent) 100%,var(--panel,var(--paper)))}
.dd-review-root .dd-review-overview h2{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:15px;margin:0}
.dd-cal-load-word{padding:2px 10px;border-radius:999px;background:var(--paper);box-shadow:inset 0 0 0 1px var(--rule-2);font-size:12px;font-weight:500;color:var(--ink)}
.dd-review-root .dd-review-overview .dd-cal-meter{height:8px;margin:12px 0 0}
.dd-review-root .dd-review-overview dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(84px,1fr));gap:10px;margin:12px 0 0}
.dd-review-root .dd-review-overview dd{font-size:20px;line-height:1.3;margin:2px 0 0;font-weight:600;font-variant-numeric:tabular-nums}
.dd-review-root .dd-review-overview .dd-review-focus{grid-column:1/-1}
.dd-review-root .dd-review-overview .dd-review-focus dd{font-size:15px;font-weight:500}
.dd-cal-hint{margin:10px 0 0!important;font-size:12.5px;color:var(--ink-2,var(--muted))}
.dd-review-root .dd-review-day h2{font-size:15px;line-height:1.4}
.dd-review-root .dd-review-section-heading{display:flex;justify-content:space-between;margin-bottom:4px;align-items:center;gap:8px}
.dd-review-root .dd-review-section-heading .btn{min-height:30px;padding:0 10px;font-size:12px;border-radius:8px}
.dd-review-root .dd-review-task{padding:4px 0;border-top:1px solid var(--rule,var(--rule-2))}
.dd-review-root .dd-review-task:first-of-type{border-top:0}
.dd-review-root .dd-review-task-main{display:flex;align-items:center;gap:8px}
.dd-review-root .dd-review-check{display:grid;place-items:center;width:22px;height:22px;min-height:0;padding:0;border:1.5px solid var(--ink-3,var(--muted));border-radius:50%;color:transparent;font-size:12px;line-height:1;background:none;cursor:pointer;flex:none}
.dd-review-root .dd-review-check[aria-pressed=true]{background:#2BA672;border-color:#2BA672;color:#fff}
.dd-review-root .dd-review-task-name{min-height:32px;padding:4px 2px!important;font-size:14px!important;background:none;border:0;color:var(--ink);text-align:start;cursor:pointer;flex:1;min-width:0}
.dd-review-root .dd-review-task-name:hover{background:none;text-decoration:underline;text-underline-offset:3px}
.dd-review-root .dd-review-task.carried .dd-review-task-name,.dd-review-root .dd-review-task.carried .dd-review-minutes{color:var(--ink-3,var(--muted))}
.dd-review-root .dd-review-minutes{padding:1px 8px;border-radius:999px;background:var(--wash);font-size:11.5px;font-variant-numeric:tabular-nums}
.dd-review-root .dd-review-spent{flex:none;color:var(--ink-3,var(--muted));font-size:11.5px;white-space:nowrap;font-variant-numeric:tabular-nums}
.dd-review-root .dd-review-task-options{padding-inline-start:30px}
.dd-review-root .dd-review-task-options summary{min-height:0;padding:0 0 4px;font-size:11.5px}
.dd-review-root .dd-review-task-options[open]{padding-bottom:6px}
.dd-review-root .dd-review-move label{font-size:12px}
.dd-review-root .dd-review-move input,.dd-review-root .dd-review-move button{min-height:34px;padding:4px 10px;font-size:12.5px;border-radius:8px}
.dd-review-root .dd-review-task-add{display:flex;flex-wrap:nowrap;align-items:center;gap:8px;margin-top:10px}
.dd-review-root .dd-review-task-add label{flex:1;gap:0;font-size:0}
.dd-review-root .dd-review-task-add input,.dd-review-root .dd-review-reminder-add input,.dd-review-root .dd-review-reminder-add select{min-height:36px;padding:6px 10px;font-size:13.5px;border-radius:9px}
.dd-review-root .dd-review-task-add>button{width:auto;min-height:36px;padding:0 14px;border-radius:9px;white-space:nowrap}
.dd-review-root .dd-review-empty{padding:2px 0 6px;font-size:13px;color:var(--ink-3,var(--muted))}
.dd-review-root .dd-review-reminders h2{margin-bottom:6px}
.dd-review-root .dd-review-item-actions{display:flex;flex-wrap:wrap;margin-top:6px;gap:4px}
.dd-review-root .dd-review-item-actions button{min-height:28px;padding:0 10px;font-size:11.5px;border-radius:999px}
.dd-review-root .dd-review-reminders details>summary,.dd-review-root .dd-review-notes details>summary{min-height:0;padding:6px 0 0;font-size:12.5px}
.dd-review-root .dd-review-reminder-add{display:grid;gap:8px;margin-top:8px}
.dd-review-root .dd-review-reminder-add label{display:grid;font-size:12px;gap:4px}
.dd-review-root .dd-review-reminder-add button{min-height:34px;padding:0 12px;border-radius:9px}
.dd-review-root .dd-review-notes p{margin:4px 0;font-size:13.5px}
@media (pointer:coarse){
 .dd-review-root .dd-review-check,.dd-drawer-deadline-check{width:30px;height:30px}
 .dd-review-root .dd-review-item-actions button,.dd-review-root .dd-review-section-heading .btn{min-height:38px}
 .dd-day-drawer-close{width:44px;height:44px}
 .dd-review-root .dd-cal-view-toggle button,.dd-review-root .dd-cal-filters button{min-height:40px}
}
@media (max-width:1100px){.dd-review-root .dd-review-month-grid .dd-review-date{min-height:106px;padding:8px}}
@media (max-width:700px){
 .dd-review-root .dd-review-calendar{padding:14px 10px 12px;border-radius:18px}
 .dd-review-root .dd-review-calendar-head{padding-inline:4px;flex-direction:column;align-items:stretch;gap:10px}
 .dd-review-root .dd-review-calendar-head>div{flex:none}
 .dd-cal-tools{gap:6px}
 .dd-cal-tools>.dd-review-month-controls{flex:1 1 100%}
 .dd-cal-tools>.dd-review-month-controls button:nth-child(2){flex:1}
 .dd-cal-tools>.dd-cal-seg,.dd-cal-tools>.dd-cal-modes{flex:1 1 0}
 .dd-review-root .dd-cal-tools .dd-cal-seg button,.dd-review-root .dd-cal-tools .dd-cal-modes button{flex:1;padding:0 6px;height:auto;min-height:34px}
 .dd-review-root .dd-review-calendar-head h2{font-size:22px}
 .dd-cal-summary{margin:10px 4px 12px;gap:4px 12px;font-size:12px}
 .dd-cal-summary b{font-size:14px}
 .dd-review-root .dd-review-month-grid{gap:3px}
 .dd-review-root .dd-review-weekday{font-size:10px;letter-spacing:0}
 .dd-review-root .dd-review-month-grid .dd-review-date{position:relative;min-height:68px;padding:6px 4px 5px;border-radius:10px;gap:3px}
 .dd-review-root .dd-review-date strong{font-size:14px}
 .dd-review-root .dd-review-month-grid .dd-review-date.today strong{min-width:22px;height:22px;margin:-3px 0;padding:0 3px}
 .dd-cal-alt,.dd-cal-meta,.dd-cal-word{display:none}
 .dd-review-root .dd-review-date-mood{font-size:11px}
 .dd-review-root .dd-review-date-top{flex-direction:row;align-items:center;justify-content:space-between;gap:2px}
 .dd-review-root .dd-review-month-grid .dd-review-date .dd-cal-quick-add-btn{position:absolute;inset-inline-end:2px;bottom:2px;width:18px;height:18px;min-width:0!important;min-height:0!important;padding:0!important;font-size:11px;z-index:1}
 .dd-cal-marks{min-height:12px}
 .dd-cal-meter{height:4px}
 .dd-cal-legend{gap:6px 12px;font-size:11px;padding-inline:4px}
 /* Mobile Day Drawer opens cleanly as a bottom sheet */
 .dd-day-drawer-backdrop{align-items:flex-end;justify-content:center}
 .dd-day-drawer{width:100vw;height:auto;max-height:88dvh;border-radius:24px 24px 0 0;padding:18px 16px calc(24px + env(safe-area-inset-bottom,0px));box-shadow:0 -12px 40px -10px rgba(0,0,0,.35);animation:dd-drawer-up .18s ease-out}
 @keyframes dd-drawer-up{from{opacity:.75;transform:translateY(28px)}to{opacity:1;transform:none}}
}
`;
export function DDinstallCalendarLook() {
  if (typeof document === "undefined" || document.getElementById("dd-calendar-look")) return;
  document.head.append(Object.assign(document.createElement("style"), { id: "dd-calendar-look", textContent: DDcalendarLookCSS }));
}
