## 5.97.0 — 2026-11-30
Branch: feat/calendar-plan-and-deadlines
- Calendar upgraded into one unified full-width view with a 2-state mode toggle: **Plan & Deadlines** (default, remembered) and **Daily Report**, keeping Month/Week and Persian/Gregorian switchers working seamlessly in both `en` (LTR) and `fa` (RTL).
- Replaced the 3-column calendar layout with a spacious full-width calendar and a slide-over **Day Drawer** (closes via backdrop click, close button, or `Escape`, opening as a bottom sheet on mobile).
- **Plan & Deadlines** mode:
  - Collapsible top **Radar Strip** that renders only when overdue or today/tomorrow deadlines exist, with one-click jump to date and Day Drawer focus.
  - Lightweight **Quick Filter Bar** for All / Deadlines only / Reminders only and Board sections (using real section names and tints) with one-click reset.
  - Calm Month cells showing only deadlines and reminders with urgency color coding (overdue red, today/tomorrow orange, future neutral, reminders purple, done muted + strikethrough).
  - 7 full-width Week columns cleanly split into a top pinned Deadlines & Reminders zone and a lower Daily Tasks zone.
  - Direct interactions: `+` Quick-Add on every day (creates a real Board sticky note with `due` in an optional section, a reminder, or a daily task), drag-and-drop rescheduling across Month & Week updating underlying Board/to-do/reminder/Plan sources, inline check-off syncing back to Board (`dueDone`), to-do lists (`- [x]`), reminders, and Plan, and **monthly** repeat reminders with Gregorian/Persian month-end clamping.
- **Daily Report** mode preserves load heatmap, completion meter, done/total + hours, mood emoji, section color bar, monthly summary strip, weekly review, and day notes inside the same unified full-width + Day Drawer layout.

## 5.96.0 — 2026-11-29
Branch: feat/repeat-subtasks-and-doc-copy
- Repeating tasks keep their steps in sync across days: adding, editing, or removing steps on an Every day task updates the day templates automatically, and each new day starts with all steps unchecked and visible.
- Document cards on the Board now have a quick Copy icon button to copy the document's text without opening it.

## 5.95.2 — 2026-11-27
Branch: fix/board-drag-and-touch
- Selected notes and pen strokes move together throughout a drag, including when grabbed by the drawing. One undo restores the selection’s positions.
- Lifting a finger during a pinch keeps the board anchored and lets the remaining finger pan. Safari gesture events no longer overwrite an active touch zoom.

## 5.95.1 — 2026-11-26
Branch: fix/shared-section-note-placement
- Notes created or moved into a shared section through the planner tools now stay there across days, with their appearance and connections.
- Group paste places each note in the section beneath it and keeps copied section trees together.

## 5.95.0 — 2026-11-24
Branch: feat/board-comfort
- Sticky notes now support free widths with a soft magnetic snap near square (`1×`) and wide (`1.5×`) instead of locking strictly to two widths.
- When only one end of a bent connector is dragged across its manual bend, the stranded bend resets automatically so the line routes cleanly around cards instead of kinking.
- Clicking away from an empty plain text box (`T`) no longer deletes it immediately; press `Esc` to discard an empty text box.
- Added unit test in `tests/board-canvas.test.mjs` for soft-snap free sticky widths.

## 5.94.0 — 2026-11-24
Branch: feat/board-drop-and-layers
- Dragging a note, text, or section highlights the section it will land in; hovering over a folded section shows a clear "Drop into …" pill before you release.
- Layer ordering (`[` / `]` Bring to front / Send to back) now applies uniformly to Feed notes alongside day notes and tasks instead of keeping Feed notes locked at one fixed layer.
- Inside a section's own board, the section's main-board frame wears a dashed boundary so it is clear what shows on the Main board vs. outside the frame.
- Today-only day notes show a subtle `· Today` suffix on their date footer so they are easy to tell apart from persistent Feed notes without changing sticky-note styling.

## 5.93.1 — 2026-11-24
Branch: fix/board-no-vanishing
- Moving a note or text on the Board (drag, arrow keys, Align, or mixed drawing drag) no longer drops it into invisible sections or leaves it hidden outside its section's frame.
- Short plain text objects (`T`) keep their visual width when checking whether they sit inside a section's frame or where they land, instead of using their 640px max wrap width.
- Dragging plain text, shapes, photos, documents, or to-do lists over the Engine no longer turns them into tasks and removes them.
- Dragging a Feed note outside the frame inside a section's own board keeps it in the Feed without stripping its photo, tags, deadline, or goal, and `DDnoteOnEngine` uses actual/estimated note dimensions.
- Added unit tests in `tests/life-board.test.mjs` covering hidden/out-of-room drop targets, plain-text frame bounds, rendered-size drops, and tag preservation.

## 5.93.0 — 2026-11-22
Branch: codex/mcp-workspace-tools
- MCP can find sections and search across the planner, read a specific board, and work with native shapes, text, connectors, drawings, and linked notes.
- Build complete editable diagrams in a shared section in one revision-checked write without replacing existing objects.
- MCP can manage steps, task order, measure, repeat, Park, feelings, focus time, journals, weekly focus, day templates, and synced planner preferences.
- Expanded read and write catalogs retain OAuth scopes, the existing separate keys, revision checks, typed validation and the same planner data. No visual or storage-schema changes.

## 5.92.0 — 2026-11-20
Branch: claude/project-thread-h96514
- Near the 1.5 MB sync limit (80% and up), today's Engine says so in one calm line, once a day: "Your planner is 84% full", with "See what takes room" and "Not today".
- Settings › Your data shows what takes the room under Space used (Feed, Days, Drawings, Everything else, biggest first), and near the limit says what makes room.
- The "Sync paused · over 1.5 MB" message now points to what takes room and to archiving old months.

## 5.91.0 — 2026-11-20
Branch: claude/project-thread-h96514
- Archive old months: with sync on, Settings › Your data can move a month you're done with (before last month) to your server, so the planner stays far from the 1.5 MB sync limit. It asks first and offers Undo.
- Archived days keep their light record (habits, mood, energy), so habit streaks and history stay whole.
- The Calendar says when a month or a day is in your archive, with "Bring back"; Settings lists archived months too. Bringing a month back joins it with anything added since, and never goes past the sync limit.
- Months follow the Calendar's choice (Gregorian or Persian). Each archive is its own server row (`planner_archive`, made by the server itself), so one never writes over another.
- MCP: get_day reads an archived day from the archive, and list_days names archived months.

## 5.90.0 — 2026-11-20
Branch: claude/project-thread-h96514
- Copies on your server (wave 3): with sync on, the server now keeps your planner as it was at the end of each of the last 30 days you changed it, beside the last 20 saves it already kept. The first change of a new day makes the copy; a copy that fails never stops a save.
- Settings › Your data › "Copies on your server" lists them ("Yesterday, 15:30 · 412 KB"), with Download (a backup file, the same shape as "Download a backup") and Restore.
- Restore asks first, then works like importing a backup: your setup and the days in that copy come back, days added since stay, and a recovery copy of how things are now is saved in this browser before anything changes. The restored planner syncs to your other devices.
- The server makes its new table by itself, so an existing server needs no manual database step (schema.sql has it too, for new servers).

## 5.89.0 — 2026-11-20
Branch: claude/project-thread-h96514
- A calm weekly look at Pauses and feelings (wave 3): the week's look back in the Calendar now shows the days you paused with Pause the day ("Tuesday · Doctor visit · Paused 2×"), and the feelings and events you noted that week, in your own words, by how many days they came up ("Phone again · 2 days").
- An outside event shows its own name once you give it one in Feelings; until then only its day shows. Each pause is counted, older pauses count once.
- It only counts, never scores: no "open" numbers and nothing red, and it stays hidden in a quiet week. A pause on the Board shows there at once.

## 5.88.1 — 2026-11-20
Branch: claude/project-thread-h96514
- Drawing is measured in room, not in a count of lines (wave 3): the old wall of 600 lines per board, and 600 for the whole Feed, is gone. A board or the Feed now keeps up to 3000 new lines, and a new line stops only when the planner gets close to the 1.5 MB sync limit (1.4 MB), so there is always room left for words.
- When a drawing can't be added, the board says why in a calm line ("Your planner is close to the 1.5 MB sync limit…", or "This board holds as many drawings as it can show smoothly…"), and a longer message stays long enough to read.
- Deleting, erasing, moving and restyling drawings always go through, even on a full planner, so you can always make room. The eraser can split a line at any count.
- Boards with many drawings are quicker: each line is read once instead of on every change, so adding a line to a board with 3000 drawings takes about half the time it did.

## 5.88.0 — 2026-11-20
Branch: claude/project-thread-h96514
- Focus counts real time on a task (wave 3): Focus started from a task (the Engine's ⋯ › Focus, on the Board too now, or Search) writes the time that really passed while the timer ran on that task. A pause, a reset, switching to another task or the end of the timer settles it; a long break is not counted.
- The time shows as history, never as a target: "45m focused" on the Engine row and in the Calendar's day (with the day's total), and a "Focused" list in the week's look back ("Cover · 3h"), adding up a task across the days it was carried on.
- A timer that ran out while the app was closed still gives its task the time, once, even with two tabs open. The timer says which task it is for, with × to let it go.
- A carried-on or copied task starts with no focused time; the time stays with the day it was spent on.
- The timer's buzz on a phone waits until the page has been touched, so the browser no longer blocks it with a warning.

## 5.87.0 — 2026-11-20
Branch: claude/project-thread-h96514
- The phone opens on Today (wave 3): the first time the app is opened on a new day (or comes back to the screen on a new day), a phone on the Board shows the Engine's Today right away, with quick add. One tap on Close and the Board is there. Once a day per device; a desktop opens as before.
- Settings › Basics › "On a phone, open on Today" turns it off.
- On a phone, the Engine shows Today right under quick add; yesterday's leftovers, Capture and the day's nudges wait under Today instead of pushing it off the screen.
- The board's "Tap to use the board" no longer shows on top of the Engine.

## 5.86.3 — 2026-11-20
Branch: claude/project-thread-h96514
- A new day can start after midnight (L5): Settings › Basics › "A new day starts at" (Midnight, or 1:00 to 6:00 am). Until that hour it is still the day before everywhere: the Board, the Engine, quick add, the Calendar, Search, notes and to-do dates. The hour syncs with your preferences.
- An app left open moves on to the new day by itself when the day changes (it used to stay on yesterday until a reload), and only if you were on today.
- The week starts with the Calendar's choice, not the app's language (L6): Saturday with the Persian calendar, Monday with the Gregorian one, in the month, the week view, the weekly look back, budgets and habit stats.
- A week's focus saved before the week start changed is still found in the same seven days, and saving it again keeps one copy.

## 5.86.2 — 2026-11-20
Branch: claude/project-thread-h96514
- Bringing yesterday's open tasks into today carries them on instead of copying them fresh (L3): done steps stay done, and the task remembers the day it came from.
- The day a task came from lets it go: it shows "→ Fri 21 Nov" (or "→ Park") in the Calendar, the week and the Earlier Engine, and that day's Progress, fullness and week numbers no longer count it as left undone.
- A task is matched by its own id now, so a carried task you rename is not offered again, and bringing the same task twice, or on two devices, adds it once.
- The Earlier Engine brings an open task on the same way; a done task still comes back as a fresh copy to do again.
- On the Board one undo takes the whole bring back, the marks on the earlier days too, and redo brings it again. A task carried to today that you take off today is offered again, as before.
- The morning routine runs once a day on every device, not once per device (L4): the day it ran is kept with the routine and syncs. With sync on it waits for the first sync of the visit (up to 20 seconds), so it sees what your other devices already did.

## 5.86.1 — 2026-11-20
Branch: claude/project-thread-h96514
- A very full day offers to move the right task (L2): the least important first (a normal task, then P3, then P2; P1 moves last, it used to go first), then one not started yet, then the longest, since it frees the most room. A task set for a time stays where it is.
- Pause the day writes one "Outside event" a day (L8): pausing again the same day opens that line again, and the copies older versions left fold into one, so the Calendar's "Feelings & events" counts it once. Each day remembers how many times it was paused.

## 5.86.0 — 2026-11-20
Branch: claude/project-thread-h96514
- Time is optional (L1): a new task has no time unless you give it one. Settings › New tasks take offers "No time" first and starts there; a planner that still had the old untouched 60 minutes moves to "No time" once, and a length you pick (an hour too) stays.
- The Engine's − goes down to "No time" and + starts again from 15 minutes. The Board card, Park and search's "Change duration" take 0 for no time.
- A task with no time says nothing about time: no "0m" on its row, card, Capture's Now and Next, the Calendar's day list or search, and Focus starts with your usual focus length.
- Capture, a worry made into a task and a new reminder no longer add a hidden 30 minutes. A task from a reminder keeps the reminder's own length when it has one.
- A "5m" task stays 5 minutes after a reload (it used to become 15), and "no time" stays no time.
- MCP: minutes is optional for add_block and add_later (left out means no time) and 0 clears a task's time in update_block.

## 5.85.4 — 2026-11-20
Branch: claude/project-thread-h96514
- A long step on the Board shows every word (B5): its card is measured at the width the words really get, a step taller than the steps inside it keeps its own room, and a text longer than six lines ends with "…" instead of a cut line.
- Deleting a task in the Engine says "Task deleted" with Undo, on a phone too (B9). Undo brings the task back with its steps and lines; a parked task comes back to its place in Park.
- The message with Undo sits above the full-screen Board and the Engine, so it can always be tapped.
- Over the 1.5 MB sync limit, sync says why in plain words (B10): "Sync paused · over 1.5 MB" beside the logo, and the full reason on hover: new changes are saved on this device only, nothing is lost, download a backup in Settings › Your data. It no longer says "Your backup is invalid".

## 5.85.3 — 2026-11-20
Branch: claude/project-thread-h96514
- New tasks no longer get a hidden category (B2): made in the Engine, on the Board, in Capture, from a worry or a reminder, they wear the plain grey until they have a section. Old tasks keep theirs.
- A #word in quick add is always a tag now, even when it matches an old category name like #sport or #work.
- Search finds what you can see: plain words no longer find a task by its hidden category or lane ("work" used to find every task in the Work lane), and the result line no longer names them. #category and @lane still filter.
- Capture no longer asks "Goes to" Work or Life (B3): lanes left the app in 5.78, so a captured task goes where the Engine puts a new one.
- The Calendar's bar is the day's Progress (B4): the same number as its percent, by priority, so a short important task done no longer shows an almost empty bar.
- Claude (MCP) can add a task or a parked task without a category; type_id is optional.

## 5.85.2 — 2026-11-20
Branch: claude/project-thread-h96514
- Phone: the Board's top bar fits again, so ⋯ (Search, Engine, Feed, Sections) is always in sight; before, it was cut off at the edge when the Board was not full screen. On a very narrow phone the other tools slide under it.
- Phone: "Open · E" on the Engine's title has a finger-sized touch area.
- Phone: the Engine scrolls as one sheet, so Today shows under the tools and the line at the end no longer sits on the Today heading.
- Capture steps aside while the Engine is open (the Engine has its own Add), and every page ends with room under it, so Capture never covers the last things on a page.

## 5.85.1 — 2026-11-16
Branch: claude/project-thread-jqif1z
- Lines stay whole when you move many things at once: a line's bend moves with its two ends (drag, arrow keys, moving the Engine or the Feed).
- Select all (Ctrl+A) picks notes, sections, shapes and comments, but not today's Engine tasks, so a group drag never pulls tasks off their lanes.
- Moving the Engine by its title carries the notes and the sections that sit on it.
- Making a section a little bigger no longer throws out what lives outside its frame on its own board; only what was inside and ends up outside drops out.
- Opening a section after a search opens that section; before, an old search result could send you back to the Main board until a refresh.
- The selection bar shows the whole count ("5 objects"), stays clear of the Align panel, and panel titles sit on the panel's own glass.
- Habits on the Board: a wider panel, a big minutes number, and −15 / +15 buttons.
- A note's resize hint is shorter.

## 5.85.0 — 2026-11-15
Branch: claude/project-thread-jqif1z
- Board: a round dot beside the timer changes the accent color: 8 iOS colors, or your own from a color strip or a color code. It is the app's one accent, so Settings, the tabs and every view change with it.
- The timer's digits are in the accent color, on the Board and in the timer panel.
- To-do list is in the Board's dock now, one press away; it left the dock's ⋯ menu.
- Coming from the Calendar (or any page), the Board opens as a page; it goes full screen only when you press Full screen. "Open board in full screen" now counts only when the app opens on the Board.
- The comment tool's pointer is a round bubble with a plus, in the accent color.
- "Main board" in the path bar has even room around its words; the habits pencil no longer sits on a Persian habit name.

## 5.84.1 — 2026-11-15
Branch: claude/project-thread-jqif1z
- Like an app: labels, buttons, titles and menus can no longer be selected by mistake, and a long press on a phone no longer shows the copy bubble on them. Your own words stay selectable: fields, notes and documents while you write, a document you read, comments, the day note and code.

## 5.84.0 — 2026-11-15
Branch: claude/project-thread-jqif1z
- Calendar: every reminder is named on its day. In the month each one has its own line (a ring and its name, on up to two lines); the week and the list beside the month show them too.
- A tap on a reminder opens it: the day panel shows its title, day, repeat and note, and you can change any of them there. Its day is picked for you.
- To-do tasks with a time are shown as reminders too (a bell and the time, e.g. "14:30 Call Sara"); a tap opens their note on the Board. A note's deadline opens on the Board as well.
- A day that has reminders shows them first, right under its name, as rows like Apple's Reminders: a ring to mark it done for that day, and a tap to open it.
- On a phone, each day of the month shows a small dot per reminder.

## 5.83.0 — 2026-11-15
Branch: claude/project-thread-jqif1z
- Icons redrawn in the style of SF Symbols: clearer pictures with a soft tinted body or a solid part (pointer, task, note, section, sticker, comment, pen, tag, photo, document and more), a little larger in the Board's dock.
- Resting the pointer on a tool in the Board's dock (or the selection bar, zoom and top bar) shows a small glass label with its name and key, e.g. "Sticky note · S". Before, the dock showed nothing.
- The back button in a section's path is now a tinted chevron, like iOS, instead of an orange square with an arrow.
- The header's Board and Calendar icons are clearer (a note joined to a circle, a calendar page with today's dot), and its back button is a plain arrow.

## 5.82.0 — 2026-11-15
Branch: claude/project-thread-jqif1z
- The Board's day moved to the top centre as plain words, without a box, and now shows the Persian date too (e.g. "24 Aban 1405 · 0% completed").
- Fixed: at the top of Settings, the section bar no longer paints over the app's top bar (it is solid again, and the top bar always sits above it).

## 5.81.0 — 2026-11-15
Branch: claude/project-thread-jqif1z
- New look, as if Apple made Debug Day for iOS 27. Nothing works differently; every view simply looks calmer and clearer.
- Colors: iOS system grays and labels in light and dark, with one blue accent (the classic iOS blue).
- Type: the system face (SF on Apple devices) first, then Geist and Vazirmatn.
- Liquid Glass on everything that floats: the view tabs, the Board's top bar and tool dock, the selection bar, menus, popovers and comments.
- Buttons are capsules; choices like Month/Week, Normal/P1/P2/P3, Task/Idea/Worry and Tick/Score/Waiting are segmented capsules.
- Settings: on/off choices are iOS switches; fields and menus are filled, without outlines.
- Search opens like Spotlight; the Engine is a rounded sheet with round checks; the Calendar's month and week are borderless tiles with today in blue.
- Capture and documents are clean sheets with a blue main button.
- Phone: the tabs float as a glass bar above the bottom edge, and content fades out under it.
- With "reduce transparency" on, the glass turns solid.
- Fixed: typing right after Bold (or another text style) in a note no longer replaces the words when the screen is slow; the key you press first wins.

## 5.80.0 — 2026-11-15
Branch: claude/project-thread-jqif1z
- Lines on the Board leave a little air before the card they meet: an arrowhead stops just short of the edge instead of touching it (drawn lines without an arrow keep a hair of space; the mind map's own branches still grow out of their cards).
- A picked note's bar is short and clear: a round color dot, align, tags, text style and ⋯. It no longer repeats the note's name and icon, and "→ Plan" moved to ⋯ (Convert note to task).
- The color dot opens the app's own colors (and the eyedropper). Shapes, sections and habits pick from the app's colors too; the system color picker is gone everywhere.
- Clearer tag and text style icons.
- Section names on the Board, the Feed and the Engine are back in the app's own face (not the serif).
- Installing Debug Day from the browser shows its own icon: a web app manifest with app icons, an iPhone home screen icon and a small favicon.

## 5.79.0 — 2026-11-14
Branch: claude/project-thread-n79ngv
- MCP can use the newer tools: make a note a document, a to-do list or plain text, give notes and Feed notes a deadline, edit or delete a note, comment on the board (reply, resolve, delete), add and edit reminders for any day, and add, rename, remove and tick habits. A task no longer needs a lane.

## 5.78.0 — 2026-11-14
Branch: claude/project-thread-n79ngv
- Lanes are gone: no Mind map / Lanes switch on the Board (it is always the mind map; a day saved in Lanes opens as the mind map), no Lanes list in Settings, no Lane field in a card's details or the Engine's ⋯, and no lane rows in Ctrl+Space. Each task keeps its lane in the data, so nothing is lost.

## 5.77.5 — 2026-11-14
Branch: claude/project-thread-n79ngv
- Habit settings have room: editing habits widens the panel, with a title and one clear card per habit (a round colour, a full-width name, then Goal minutes and Remove).

## 5.77.4 — 2026-11-14
Branch: claude/project-thread-n79ngv
- An empty comment is easy to take away: its Delete button shows from the start, Backspace or Delete in its empty box removes it, and clicks on an open comment reach it even while the comment tool is on.

## 5.77.3 — 2026-11-14
Branch: claude/project-thread-n79ngv
- A new text object on the Board starts empty: just the caret, one line tall. The "Type anything…" hint no longer stacks letter by letter in a thin box (notes keep their hint).

## 5.77.2 — 2026-11-14
Branch: claude/project-thread-n79ngv
- Going to the Board from the Calendar, from search (Ctrl+Space) or from a Sections or Engine row no longer turns on full screen on a computer. The Board opens as it is; full screen comes only when you press Full screen (on a phone the Board still starts full screen).

## 5.77.1 — 2026-11-14
Branch: claude/project-thread-n79ngv
- Settings: the Park button no longer floats up over the Board and Calendar tabs and the full-screen button. Settings has no Park tray now; Park is still in the Engine.

## 5.77.0 — 2026-11-14
Branch: claude/project-thread-n79ngv
- Titles have their own face: headings in notes and documents, document names, section names on the Board, the Feed and Engine titles, and the Calendar's titles use a soft serif (Fraunces, with Markazi Text for Persian). Body words keep the one face.
- Section names always say whether they are shown (`data-label-hidden`), not only after they were hidden once.

## 5.76.0 — 2026-11-14
Branch: claude/project-thread-n79ngv
- A note that gets long while you write (about a page, or 15 lines) asks once, in one calm line above the tools: "This note is getting long. Make it a document?" Make a document turns it into one and opens it with every word kept; Keep as note goes on writing. It never asks again for that note.

## 5.75.0 — 2026-11-14
Branch: claude/project-thread-n79ngv
- Calendar: the Reminders list shows everything coming, on any date, not only this month: each reminder's next day and every deadline (Feed notes and to-do tasks), soonest first, with "days left". "This month" is one tap away and is remembered.
- Adding a reminder takes any day (a date field, set to the chosen day), so a reminder months ahead needs no paging through the Calendar.
- Deadlines offer "In 3 months" and "In a year" beside the nearer choices; the date field still takes any day.

## 5.74.0 — 2026-11-14
Branch: claude/project-thread-n79ngv
- Documents: Write now looks like Read. The words are written without the marks (the same editor as notes), so headings, lists, to-dos and bold look the same in both.
- Persian in documents and notes: every line takes its own direction from its words, in Write and in Read, so a Persian line starts from the right beside an English one. A to-do or list mark no longer turns a Persian line left to right. The document's name follows its own language too.

## 5.73.0 — 2026-11-14
Branch: claude/project-thread-n79ngv
- Notes, text and shapes are written without the marks: while you write, **, ##, - [ ] and the rest stay hidden and the words already look bold, headed, ticked or listed. The saved text keeps its marks, so search, sync and every other view are unchanged.
- Typing a mark still formats ("# " makes a heading, "**word**" turns bold, "- [ ] " a to-do); Backspace at the start of a heading or list item takes the style off; a to-do's box ticks while writing; Undo and Redo work inside the note.
- Typing T, N or / inside a note no longer reaches the app's own shortcuts.

## 5.72.0 — 2026-11-14
Branch: claude/project-thread-n79ngv
- Goals rail: a goal with a date (its own, or the note's deadline) counts down to the end of that day, to the second ("◆ 12d 02:10:16 left"), in place of − n +. The count stays in ✎ as "Done". A goal without a date keeps − n +.
- A goal's name in the rail shows its first line only, at most two lines, so a long note does not stretch the rail.

## 5.71.0 — 2026-11-14
Branch: claude/project-thread-n79ngv
- Back left the top bar (beside the date in full screen) and moved to the path under it: inside a section its ← now returns to exactly where you were (Alt+←), or goes one level up when there is nowhere to return to. Esc still goes one level up.
- On the Main board in full screen the path is always there ("← Main board"), so nothing jumps; ← waits until there is a place to go back to. A phone keeps Back beside its tabs.

## 5.70.0 — 2026-11-14
Branch: claude/project-thread-n79ngv
- Ctrl+Space starts with two plain rows: "Go to this section's Engine" (it names the section you are in) and "Go to the Main board's Engine". Each glides the Board to that Engine, from anywhere in the app.

## 5.69.0 — 2026-11-14
Branch: claude/project-thread-n79ngv
- Board top bar: light / dark sits right after the timer, and the timer is a little wider.
- Search, Engine, Feed and Sections left the top bar for its ⋯ (with their keys: Ctrl/Cmd+F, Tab), so the bar keeps only the daily tools.
- The key hints at the bottom left of the board ("Space: pan · C: connect…") are gone; messages still show there when there is one.
- C no longer turns on the connector while something is picked (X and L still do).
- Comment tool: a click away from a new, empty comment puts it down and gives the keys back to the board, so V goes back to the cursor; Esc on an empty comment does the same.

## 5.68.1 — 2026-11-14
Branch: claude/project-thread-n79ngv
- Settings match the app now: Basics, Look and feel, Board, Your data, Advanced. Lanes and day templates sit under Board, and the Data buttons under Your data.
- Gone from Settings, because they no longer do anything: Types and Rhythm (section tags replaced categories), the Show switches for Board view, Day note, Find and quick add, Habits and Totals, and Export file (the same file as Download a backup). The data stays.
- A day template counts its tasks, not "blocks".

## 5.68.0 — 2026-11-14
Branch: claude/project-thread-n79ngv
- Lanes is now the mind map itself, always tidy and compact: the same tree (day, lanes, tasks, steps), the same lines and notes, only every task and step sits in its place, close together. Dragging a task onto another lane changes its lane; dragged anywhere else it goes back to its place. The mind map keeps its own arrangement.

## 5.67.0 — 2026-11-14
Branch: claude/project-thread-n79ngv
- The Engine page is gone from the tabs: the app has Board and Calendar, and opens on the Board. The Engine opens over the Board (E, Ctrl+Space, or the Engine card's Open), and anything that used to open the Engine page (Search, Calendar, reminders) now opens it there, with the task in view.
- Habit settings sit on the Board, in Today's habits: a small pencil opens name, colour, goal and remove, with a field for a new habit. Choosing Habits in Ctrl+Space or the app map opens Today's habits.
- The day tools that lived only on the Engine page wait in the Board's top ⋯: Day template (use one, or save this day as a template) and Worry parking.

## 5.66.1 — 2026-11-14
Branch: claude/project-thread-n79ngv
- A note you open and close without writing anything stays on the Board, empty, where it was (it used to vanish). An empty free text box still goes away.

## 5.66.0 — 2026-11-14
Branch: claude/project-thread-n79ngv
- Lines meet every note and card in the middle of a side, never near its top or bottom.
- A double-click on a line writes on it, in its middle (Enter or a click away keeps the words, Escape leaves them as they were). A double-click on the words opens them again.
- A note made on the Engine from inside a section remembers that section, and says so under the note ("From Studio"); a click goes into that section.
- Send to (right-click) has only This App and Capture, with keys: Alt+T sends what is picked to This App, Alt+C to Capture. Out of its section stays.

## 5.65.0 — 2026-11-14
Branch: claude/project-thread-n79ngv
- To-do lists on the Board, after Milanote: a card of tasks with tick boxes. New from the tools menu (⋯ in the dock): To-do list; right-click a note › More › Convert to to-do list (every line becomes a task) and back with Convert to note.
- Type in the list where it is: Enter makes the next task, Tab and Shift+Tab move a task in and out, Backspace at the start joins or removes a task, arrows move between tasks, Ctrl+Enter ticks.
- A picked list shows its tools under the card: Title (an optional title) and Due date for the task you are in, with how many are done.
- Due date: a day (Today, Tomorrow, Next week or any date) and an optional time for a reminder; it shows softly under the task ("15 Nov · 14:30 · tomorrow"), never in red. Remove due date takes it off.
- Reminders: when a task's time comes and the app is open, a browser notification (when allowed) or a soft line on screen, once.
- A done task has a small bin next to it. Drag a task by its grip to move it (with the tasks under it).
- Tasks with a due date show on their day in the Calendar, next to deadlines.
- A to-do list is still a note underneath (plain - [ ] marks), so sync, search, tags, wires and every view keep working with it.

## 5.64.0 — 2026-11-14
Branch: claude/project-thread-n79ngv
- Board comments work like Milanote's: a comment that is not on a card is a comment card on the board, showing its messages with a Reply button.
- Nothing is saved until Send. A new comment closed with words in it stays on the board as "not sent yet" (Finish brings the words back), and the browser asks before leaving with unsent words.
- Reactions: the smiley under a message picks one of eight; a click on a reaction takes it off.
- Drag a comment card over a note or task: it shrinks to a small marker, and dropped there it sticks to that card and moves with it. Drag the marker to empty board and it is a card again.
- Drag Comment out of the dock onto the board (a click still turns the comment tool on, M still works).
- A picked comment card goes with Delete; a click on the board puts it down. An edited message can't be left empty.

## 5.63.0 — 2026-11-14
Branch: claude/project-thread-d0zfxj
- Documents on the Board, after Milanote: a card for long writing with a name. It shows as a card with the start of its words, or as a small icon (right-click: Show as icon / Show as card).
- A double-click (or Enter) opens a document full size, with Write and Read views and the same text formatting as notes: headings, small text, quote, code block, bold, italic, strikethrough, highlight, code, links, lists and to-dos, with their shortcuts.
- Save as… PDF, Word (.doc), Markdown (.md) or Text (.txt).
- Right-click a note: Convert to document (its first line becomes the name), and back with Convert to note; the words stay.
- New document from the tools menu (⋯ in the dock): Document.
- A document is still a note underneath, so search, tags, sync, wires and every view keep working with it.
- Text styles and lists keep the caret with its words, and a heading can start on an empty line.

## 5.62.0 — 2026-11-14
Branch: claude/project-thread-d0zfxj
- Note tags work like Milanote's labels: the Tags menu has one field that finds a tag or makes a new one, and a list of every tag with a tick (on this note or not), its colour and how often it is used.
- Arrow keys move in the list, Enter ticks the first match (or makes the tag you typed), a click on a ticked tag takes it off, Escape closes.
- Each tag's ⋯ renames it everywhere (every day, Later and the Feed), changes its colour, or deletes it everywhere after asking. A double-click on a tag in the list renames it.
- The count next to a tag finds every note and task with it (Board search).
- A picked note's tags show a ×, and Delete on a focused tag takes it off.
- The Tags menu opens beside the note when there is no room under it.

## 5.61.0 — 2026-11-14
Branch: claude/project-thread-d0zfxj
- Board text (T) hugs its words: the box is as wide and as tall as what you wrote, with no empty space. It grows as you type, and a width set from its side (or Same width) stays as set and wraps there. A double-click on a side handle makes it hug its words again.
- Text formatting after Milanote for notes, text and shapes: a Text style menu (Aa) with Large heading, Heading, Normal, Small, Quote and Code block; while typing, Bold, Italic, Strikethrough, Highlight, Link, Bulleted list, Numbered list and To-do sit in the bar.
- Shortcuts: Ctrl+B / I / E, Ctrl+K for a link, Ctrl+Shift+1 / 2 / 3 / 0 for text styles, Ctrl+Shift+7 / 8 / 9 for lists, Ctrl+Shift+' quote, Ctrl+Shift+> code block, Ctrl+Shift+H highlight, Ctrl+Shift+X strike.
- Lists keep going on Enter, an empty item steps out, and Tab / Shift+Tab move items in and out. Numbers count themselves.
- Links: Ctrl+K or the link button asks for the address; pasting a web address over chosen words links them; bare addresses become links. A click opens a link in a new tab, never at the end of a drag.
- The words stay plain text with small marks (# heading, - list, **bold**, [words](link)), so search, sync and every other view still read them.

## 5.60.0 — 2026-11-14
Branch: claude/project-thread-d0zfxj
- Board: an eyedropper on I. Click any note, shape, section, task, line or pen stroke to take its color. A small loupe shows the color under the pointer first.
- What is picked takes the color: notes and shapes their fill, text objects their words, lines their color. With nothing picked, the next notes and shapes use it.
- A shape's Fill and Stroke menus have a dropper button too. Where the browser has a screen eyedropper (Chrome, Edge) it can take a color from anywhere, photos included.
- Esc puts the eyedropper (or the shape tool) down without leaving full screen. The eyedropper is also in the Tools dock menu (⋯).

## 5.59.0 — 2026-11-14
Branch: claude/project-thread-d0zfxj
- Board: shapes, like FigJam. A new Shape tool in the dock (R draws the last shape, O a circle). A click drops a shape, a drag draws it at that size.
- With the Shape tool, ten common shapes sit above the dock, and "More shapes" opens the whole library (34 shapes: flowchart shapes, arrows, star, speech bubble, cloud, heart…) with search.
- A picked shape has three buttons in the selection bar: change its shape (library with search), its fill (Fill, Transparent, No fill + colors) and its stroke (Solid, Dashed, None + colors). Any color is one tap away.
- Words sit in the middle of a shape. A shape grows taller while its words need the room, and goes back to its own size when they don't. It resizes freely from any side (Shift keeps the proportions) and its words keep their size.
- A shape is a note with a shape, so it syncs, connects, moves into the Feed and shows in every view like any note. A new shape takes the last fill and stroke you used. The SVG export draws shapes too.

## 5.58.0 — 2026-11-14
Branch: claude/project-thread-d0zfxj
- Calendar: a Reminders list on the left lists every day of the month that has a reminder, with each reminder's name (repeating ones marked ↻, done ones crossed out). A click picks that day.
- Days with a reminder stand out in the month: a violet bell chip with the reminder's name (+N when there are more). On a phone the chip shows the bell only.
- The day beside the month is more compact and cleaner: smaller headings, round tick circles, time as a small pill, a one-line "add a task" row, reminders marked with a violet line, and small action buttons.
- On wide screens the Calendar uses more of the width, so the month stays large with the list and the day beside it.

## 5.57.0 — 2026-11-14
Branch: claude/project-thread-d0zfxj
- Calendar redesigned: the month is the big part of the page, with the chosen day beside it (below it on a phone).
- Each day shows how full it was (Light, Steady, Full, Packed, as a soft color) and how much of it got done (a bar, done/total tasks and planned time). "Full" is measured against your own usual day, not fixed hours. A day with everything done gets a green bar and a check.
- The month shows a short line on top: tasks done, days all done, full days, the fullest day.
- Each day also shows the other calendar's date (Persian or Gregorian), reminders on coming days, deadlines and mood.
- The month header is cleaner: arrows and Today, Month/Week, and Persian/Gregorian as two small toggles.
- The day beside the month: one heading, "How the day looks" with the same color and a done bar, and a gentle note when a coming day is fuller than usual.
- Stats removed, as asked: no Stats section, no Stats page in Ctrl+Space or in Settings › Show. An old saved Stats view opens the Calendar. Nothing in your data changed.

## 5.56.1 — 2026-11-13
Branch: claude/project-thread-d0zfxj
- Checks run faster: the browser tests now run in four parts side by side on GitHub, and the unit tests on their own (tests/browser/shard.mjs). Nothing in the app changed.

## 5.56.0 — 2026-11-13
Branch: claude/project-thread-d0zfxj
- Daily routine: a "Routine" button in the Engine sets what each new day does by itself. Nothing is on until you choose it.
- Each morning, tasks still open from the last day can be brought into Today by themselves, parked, or left for you to choose (the default, the Engine's carry line). It runs once a day and never brings a task twice.
- A task can repeat every day: its ⋯ has Repeat, "Just today" or "Every day". It is kept in the day templates, so each new day starts with it. The Routine panel lists what repeats, with Stop.
- The routine choice syncs with the rest of your preferences.

## 5.55.0 — 2026-11-13
Branch: claude/project-thread-d0zfxj
- Capture is its own section: quick ideas land there (the old Inbox, now called Capture; a name you gave it stays).
- In Tab, Capture sits on its own row above the Main board, drawn apart: an amber dashed box with a tray icon and how many ideas wait there. C goes into it, even before the first idea (it is made on the spot).
- From a note in Capture, "→ Today" makes it a task of the day and "→ Park" parks it; the note stays and shows where it went. Tasks from Capture get no section tag.
- The Engine shows "N ideas waiting in Capture" with "Sort them", which opens Capture on the board. Ideas sent to Today or Park no longer count.
- Pause the day is on the board's top bar, next to the timer. When the day is paused or closed it says so, and a click opens the next-step choices over the board. It is still in the Engine page's "…" too.

## 5.54.0 — 2026-11-13
Branch: claude/project-thread-d0zfxj
- Section tags replace categories. A task with a section tag wears that section's colour on the Board, in Lanes and in the Calendar week, and its card no longer repeats a category name.
- No more category pickers on tasks: removed from the Board card panel, the properties panel, the Engine's ⋯ details, the parked task editor and the search actions. The task editor shows the section tag field instead.
- Search finds tasks by their section's path, and shows it in the result line.
- Nothing is deleted: each task keeps its saved category, old tasks without a section keep their old colour, and categories stay in Settings.

## 5.53.0 — 2026-11-13
Branch: claude/project-thread-d0zfxj
- Section tag in the task panel: the first field of a task's card details on the Board. "+ Section tag" opens a quick search over every section's path; Enter picks, × takes it off. No dragging needed.
- A click on a section tag goes into that section's board: on the Board card, in the Engine over the board (E) and on the Engine page.
- Notes on the Engine stay the Engine's: they show on every section's board, and a note made on the Engine inside a section is a note of the day, not of that section.

## 5.52.0 — 2026-11-13
Branch: claude/project-thread-d0zfxj
- Tab flowchart: every section can have a shortcut key. Tab, then the letter, goes straight into that section's board; Shift with the letter also brings its Engine over the board.
- "This App" has T until another section takes it.
- Give a key with Alt+letter on a section, or "Shortcut key…" in its right-click menu (press a letter, Delete clears, Esc cancels). Keys live on the section, so they sync like its name.
- A new row at the top of the flowchart: "Back to" (the boards you were on last, keys 1 to 4) and "Keys" (every section with a key). On a phone the same chips are tappable.
- Each section box shows its key on a small badge.
- Tab and a letter typed fast now reach the flowchart, never the board's own tools.

## 5.51.0 — 2026-11-13
Branch: claude/project-thread-d0zfxj
- Order between tasks and steps: a task or a step can come "after" another, even a step in another task. Set it with "After…" in a task's ⋯ details or the ⤷ button on a step.
- Today shows the day in waves when there is an order: Now (what can go side by side), Next, After that. A waiting task has a dashed check and an "After …" chip; it is never locked.
- "Up next" and each task's "Next:" step skip what is still waiting.
- Board: orders are drawn as dashed orange arrows. A line drawn from one task to another sets the order; deleting, reversing or moving the line changes the order.
- Board: tree lines are thinner, and picking a card fades the lines that are not its own, so a busy day stays readable.
- Orders to a task that leaves the day (deleted, moved, parked) are cleaned away.
- MCP: update_block takes after_block_ids so Claude can set the order too.

## 5.50.0 — 2026-11-13
Branch: claude/project-thread-d0zfxj
- The Engine (E) is now the one place to plan the day: the separate Plan page is gone and its tab opens the Engine page.
- Life and Work columns are replaced by two calm columns: Today (with the day's name) and Park, the shelf for tasks that are not for today.
- Park is the old Later tray, renamed; one tap (→ / ←) moves a task between Today and Park, and all views see the same task.
- Tasks are ordered by priority on their own: P1 first, waiting tasks after open ones, done tasks last; the first open task is marked "Up next".
- Steps show inside the Engine: a count with the next step on each task, and an open tree to tick, rename, nest or remove steps.
- All / Left / Done filter and a find box for tasks and steps (remembered on this device).
- Each task shows its section as a coloured tag; ⋯ opens kind, energy, time, section, lane, type, time of day, priority, tags, photos, note and actions.
- The Engine page and the board overlay are the same component, so they always match; yesterday's carry line and the "very full" nudge sit on top.
- Phone: steps and task details use the full card width.

## 5.49.1 — 2026-11-11
Branch: fix/pen-direction-and-selection
- Lock Shift drawing to the initial direction and project movement onto that line.
- Keep drawing-only selection and pen properties separate from previously selected notes.
- Preserve every existing drawing when erasing would exceed drawing capacity.
- Restore Shift-click deselection through the drawing bounding box.
- Apply mixed selection colors and movement in a single undoable operation.
- Keep focus in a properties field when delayed panel focus runs after editing starts.

## 5.49.0 — 2026-11-10
Branch: feat/pen-upgrade
- Multi-select and group delete for Pen drawings: marquee box selection, Shift+click, Ctrl/Cmd+A and a "Select all" action in the pen bar select drawings together so they can be moved, restyled or deleted at once.
- Strong interactive Bounding Box for selected drawings: solid frame, dashed sub-boxes for multi-selection, drag-anywhere-inside to move, and 8 resize handles (corners and edges, with Shift for proportional scale and Alt for centered scale).
- Point / partial eraser: rubbing the eraser across a stroke removes only the touched segment (splitting a line in two when erased through the middle) instead of deleting the entire stroke.
- Hold Shift while drawing (or toggle Straight line mode in the pen bar / side panel) to draw crisp straight lines.
- Side Color & Properties panel (`.b6-properties`) and right-click context menu for the Pen tool and selected drawings, matching sticky notes (full ColorPicker, Hex/RGB, opacity slider, stroke weight, straight-line and eraser controls, and X/Y/Width/Height fields).

## 5.48.1 — 2026-11-10
Branch: fix/arena-worker-redirect
- Fix Are.na requests returning 502 on the deployed Worker: Cloudflare rejects the Fetch redirect mode "error". Use "manual" and reject non-success responses without following redirects or forwarding tokens to another host.
- Add a regression test using Wrangler's actual workerd runtime for block, channel and Premium search requests and redirect rejection; upstream responses use an isolated fake service, not a live account.

## 5.48.0 — 2026-11-10
Branch: feat/arena-board
- Add images from Are.na with a block/channel link or Premium image/channel search, from the Board tools menu, canvas menu or a pasted link.
- Images load directly from Are.na; only reference links and board geometry are saved. Existing photo notes keep captions, resizing, connections, Undo and shared storage.
- Read-only Are.na API requests require the existing private planner connection. The optional ARENA_ACCESS_TOKEN stays in the Worker; search needs a Premium account token.
- Add paged selection, bilingual desktop/phone controls, offline/error states and image reload without Google Drive authentication.

## 5.47.0 — 2026-11-07
Branch: claude/project-thread-nxzqpy
- Stickers & emoji are gone, as Turinoz asked: the picker, the day sticker row in Plan, Calendar and quick capture, the sticker button on a task, and on the Board the "Stickers & emoji" button, its menu items and Shift+E. Emoji cards no longer show on the Board, in Calendar notes or in search.
- Nothing saved is deleted: old emoji cards and task stickers stay in the data. A task's own emoji (including an old drawn sticker) and the mood faces in Calendar still show.
- Fixed: the Habits panel and a habit's details on the Board now follow the app language, so they are Persian in Persian (they were always English).
- One small file (`dates.js`) now holds the date helpers that were copied in seven files. Old names still work.
- Removed Board code that could never run: the old Feelings section and card, and the hidden duration handle on cards. Same look and same tools.
- Found with Gemini and checked by Claude. Tests about the sticker tool were removed or changed; a test now checks that an old drawn sticker on a task still shows in the offline file.

## 5.46.7 — 2026-11-07
Branch: claude/project-thread-nxzqpy
- Code cleanup found with Gemini and checked by Claude. Nothing changes for people: every screen looks and works the same.
- Removed code nothing used: an old Feelings box in the Calendar code, a date helper in notes, unused imports and values in the board and its layout, a second date check in quick capture, an unused icon, a CSS rule for a class no element has, an unused sticker state setter.
- The board no longer adds up planned and done minutes on every draw just to throw them away.
- Quick capture uses the shared "next day" helper instead of its own copy, and the Life code uses the shared board clean-up when tasks are removed instead of a copy of it.
- Fixed: in the Sections flowchart, a custom color picked after moving the color menu from one section to another could go to the first section. The picker now always saves to the section whose menu is open.

## 5.46.6 — 2026-11-06
Branch: claude/project-thread-z9hvdv
- The code that works out where every card sits on the board moved out of the big board file into its own file (`board-layout.js`). Nothing changes for people: the board looks and works the same.
- The big board file is about 800 lines shorter, so it is easier to read and safer to change.
- A small test checks that a new day starts the Engine where the last day left it.

## 5.46.5 — 2026-11-06
Branch: claude/project-thread-z9hvdv
- A speed check runs with the other browser tests, so the board cannot quietly get slow again. On a board of about 290 cards it checks that resting, moving the mouse and zooming never draw the board, a click draws it once and redraws only the two cards involved, typing in a note never draws the board, no hidden dots or resize handles are made, the board stays under 20 elements a card, and each key restyles fewer than 100 elements. Times are printed and fail only when far too slow.
- The board counts its draws only when a test asks for it (`__ddPerf`); people using the app count nothing.

## 5.46.4 — 2026-11-06
Branch: claude/project-thread-z9hvdv
- Picking a card on a big board is about twice as fast (300-card board, CPU slowed 4 times: about 170 ms per click before, about 85 ms now).
- A click draws the board once instead of twice: the Align panel and the pen no longer ask for a second draw when nothing changed for them.
- Cards keep what they drew while nothing they show has changed, so picking a card redraws that card and the one before it, not every card. Their buttons and drags always use the board as it is now (the current selection, tool and day).
- The Feed's cleaned list, the goal and note rails and the drawings' outlines are worked out again only when their data changes, not on every click.
- Ending a drag or a click writes only to the cards that the gesture moved or resized.
- Test: kept-cards checks picking, Shift-picking, dragging two cards, Undo, the line tool's dots, quick colours and writing on cards that were kept.

## 5.46.3 — 2026-11-06
Branch: claude/project-thread-z9hvdv
- Typing in a board note no longer redraws the whole board on each key: only the note's own text box changes (a key took 160 ms on a 300-card board with the CPU slowed 4 times, now 34 ms).
- The text box keeps its own text (NoteText). The board keeps the latest text without drawing itself, saves it after a short pause as before, and measures the note on each key so it still grows while you type. Bold, Strikethrough and To-do while writing still change the text in the box, and the "Add a task…" hint still shows.
- Test: note-typing also checks Bold and the to-do hint while writing.
- Test: board-ux and figjam-notes let the page draw two frames between their looks at the camera, so a glide that a busy machine starts late is still waited for.

## 5.46.2 — 2026-11-06
Branch: claude/project-thread-z9hvdv
- Zoom, moving around, opening the Board and picking a card are faster on big boards (tested on a 300-card board with the CPU slowed 4 times: Board opens in 1.5 s instead of 2.5 s, a zoom step takes 74 ms instead of 135 ms, a click to pick a card takes 230 ms instead of 405 ms).
- Resize handles and connection dots are made only for a selected card, the card being connected, or with the line tool. On other cards they were invisible and could not be used, yet each zoom step restyled about 3,000 of them. Same look and same tools.
- Line shapes are kept until a card moves or the board changes, so a click or a selection no longer routes every line again. Lines drawn in one render share one list of cards to go around.
- Test: section-interactions aims a new line at the other note's edge, because its dots only show once it is picked.
- Test: figjam-notes and board-ux wait for the board to stop gliding before they click a line or read the camera (both failed on slow machines, also on main).

## 5.46.1 — 2026-11-06
Branch: claude/project-thread-z9hvdv
- Typing in notes is fast again on big boards (about 4 times faster on a slow phone in our test).
- A board note is saved a moment (0.3 s) after the last key, not on every key. Finishing the note, Esc, opening another note, any other board change, leaving the Board or hiding the page saves it right away. Plan, Lanes and the Feed still get the same text.
- A CSS rule that hid a note's dots behind its "+" buttons (`:has(>.dd-add-near)`) made the browser restyle every dot on the board on each key. The note now carries `data-add-near-host` instead; same look.
- Section stacking, rail scopes and note date labels no longer loop over every Feed item for every item; date formatters are kept.
- While typing, only the note being written is measured; section labels read all sizes before changing any.
- Test: new tests/browser/note-typing.cjs (save after a pause, on Esc, on another note, on leaving the Board, Feed notes, undo).

## 5.46.0 — 2026-11-04
Branch: claude/project-thread-pbgoz7
- Light and heavy tasks, deadlines and the Week view from the full app review (part 7 of 7).
- A task can be marked light or heavy (Plan › right-click › Energy: Any / light / heavy). It shows as a small word beside the name in Plan, on the Board card and in the Week view. Optional, never asked for.
- On a tired day (😫 or 😕) with light tasks, Plan shows one calm line: "A tired day. Start with something light? · Light ones first / Not today".
- A Feed note or section can have a deadline (right-click › Deadline…: a date, or In 3 days / a week / 2 weeks / a month; on a day note it waits under More, so the menu stays short). A note shows "◆ 8 days left" above its paper (click it to change); a section shows it beside its name. Passed dates just say "date passed", never red. Moving a note between the Feed and a day keeps its deadline (and its goal counter, which was lost before).
- Calendar: each day shows a thin line in the colors of the sections its tasks came from, and a small ◆ on days with a deadline.
- Calendar › Week: seven days side by side (a list on the phone). Tick a task off or drag it to another day; it is the same task in Plan and on the Board. Month / Week is remembered.
- Under the week, "Your week": tasks done and time, where the time went by section (with weekly budgets), goals, deadlines in the next two weeks, the week's moods, and "Focus for next week". That focus shows at the top of the next week.
- DESIGN.md: deadlines, light/heavy and the Week view.
- Test: new week unit test and tests/browser/week.cjs (desktop and phone).

## 5.45.0 — 2026-11-04
Branch: claude/project-thread-pbgoz7
- Safety and gentle nudges from the full app review (part 6 of 7).
- Recently deleted: notes and sections deleted from the Feed wait 30 days. Board › top "…" › Recently deleted lists them ("Ideas + 4 more · 3 days ago"); one click puts them back inside their section (or at the same place if the section is gone), with their lines. Undo of the delete also takes the entry away. It syncs with the Feed and stays small.
- A note closed with nothing in it goes away (Undo brings it back). Photo, synced, tagged and goal notes stay.
- Days no longer keep their own copies of Feed note places (about 50 per day before); they are dropped when a day loads and when the board saves.
- The sync badge says "Synced · 2 min ago" with a small dot (green synced, orange waiting).
- Settings › Data backup shows the space used: "Space used: 340 KB of 1.5 MB (23%)".
- Plan (and the phone's Today card) starts with yesterday's leftovers when there are any: "1 left from Wed 28 Oct · Bring it / Not today".
- A very full day (more than 10h, or 12 open tasks) shows one line: "This day is very full (11h 30m) · Move “Emails” / It’s fine". It offers the lowest-priority task and moves it to tomorrow, the same task in every view.
- DESIGN.md: Recently deleted and nudges.
- Test: new upkeep unit test and tests/browser/upkeep.cjs (desktop and phone). figjam-notes, section-lines and section-interactions now type a word into the notes they create, since empty notes go away.

## 5.44.0 — 2026-11-04
Branch: claude/project-thread-pbgoz7
- Soft budgets, goal counters and "→ Today" from the full app review (part 5 of 6).
- A section can have a soft budget (right-click › Soft budget: 1–8h a day, 2–40h a week, or 1, 3 or 5 times a week). Beside its name it shows "1h 30m / 6h · week", added up from the done tasks that came from it and the sections inside it. Green when reached, never red. Nothing new is stored on the days.
- A section also shows how many of this day's tasks came from it ("2 today").
- "→ Today" on a note in the Feed adds it to the day as a task (first line = name, other lines = steps, from the note's section) and keeps the note. The note then shows "● Today" ("✓ Today" when done); a second tap doesn't add it twice. Day notes keep "→ Plan". Also in the note's menu: "Add to this day (note stays)".
- A goal note can count up in the Goals rail: − / + and an optional target and date ("12 of 35 · 9 days left").
- Tasks keep the note they came from (noteRef) and day notes keep their goal after a reload.
- DESIGN.md: budgets and goals are soft.
- Test: new budgets unit test and tests/browser/budgets.cjs (desktop and phone).

## 5.43.0 — 2026-11-03
Branch: claude/project-thread-pbgoz7
- One set of words and line icons from the full app review (part 4 of 6).
- The app says Task and Step: "Add task", "Find a task or step", "1/2 steps", "+ Step", "↗ Task", "Task tool" and more (English and Persian). Renames live in the new public/words.js, which DDUI reads first.
- The timer is "Focus" (was "Stillness"); "Life happened" is "Pause the day" ("روز را نگه دار").
- The Board's name is its day ("Wed 4 Nov" with "40% completed" under it) instead of "Creative board". The Feed no longer says "Same on every day".
- Board cards show time and steps; the kind of work is already in the card's icon and color.
- View tabs, panel titles and Search rows use line icons instead of emoji (📋🧠📅🌱). Emoji stay for your own content.
- Search no longer offers "Open app map".
- New DESIGN.md: words, calm-by-default rules, color, icons, buttons, panels, phone, Persian and sync. CLAUDE.md points to it.
- Test: new words unit test (renames, Persian, panel line icons); board-ux, timer and calm-plan use the new words.

## 5.42.0 — 2026-11-03
Branch: claude/project-thread-pbgoz7
- Calm Plan from the full app review (part 3 of 6).
- A task in Plan is one line: name, time and steps. The colored hour bar under each task is gone (time is the small number; − and + still change it).
- Steps open only when you ask: the steps button opens the field, ready to type, and Esc closes it. A task without steps never shows an empty step area, and the "Break this block into smaller mind-map steps…" line is gone. Open steps show a small "+ Add a step" instead of a field.
- On a computer the − / + buttons and an empty task's steps button show when the pointer is on the row.
- The kind of work ("Deep work") is no longer repeated on every Plan row; the row's icon and color still show it.
- Day tools with nothing in them wait behind a "…" button: the Template chip when there is only one template, Worry parking with no worries, an empty Later tray, and Life happened while the day is not paused. "…" shows them all. On a phone the Worry and Later pills follow the same rule.
- A day without stickers shows only a small "Stickers & emoji" button in the Plan's header instead of the "A little you, in your day" box (same in the Calendar and phone Today).
- The Plan's hint is short: "Right-click a task for more" (the hour sample and the resize hint are gone).
- Test: new calm-plan browser test; board-ux opens "…" before Life happened on a computer.

## 5.41.0 — 2026-11-03
Branch: claude/project-thread-pbgoz7
- Phone and Board room from the full app review (part 2 of 6).
- Board view gives the board the whole window: the Plan's rows (template, timer, worry, later, pause, day note, find, quick add) step aside there, since the board has its own tools. The Plan view keeps them all.
- Phone: the Board opens full screen by default, and the tabs stay at the bottom under it, so Plan is one tap away. Canvas settings › Open full screen still turns it off, and a saved choice is kept.
- Phone: the Board inside the page ends above the tabs, so its tools are never under them.
- Phone: the view tabs (Plan, Board, Lanes, Calendar…) sit at the bottom under the thumb. Capture floats just above them.
- Capture has a third kind, Idea: it lands as a note in an "Inbox" section of the Feed (made the first time). Rename or move the section and it stays the Inbox. The kind you used last is remembered.
- Capture's date picker shows only for a task, and "Later / no day" is always one of its choices.
- Test: capture unit test checks an idea goes to the Inbox, the section is made once and keeps its new name.
- Test: new phone-board browser test (board room on a computer, phone full screen with tabs, idea to Inbox). Phone browser tests keep the board in the page unless they ask for full screen; the Sections sheet test measures from the board's bottom edge.

## 5.40.0 — 2026-11-03
Branch: claude/project-thread-pbgoz7
- Clean-up from the full app review (part 1 of 6).
- Add block no longer leaves a "New block" behind: it opens the quick-add line already set to that lane ("@Work "). Type a name and press Enter; close it and nothing is made.
- Tasks can be as short as 5 minutes (was 15). The − and + buttons move by 5 minutes up to half an hour, then by 15. Dragging a card's edge snaps to 5 minutes.
- Time reads the same everywhere: "45m", "3h", "1h 30m" (new DDduration in measure.js). Phone Today, Later, the Calendar day and its task list used "180 min" before.
- A done task is the tick, the line through the name and the dim text. The extra "Done" pill on Plan rows and Board cards is gone.
- Persian steps in Plan start next to their tick instead of the far right.
- The step field's hint is short: "Add a step… (a > b nests it)".
- Board: "Today's habits" starts closed (its button still opens it; a saved choice is kept).
- Board: when the Engine sits on the Feed's corner, the Feed's name moves past the Engine so the two names never cover each other.
- Left over from removed features: the "Alt+M App Map" hint under Plan, the pinned "Open app map" in Search, "Feelings page" and "Day feelings & events" in Settings › Show, and the Calendar's "Feelings & events 0" and "how they felt" text. Old feelings still show in the Calendar if a day has some.
- Phone: pages leave room at the bottom so the Capture button never covers dates or settings. The calendar picker shows "Gregorian" in full.
- Test: rails unit test expects habits closed by default.

## 5.39.1 — 2026-11-03
Branch: claude/project-thread-d5d9gg
- Alt-drag to copy now looks like a copy: the original stays where it was and the copy-to-be follows the pointer half see-through with a dashed outline, and the cursor shows "copy". Drop it and the copy lands there, as before.
- board-trust browser test checks the original stays in sight, the see-through copy while dragging, and that both go away after the drop.

## 5.39.0 — 2026-11-03
Branch: claude/project-thread-d5d9gg
- Parent notes: a small dark badge on the note's top corner with the number of its sub-notes ("↳ 2"). Nothing shows under the note any more. Click the badge to see its sub-notes (and parent) and jump to one. A picked sub-note shows a small "↑" badge that does the same.
- "Badge only" is the new default parent look; Soft stack, Page edges and Soft ring stay in Tools ⋯ → Parent note look.
- Note tags sit above the note now, as solid coloured chips with readable words (dark or light, picked from the colour).
- Tag colours can be changed: right-click a tag on the board, or click its dot in the tag field. Twelve colours, ↺ gives the tag back its own colour. One colour per tag for the whole planner (any spelling), saved with the Feed (`life.tagColors`), synced, undoable.
- Tag several notes at once: pick them, then Tags in the selection bar (or right-click → More → Tags…). Adding a tag adds it to all of them, removing takes it off all of them. One undo per change.
- The tag field still opens just under the note while you type, so it never hides behind the top bar.
- Tests: board-tools browser test updated for the badge, tags above, tag colours and tagging many notes; new unit tests for tag colours (normalizer, sync merge, Worker).

## 5.38.2 — 2026-11-03
Branch: claude/project-thread-d5d9gg
- Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y now work while the Align panel is open (after clicking one of its buttons). Before, you had to leave the panel first.
- Align opens by itself when you pick two or more things on a computer. Close it and it stays closed until the selection drops below two; the bar's Align button still opens it. On a phone it stays behind the button so it doesn't cover the board.
- The selection bar sits above the Align panel, so its colour and weight pickers are never hidden under it.

## 5.38.1 — 2026-11-03
Branch: claude/project-thread-d5d9gg
- Lines inside a section: dragging a note's + (or connection point) into the section's empty inside now makes the new note there with a line to it. Before, the line got stuck to the section's frame and no note appeared.
- Elbow lines between notes inside a section stay inside it. Before, they went around the outer frame (down to its bottom) and jumped at the smallest move.
- Dropping a line end on a section's edge still connects to the section.
- New unit test in `tests/board-canvas.test.mjs` and browser test `tests/browser/section-lines.cjs`.

## 5.38.0 — 2026-11-03
Branch: claude/project-thread-00fdop
- Photos straight on the Board, like a mood board: drop image or video files on the canvas, or paste one (Ctrl/Cmd+V), and a photo card lands where you dropped it. Several at once sit side by side.
- The file goes to your Google Drive "Debug Day" folder (same as task photos); the card is a normal note that keeps only the Drive link (`media`), so it saves with the day, moves in and out of the Feed, survives reloads and shows in search and the Day review by its file name.
- Card shape follows the picture (wide pictures get a wider card). Double-click adds a caption under the photo. ↗ opens it in Drive.
- While uploading, a preview shows the progress and nothing is saved yet, so a failed upload never leaves a blank note. Not signed in to Drive yet: the preview asks for one tap on "Save to Drive" (a drop can't open Google's window by itself); × leaves it out.
- Also from the Tools dock ⋯ → "Photo or video…" (works on phone) and the canvas right-click → More → "Add photo here". New photo icon.
- New module `public/board-photos.js`; board.js only hooks it in. media.js exposes connect/upload/thumbnail for it and keeps a picture's width and height.

## 5.37.0 — 2026-11-03
Branch: claude/project-thread-b1dsgs
- Engine sections: sections you draw inside the Engine's frame (outside the Feed) now count as the Engine's own. Nothing new is saved; it is read from where they sit.
- In the Tab flowchart they leave the main tree and sit last, in one quiet folded row: "⚙ Engine · 3", with their names. Click it (or ↓ from Main board, then Enter) to open; the choice is remembered. A search that finds one, or being inside one, opens it.
- On the board they are a light dashed outline with a small grey name, so today's tasks stand out. Notes inside them look the same as before.
- Drag a section out of the Engine and it is an ordinary section again, in Tab and on the board.
- An empty Engine shows "↺ N still open" on its title. In the Engine a soft line offers yesterday's open tasks and waiting tasks left on older days: Bring them (one undo takes it back), Choose… (Earlier Engine), or × Not today.
- A waiting task brought in keeps waiting since the same day, so it no longer stays behind on the day you started waiting.
- Calmer Engine rows: the name, minutes or score, and where it came from stay in sight; kind, lane and "show on the board" appear on hover, on focus or with ⋯ (always there on a phone).
- New unit test `tests/engine-quiet.test.mjs` and browser test `tests/browser/engine-quiet.cjs`.

## 5.36.0 — 2026-11-03
Branch: claude/project-thread-yo360t
- Comments on the Board: press M (or the Comment tool) and click a card or an empty spot to leave a short note. Write, reply, edit, resolve (hides it) or delete.
- A comment on a card follows the card. A free comment inside a section belongs to the section (Feed, the same every day). Any other free comment belongs to that day's board.
- The Comments list (Shift+M, or Comments in the top ⋯ menu) shows open and resolved comments for this day and the Feed. A click goes there; Back (Alt+←) returns.
- On a phone a thread opens as a sheet at the bottom.
- Pen: press P (or the Pen tool) to draw with a mouse, pen or finger. Six colours, three widths, smooth and sharp at any zoom. Two fingers still move the board.
- The eraser removes a whole stroke with one touch. With the pen off, click a drawing to pick it, drag to move it, Delete to remove it. Undo and redo work for drawings and comments.
- A drawing inside a section belongs to the section; anywhere else it belongs to the day. Points are saved simplified and compact.
- Tags on day notes and Feed notes, the same tags as tasks: add or remove them from the note's toolbar (tag button) or right-click → More → Tags…. They show under the note, in the side rails, in the day review and in search results.
- "#tag" in Board search (Ctrl+F) and app search (Ctrl+Space) finds notes and tasks with that tag.
- Parent notes and sub-notes come from the arrows you already draw: A → B makes B a sub-note of A. A parent note gets a soft stack of sheets behind it and a small count of its sub-notes under it; the note itself is unchanged.
- A picked note shows its parent and sub-notes under it; a click goes there and Back returns. Select branch (right-click → More) takes the sub-notes along.
- Three calm parent looks to choose from: Soft stack (default), Page edges, Soft ring. Tools dock ⋯ → Parent note look.
- Comments, drawings and note tags are saved with the planner, sync between devices and survive every clean-up. MCP edits keep them, and removing a Feed section keeps its drawings and free comments where they were.
- The tools dock fits on a phone with the two new tools; the selection toolbar keeps clear of a note's tags and family.
- Synced notes (5.35) keep their tags in every copy: linked copies now read and write tags through the same tag functions, and day notes keep their tags when saved.
- New browser test `tests/browser/board-tools.cjs` (desktop and phone) and unit test `tests/board-tools.test.mjs`.

## 5.35.0 — 2026-11-03
Branch: claude/project-thread-88x2ih
- Synced notes: a note can have synced copies on any day and in the Feed. Change the words, color or text look of one, and every copy changes. Each copy keeps its own place and size.
- Synced sections: one section seen in two places. Its name, color, size, the notes and sections inside it and the lines between them match in every copy. Each copy keeps its own place and its own fold.
- Deleting a note inside one copy of a section deletes it in the other copy too. Deleting a whole copy keeps the others.
- Right-click a note or section → "Synced copy…": Make a synced copy (Ctrl/Cmd+Shift+D), Copy as synced (paste it on any day or in any section), Sync with notes that already have the same words, a list of the other copies that takes you there, and Unsync this copy.
- Copy and Paste of a synced note gives another synced copy. Duplicate (Ctrl/Cmd+D) and Alt+drag still make a copy that stands on its own.
- A small mark with the number of copies sits just above a synced note's top-right corner, outside the paper. The note itself looks the same. Clicking the mark opens its copies.
- Undo takes an edit back in every copy. Plan, Lanes, search, sync between devices and Claude (MCP) all see the same words, because every copy is saved as a normal note.
- Edits made by Claude through MCP also reach every copy.
- Fix: after a search took you to a note, a later change in the Feed no longer pulls the board back to that note.
- Going to a copy on another day keeps the board full screen.
- New unit test `tests/linked.test.mjs` and browser test `tests/browser/linked-copies.cjs`.

## 5.34.0 — 2026-11-03
Branch: claude/project-thread-6lgo93
- Photos and videos on a task: “＋ Photo or video” in the task edit panel (Plan and Board card details) saves files to a “Debug Day” folder in your own Google Drive.
- The planner keeps only a small link per file (`block.media`), so the 1.5 MB sync limit stays free for text, and Plan, Board and every other view show the same files.
- Tiles show a preview (once Drive is connected in this tab) or a photo / video icon; a tap opens the file in Drive. Videos upload in one resumable stream with a progress line.
- × on a tile only takes the file off the task; it stays in Drive. Plan cards show a 📎 count.
- The app asks only for Google's `drive.file` permission, so it sees just the files it made.
- Google Client ID is set in `wrangler.jsonc` vars. New `/api/media-config` gives the page the Google Client ID from the Worker variable `GOOGLE_CLIENT_ID`. Without it, the button says Drive isn't set up yet.
- Setup steps in README (English and Persian). New tests `tests/media.test.mjs` and `tests/browser/media.cjs`.

## 5.33.0 — 2026-11-03
Branch: claude/project-thread-88x2ih
- Back to where you were: the app remembers each place you visit (the tab, the section board that was open, and where the board was looking) and takes you back with one click.
- A Back button sits next to the tabs (on a phone, at the start of the tabs row). It says where it goes, for example “Back to Board · Creative life”. In full-screen Board it sits at the top left of the board.
- Keyboard: Alt+← goes back, Alt+→ goes forward again, Alt+↑ / Alt+↓ go to the previous / next tab. Inside a text field these keys stay with the text. Plain arrows keep their old jobs (days in Plan, nudging on the Board).
- The browser's own back / forward (and the mouse's side buttons in Chrome, Edge and Firefox) walk the same trail.
- A new place starts on a jump: another tab, into or out of a section, a search result, the Sections list or Go to Feed. Panning and zooming only update the place you are in, so the trail stays short. Going back never changes the day you are looking at.
- Board search finds things on other boards too: a day note seen from inside a section, or a Feed note in another section, opens that board and shows it.
- New browser test `tests/browser/places.cjs` and unit test `tests/places.test.mjs`.

## 5.32.0 — 2026-11-03
Branch: claude/project-thread-88x2ih
- Renaming a section: double-click its name and it opens at a readable size (16px or more on screen) at any zoom, with the old name selected so you can just type.
- Writing when zoomed out: the board glides close to the card so you can read what you type, then glides back to where you were when you finish. If you move the board yourself while writing, it stays where you put it. “Automatically zoom in to edit” in Settings turns this off; Reduce motion makes it a jump.
- Text align on the note's bar: one button that goes left, center, right.
- New Text tool (T, or “Add text here” on a right-click): words straight on the board, with no note paper, good for titles. It is still a note, so it shows in Plan and everywhere notes do; More › “Show as a note” gives it its paper back. An empty text goes away when you finish.
- Right-click is shorter and shows only what fits: quick colors in one row, Color & properties, Edit text, “Send to section…”, Convert note to task, section actions, Align, Group, Copy, Duplicate, Lock, Delete. Everything else waits in More. The empty-canvas menu is shorter too.
- “Send to section…” moves notes and sections into any section (it finds a free spot inside and the section grows to fit), or out of their section. A note of the day that goes into a section becomes a section note, like a drop does, and its lines come along.
- Align panel, like a design app (Align & space on the bar, or right-click): align left / center / right / top / middle / bottom, space evenly, and same width / same height.
- Lines: the color and weight you pick last are what new lines get. Lines caught in a selection box get Line color and Line weight on the bar, so many lines change at once. The line right-click has quick colors too.
- Undo / redo messages and the name of a task made on the board are in English now.
- New browser test `tests/browser/board-writing.cjs`; older board tests follow the new menus.

## 5.31.0 — 2026-11-03
Branch: claude/project-thread-88x2ih
- Each habit has its own daily goal, for example sport 60 minutes and writing 30. A day is “Good” at half the goal, “Enough” at the goal and “Too much” at twice the goal, so 60 minutes of sport is enough while 60 minutes of writing is too much. A habit without its own goal keeps the old shared levels.
- “Manage habits” sits next to the habit list in Plan: rename, change the color, set the goal and remove (it asks once first), all in one place. The goal can also be set from a habit's details on the Board.
- The Habits section is gone from Settings.
- Settings start with plain options: Basics (block length, focus timer, reduce motion), Board, and “Where your data is saved” with Download a backup and Save a recovery copy. Server, keys, MCP and storage details are under Advanced, closed by default.
- The app is in English only. A saved Persian UI choice now shows English. Your own notes, titles and Persian text stay as they are.
- Browser tests now run in English only. New unit test for habit goals; `tests/browser/habits.cjs` covers Manage habits, goals, Settings and the English-only UI.

## 5.30.0 — 2026-11-03
Branch: claude/project-thread-88x2ih
- The timer keeps going after a page refresh. A paused timer keeps its time too, and a second open tab shows the same clock.
- New timer look, the same in Board and Plan: a big clock, the time it ends, and calmer buttons.
- When time is up you notice it, even in another app: a system notice (the browser asks once, the first time you start), a soft chime, a blinking tab title, and a banner that stays until you press Done or +5 min.
- If the timer ended while Debug Day was closed, the banner says when it ended, without a late sound.
- Bar mode: the clock becomes a bar with no numbers, for when you only want a feel for how much time is left. The Board button, the Plan chip and the Today view follow it.
- Presets on the timer itself: 15, 25, 45, 60 and 90 minutes start with one click. In Plan, the small arrow next to Stillness opens the full timer.
- +5 min instead of +1 min. Start after the end starts the same length again.
- Sound can be turned off on the timer. Changing the default length in Settings no longer resets a timer you are using.
- New browser test `tests/browser/timer.cjs` and unit tests `tests/timer.test.mjs`.

## 5.29.1 — 2026-11-03
Branch: claude/project-thread-88x2ih
- Folded sections: a note dropped in the empty space under a folded section stays there. Only a drop on the folded section's name bar puts it inside, and the board then says which section it went into.
- A section that grew around a long note keeps that size, so a note placed in the grown part belongs to the section and moves with it.
- Groups: adding a note to a group makes one bigger group instead of a second group beside it. Grabbing any member picks up the whole group (older boards with overlapping groups count as one).
- Undo takes back only your last action. A note that came in from the phone or another tab since then stays, and changes from sync are no longer undo steps of their own.
- Paste brings what you copied last. From the right-click menu (or a Persian keyboard) the board's own copy goes straight in while it is still the latest; if you copied something in another app, that is pasted instead. No more "press Ctrl/Cmd+V" message when the board already has what you copied.
- Lines between pasted notes no longer get lost when the notes land in a Feed section or on a section's own board.
- Alt-drag (Option-drag on a Mac) leaves the original where it was and drops a copy.
- Reset appearance on a Feed note now clears its text size, color, alignment and opacity too.
- A note pasted into a Feed section keeps its text size, color and alignment.
- Reversing a two-way line keeps both arrows; the two ends swap.
- Elbow lines: the middle handle always sits on the line. Dragging it moves the line along the way it can move; dragging across does nothing, so the handle never drifts away from the line.
- Lines between Feed notes keep their shape on a section's own board.
- Zoomed out, lines get a little thinner, so they no longer look heavier than the notes.
- Before your data is replaced (importing a file or taking the cloud version), a recovery copy must be saved. If the browser storage is full, nothing is replaced and the app says why. A recovery copy now drops the oldest copy when there is no room for two.
- New browser test `tests/browser/board-trust.cjs` and unit tests `tests/board-history.test.mjs`.

## 5.29.0 — 2026-10-31
Branch: claude/project-thread-slkpwv
- Notes: while you type, a note grows with its text. The text field was squeezed to the note's old size and scrolled inside it, so lines were cut in half at the top and bottom and long notes were hard to edit. The text also no longer shifts when you start typing.
- A section's own board is all of it. Notes and sections made anywhere there, outside the section's frame too, belong to the section and stay where you made them (before, they were pulled into the frame). What sits outside the frame shows only on that board; the main board shows what is inside the frame, and the section's ↗ button counts the rest ("↗ 2").
- Sections inside a section's board open as their own boards too. Search and the Sections flowchart open the board a thing lives on.
- Making a section smaller never hides anything: what ends up outside drops onto the board it sits on.
- A section drawn on the board outside the Feed stays right there; the Feed no longer stretches to take it in. Notes of the day inside it join it. Moving the Feed leaves it in place; dragging it into the Feed makes it part of the Feed again.
- Grabbing a section's corner resizes both ways (the bottom edge used to cover the corner).

## 5.28.0 — 2026-10-31
Branch: claude/project-thread-slkpwv
- Notes: a to-do list no longer breaks the note. The tick box was stretched across the note and squeezed the words into one letter per line; now each task sits on one line beside a small box. Turning lines into to-dos never doubles a box ("- [ ] - [ ]") or touches blank lines.
- Notes: text is larger and firmer (×1.15, medium weight, darker), and a note without its own size now reads at 16px like new notes.
- Notes keep their size at every zoom. Zooming out no longer makes notes taller (their date line used to grow with zoom-out and stretch them).
- Double-click (or double-tap) anywhere makes a note there, ready to type: empty board, inside a section, the Engine or the Feed. A double-click on a section's name still renames it; on a note or card it still edits.
- Notes are made on sections: the Note tool (S) now works over a section and the note joins that section.
- Sections and selection: a section's name always drags it. On its empty area a click selects it, a drag draws a selection box (so you can pick notes and sections inside it together), and once it is selected a drag there moves everything selected. Shift-click still adds or removes.
- Section names follow one rule at every zoom: they shrink with the board only down to a readable size, never run past their section (long names end in "…"), always sit above the notes inside, and when two names would overlap the bigger section keeps its name until there is room again. No more huge names zoomed out, or names that vanish right away.
- The Life section is now called Feed (فید): its pill, the toolbar, search and the size tools. Your Life lane is unchanged.
- The Feed moves: drag its name pill. It keeps its spot on every day. The Feed and the Engine both grow from a corner grip (bottom-right); the Engine keeps the size you give it, and a new day starts with the same size.
- Habits are no longer a section under the Engine on the board; the habits rail beside the board (Shift+H) is where they live.
- Plan no longer shows the Feed list.
- App changes is removed: no section, no panel, no search results, no Settings entry. Old notes stay saved.
- The selection bar shows "3 objects" or a section's name in full instead of cutting it after a few letters.
- New browser test `tests/browser/board-fixes.cjs`; tests for habits, panels, rails, search, sections, notes and section names updated.

## 5.27.0 — 2026-10-31
Branch: claude/project-thread-ix6zdi
- Every Board dock keeps only what you use most; the rest moved to a right-click on that dock, or its ⋯ button (on a phone too). Nothing was removed.
- Top bar keeps Undo, Timer, Search, Engine, Life, Sections and Full screen. Redo, Fit all, light / dark, Export SVG and Help moved to its ⋯.
- Tools dock keeps Select, Hand, Task, Note, Section and Stickers. Snap, Dot grid, Minimap and Canvas settings moved to its ⋯.
- Selection bar keeps Card details, Add a step, Color, → Plan, and for a section Open and Fold. Lock, a section's add / remove, and note styling (outside typing) are in ⋯. Bold, strike and to-do still show while you type in a note.
- Line bar keeps color, weight, the three line shapes, end arrow and Reverse. Text, dashes, start arrow, details and delete are in ⋯.
- Right-click the zoom box for its presets.
- New icons for all Board docks and menus, from one set (`public/board-icons.js`). Each action has its own picture: Full screen, Fit all and Life no longer look alike, the Engine is a gear and Canvas settings are sliders, Sections is a tree instead of "···", the Section tool is a titled frame instead of a task box, Snap is a magnet and the Minimap is a small map.
- Goals, Notes and Today's habits pills use the new icons (flag, page, repeat-check).
- Tests updated for the moved buttons.
- The Lanes drag test now waits for the board's camera to stop moving before it measures the lane, so it no longer fails now and then.

## 5.26.0 — 2026-10-31
Branch: claude/project-thread-bgfqx1
- The Sections list is now a flowchart, like After Effects' Tab flowchart: Main board, then top sections, then the sections inside them, joined by curved lines with arrows.
- Tab on the board opens it and Tab closes it (D, the Sections button and Ctrl+Space still work). Tab in the toolbar and fields still moves focus as before.
- The board you are in is a blue pill and the way to it is blue. Click any section to go into its board; Shift+click shows it on the board.
- Nothing from the list was lost: find (lights matches, opens folds), fold with − / +, note counts, colors and custom colors in the right-click / long-press menu, Family shade, and the Life area size tools behind ≡.
- Keyboard: arrows follow the lines, Home goes to Main board, Enter goes in, Shift+Enter shows. In Persian it runs right to left; on a phone it is a bottom sheet with 44px pills.
- On a desktop it opens just below the toolbar and the "where you are" bar.
- `public/sections-list.js` is replaced by `public/sections-flow.js`; tests moved to `tests/sections-flow.test.mjs` and `tests/browser/sections-flow.cjs`.

## 5.25.0 — 2026-10-31
Branch: claude/project-thread-slkpwv
- New look for the whole app ("Graphite"): calm graphite surfaces in dark mode and soft aluminium grey in light mode, soft rounded corners, light outlines, and one accent (lime in dark, orange in light).
- Easier to read: one typeface (Geist) everywhere, no more small spaced-out capitals, no label under 12px, numbers line up.
- Plan, Board and Calendar switches, filters and layouts are soft segmented controls; buttons, fields, cards, dialogs, search and the phone's Today card are rounded.
- In dark mode, cards and fields follow the dark theme instead of staying light.
- Sticky notes keep their design: nothing in the new look touches them.
- The Engine's section can be moved: drag its title. Today's tree moves with it, the spot is kept (a new day starts where the last one left it), and new tasks land inside it.
- The look lives in one file, `public/graphite.js`. Tests: unit test for the look and the saved Engine spot, browser test for moving the Engine.

## 5.24.0 — 2026-10-31
Branch: claude/project-thread-bgfqx1
- Sections opens a clear list again, instead of the card-file drawer (removed): Main board first, then every section in board order, right under its parent, with a guide line per level.
- Each family sits on its top section's color; rows show note counts, "You're here" marks the board you are in, and folding (list only, remembered) shows how many are folded away.
- Click a name to show it on the board, ↗ to go into its board; on a desktop the list stays open, on a phone it is a bottom sheet that closes after you pick.
- Find searches every level, keeps parents dimmed and marks the letters. Full keyboard, Persian right to left. The Life area size tools moved to the list's footer.
- Subsections now get their own shade of the family color (hue turned a little, a touch lighter, fixed by id) instead of the same color as their parent.
- Pick any color yourself from the list (palette, custom picker, or back to the family shade) or the board's color panel, for top sections and subsections. A subsection's own color is saved with `ownColor`; Claude's colors for subsections count too.
- Tests: new unit and browser tests for the list and colors; other browser tests now use the list.

## 5.23.0 — 2026-10-31
Branch: claude/project-thread-xu3qj6
- Browser zoom never resizes the app: Ctrl/Cmd with + = - 0 and Ctrl/Cmd+wheel are taken over everywhere. On the Board they zoom in, zoom out and fit all; Safari's pinch zooms the Board too.
- Opening the Board from search (Ctrl+Space results, Engine, Sections and Board panels, any board item) goes straight to full screen.
- Zoomed out, only the big sections keep their names: a section inside another hides its name and dots once it is under 260px wide on screen, and they come back when you zoom in.
- The "+" beside a selected note is a small dot with one size and distance on screen at any zoom, and becomes a "+" under the pointer. Connection points stay one small size too. Both hide under 35% zoom.
- Connectors are stronger: dark ink instead of faded blue or grey, never thinner than about 2.4px on screen, rounded elbow corners (dragged bends too), a filled arrowhead, and thicker and blue under the pointer. A line's own opacity setting now shows.
- New unit and browser tests for the zoom lock, search to full screen, section names, the "+" dot and connectors.

## 5.22.0 — 2026-10-31
Branch: claude/project-thread-xu3qj6 (started on codex/board-feel-cards)
- Sticky notes never scroll: they grow with their text and are at least square. Width has two shapes only, square or wide (1.5×), and snaps on release; a corner scales the whole note and its text.
- Resize from anywhere on a selected note's side or corner, not only the small handles.
- Shorter selection toolbar, sitting higher above the selection: Zoom, Edit, quick colour, Branch/Group, Duplicate and Delete moved to "…" (their keys still work). Tasks keep Card details and Add a step.
- Bold, strikethrough and to-do with real checkboxes in notes (B / S / ☑, Ctrl+B, Ctrl+Shift+X, Ctrl+Shift+9). A checkbox ticks without opening the note. Text stays plain markdown.
- Each note shows the date it was made at the bottom, in the chosen calendar. Older Life notes show none.
- Turning a note into a task drops the markdown marks and keeps ticked to-dos as done steps.
- The selection toolbar slides beside an open side rail instead of covering it.
- Tests updated for the new note sizes; new browser test for cards.

## 5.21.0 — 2026-10-31
Branch: claude/project-thread-bgfqx1
- New Section Drawer: a line-art card file of every section. Opens from the Sections button, the D key, or Ctrl+Space (right after Engine); Esc, D, a click outside or the same button closes it.
- Top sections are colored dividers ("CL III"), the sections inside are numbered cards filed behind them. Main board is always the front card and leaves a section board.
- Click a folder to open it, follow the path back, Backspace or ← goes up; ↗, a double-click or Enter goes into a section's board. Find a section across every level. Full keyboard, Persian right to left, phone bottom sheet with 44px tabs.
- Hover a card to lift it and see its notes, today's open tasks and its 14-day dots.
- Only top sections can be colored (right-click or long-press a divider: 8 soft colors, ink and paper). Sections inside take their root's color, a little lighter per level. One helper, DDsectionTint, colors board frames, drawer tabs, task chips, the Engine picker, the section record, Plan and search.
- Task chips show the whole path ("Growth › Learning", shortened in the middle when long), read live, now also in Plan, the Engine picker, the record and search results.
- The old Sections list is still there behind "☰ List" in the drawer, with the Life area size and Compact layout.
- Add unit tests for the tint, path shortening and filing, and a browser test for the drawer in en/fa desktop and fa phone.

## 5.20.0 — 2026-10-31
Branch: codex/phase5-side-rails
- Add optional goal and note rails from existing board connections, ordered from the main board to the open section.
- Add today’s habits at the right edge with shared controls and inline history.
- Remember each rail in synced preferences; support English, Persian, keyboard toggles and phone overlays.
- Cover rails and offline export in browser tests; wait for the section camera before saving test coordinates.

## 5.19.0 — 2026-10-30
Branch: claude/project-thread-xu3qj6
- Every Engine task can say where it came from: a Life section or the main board. A task added inside a section's board, or made from a note that sat in a section, gets that section on its own. Change it from the "↖" picker on each Engine row.
- Task cards on the Board (mindmap and Lanes) show a small "↖ section" tag in the corner.
- Each section with tasks shows its last 14 days as dots beside its name (green = all done, half = some, red ring = none yet) and "done/total". Tap the dots to open the section's board. A big section also counts the tasks from sections inside it.
- Inside a section's board, a "Done and not done here" card under the section lists each day's tasks from it, newest first, with ✓ or ○ (7 days, "Show all" for more). It is read from the days, so it updates by itself and is the same on every day. It is not in Stats.
- Opening a section's board frames the card too, clear of the minimap.
- Add unit tests for sources, the per-section record and the 14-day strip, and en/fa desktop/phone browser tests for the tag, the dots, the record and the picker.

## 5.18.0 — 2026-10-30
Branch: claude/project-thread-xu3qj6
- Every Life section opens as its own board: the ↗ button on its name, the ↗ in the selection toolbar, or ↗ in the Sections list. The board shows only that section and what is inside it, with today's Engine beside it (under it on a phone).
- A path at the top shows where you are (Main board › section › inner section). Tap any step to go there; ← or Esc (with nothing selected) goes back one level. Each board keeps its own camera, and a reload keeps you where you were.
- Same data, nothing copied: edits inside a section show on the main board and every day. A note or section made inside stays in that section, and a note dragged past its edge stays in it too. Drag a note into the Engine to make it today's task, or press E.
- Inside a section's board, day notes and the Habits section stay on the main board. A section deleted elsewhere closes its board.
- Add unit tests for the section path and keep-inside rule, and en/fa desktop/phone browser tests for section boards.

## 5.17.0 — 2026-10-30
Branch: claude/project-thread-xu3qj6
- The Engine has its own section on the mindmap Board: a dashed orange area around today's tree, apart from Life. It grows with today's tasks, and its name pill has an "Open · E" button that brings the Engine over the board.
- Drop a note inside the Engine section and it becomes a task in the nearest lane: the first line is the task name, the other lines become its steps. The note is removed.
- Each day still starts with a fresh Engine. "Earlier Engine" inside the Engine shows the latest earlier day with tasks (‹ › steps further back); add one task to today or copy all open ones. Copies get new ids and start not done and unscored; tasks already in today are marked.
- At low zoom the Engine name sits on the section's top edge so it never covers the tasks.
- Add unit tests for note-to-task, earlier day, copy and duplicate check, and browser steps for the section, the earlier Engine and dropping a note.

## 5.16.0 — 2026-10-30
Branch: claude/project-thread-xu3qj6
- The Engine: today's tasks, each in one lane, are now called the Engine. Press E anywhere on the Board to bring it over the dimmed board; tick, score, mark waiting, rename, move a task to another lane or add one, then press E or Esc to go back. Same data as Plan and Lanes.
- An "Engine" button in the Board toolbar jumps to the day's Engine; the day's root node is named Engine.
- Ctrl+Space lists the Engine first; picking it opens the Board with the Engine on top, from any view. The app map shows an Engine card first, so its number keys move by one (1 Engine, 2 Plan, 3 Board, …).
- Three task kinds: tick (default, minutes stay optional), score out of 10 (done once scored; tap the same dot to clear) and waiting. Old counted cards keep working but are no longer offered.
- Stickers move from E to Shift+E.
- Feelings removed: no Feelings panel, Calendar section, Plan box, Board section, quick-capture option or search group. Saved feelings stay in the data. The day note is still written in Plan.
- Add unit and en/fa desktop/phone browser tests for the Engine, score kind and Feelings removal; older browser tests no longer expect Feelings.

## 5.15.0 — 2026-10-30
Branch: claude/figjam-section-titles
- Section names sit in a pill inside the section's top-left corner, as in FigJam. Zoomed out the pill keeps one readable on-screen size; zoomed in it grows with the board.
- Drag anywhere on a section's empty area to move it with everything inside, not only by its name. Shift-drag still draws a selection box inside a section, and on touch the body still pans.
- The selection toolbar no longer reserves room above a section for its name.
- Select several items (for example several sections with Shift-click) and drag any of them to move all together; sections moved together no longer drop into each other.
- A selected note's "+" is also its connector start: click adds the next note, drag draws a connector. The circles behind the note's edges are gone while "+" shows. A selected note draws above its neighbours so its "+" is never covered.
- Board uses the normal system cursor instead of the custom arrow.
- Double-clicking empty board no longer creates a note; use the sticky tool (S) or "+".
- Ctrl+Space search opens on top of the full-screen Board.
- Extend the en/fa browser regressions with body dragging, the name size at different zooms, "+" connectors, group moves, no double-click notes and full-screen search.

## 5.14.0 — 2026-10-30
Branch: claude/figjam-notes-connectors
- Sections: no connection circles around them (they hid the resize handles); a click on a section's empty area selects it; titles stay readable at every zoom.
- Dock: remove the connector and feeling tools; connectors start from a note's side points or X / L.
- Sticky tool: a faint note follows the pointer and the note colors appear above the dock.
- Type straight onto the note with a "Type anything…" hint; the separate "Saves as you type / Done" bar is gone and empty notes show the same hint.
- Left/right edges change only a note's width; corners and top/bottom scale the whole note and its text together.
- A "+" on each side of a selected note previews and adds the next note one even gap away.
- Drag a connector from a note into empty space to create a connected note there, previewed while dragging.
- Connectors look like FigJam (grey, weighted with the canvas, arrowheads) and have FigJam's toolbar: color, weight, text, dashed, straight/elbow/curve, start and end arrows. The details panel opens only on request.
- On desktop the note's bottom bar is hidden; color and → Plan live in the selection toolbar. Resize handles now win over connection points when zoomed out.
- Add an en/fa browser regression for all of the above and update older tests to the new controls.

## 5.13.0 — 2026-10-30
Branch: claude/figjam-sections
- Draw a section around notes or other sections and it takes them in, like FigJam; growing a section over neighbours does the same, and moving it carries everything nested.
- Name new sections in order (Section 1, Section 2, …) and allow small sections; drawn sizes are no longer forced up to 320×160.
- Let a section shrink past its contents and stop growing it when a note is placed by hand near its edge; contents stay put and may hang over.
- Delete a section together with its contents on the Board and in search, with one Undo; Ctrl/Cmd+Shift+G (or the toolbar) removes only the frame. MCP delete still keeps children.
- Show each section's title at a steady on-screen size with a section icon, shorten it when the section is narrow, and keep the selection toolbar clear of it (below the section when there is no room above).
- Move section actions (collapse, add note, add section, remove frame) into the selection toolbar; the section itself no longer shows a second toolbar.
- Duplicate places the copy one even gap to the right on the same row instead of piling copies diagonally.
- Add unit and en/fa browser checks for nesting, numbering, toolbar clearance, carried moves, duplicate placement, delete and ungroup.

## 5.12.0 — 2026-10-30
Branch: codex/figjam-board-experience
- Add a Board timer shared with Plan, with editable duration, start/pause, reset and an extra minute; use wall time so background tabs do not slow the countdown.
- Add light/dark switching inside Board, direct full-screen entry, and a device preference to open Board full screen.
- Search all day tasks, nested steps and Life notes, including collapsed sections; normalize Persian/Arabic letters and digits and reveal the selected result.
- Center the compact tool dock, anchor the floating selection toolbar, refine note colors and selection states, and create new square notes without resizing existing ones.
- Add a bilingual keyboard guide and shortcuts for search, zoom, connectors, lock, alignment, text alignment, layer order and adjacent notes.
- Draw sections with a drag, select inside section backgrounds, resize from eight handles, keep section contents stationary during north/west resizing, and preserve native scrolling while editing text.
- Reuse connection paths while panning and zooming; keep shared Life data, history, offline exports and existing planner relationships intact.
- Separate Fit all (including Life) from Fit current day (Shift+3); keep the day readable when switching layouts.
- Add unit and desktop/mobile browser regressions for the new controls, saved data, search, timer, resizing and keyboard behavior.

## 5.11.1 — 2026-10-30
Branch: codex/fix-cursor-selector
- Apply the requested pink cursor to the actual Board viewport and native notes; keep hand/pan cursors intact.
- Add visible Life area enlargement (+25%) and editable shared width/height controls in the section navigator.
- Keep section navigator text readable in light and dark themes by pairing its background and foreground theme tokens.
- Add browser regressions for cursor rendering, SVG decoding and navigator text contrast in both themes.

## 5.11.0 — 2026-10-30
Branch: codex/unified-life-workspace
- Use the native Board engine for Life sections and notes: clear blue selection, keyboard selection/delete/nudge, multi-selection, clipboard, duplication, resizing and connectors.
- Keep Life Undo/Redo history across day and view changes. Transfer notes between a day and Life atomically, preserving text, size and connections.
- Store Life area geometry once in shared setup. Its outer frame cannot be selected or dragged; it has a resize handle.
- Add collapsible sections, a section navigator with direct jumps, and a stable compact-layout action that preserves content and hierarchy.
- Show editable Life sections and notes in Plan and index them once in global search, opening their native board objects.
- Add the quick color circle to every board note, larger mobile note controls, single-tap editing and the requested pink gradient cursor.
- Add get_life, add_life_item, update_life_item and delete_life_item MCP tools with read/write access checks, validated input and revision protection.
- Add unit and browser regressions for shared geometry, compaction, clipboard, cross-day undo, note transfer, connections, search, mobile gestures and MCP writes.

## 5.10.1 — 2026-10-30
Branch: codex/section-life-fixes
- Give Life sections soft family colors and separate, readable title tabs; choose colors directly from a palette.
- Render saved section frame colors and preserve the Life frame's position, appearance and connections after reload and sync.
- Move sections and their contents smoothly with one preview per animation frame; keep the final pointer position and cancel safely on Escape, pointer cancellation and lost focus.
- Stop overlapping sections from nesting accidentally or growing neighbours; keep contents visible when resizing and let empty frame space pan the board.
- Include shared Life changes in board Undo/Redo and keep repeated touch drags separate from pinch gestures.
- Add regression checks for section movement, color persistence, cancellation, resizing and bilingual controls.

## 5.10.0 — 2026-10-29
Branch: claude/project-thread-7xg0gy
- New Life section on every day's board (Mind map and Lanes): the planning board's sections and sticky notes, copied as they are. It is kept in settings, so a change on one day shows on all days.
- Sections work like FigJam: add one with the new Section tool (Shift+S) or the + on the Life section, nest sections inside sections, drag stickies in and out, rename, resize, recolor. Deleting a section keeps what was inside; deleting asks for a second press.
- Added a Life button in the board toolbar to jump to the section; Fit all no longer shrinks the day to make room for it.
- Added tests for the shared section, nesting, dragging between sections and showing it on another day.

## 5.9.0 — 2026-10-24
Branch: feat/connected-planner-priorities
- Keep Plan, Board, Lanes, settings and MCP on the same task/section relationships; discard stale positions after membership changes.
- Make lane connectors edit actual membership; park tasks when detaching, preserve nested steps, reject cycles and keep locked relationships protected.
- Add shared task tags and clear priority controls; use P1 ×4, P2 ×3, P3 ×2 and normal ×1 for daily completion in every view.
- Recompute connection endpoints at the nearest facing edges during dragging, route around intervening cards, and add automatic/fixed attachment controls.
- Reserve scrollbar space and remove App Map buttons.
- Preserve old connection labels and styles, and keep shared modules available in standalone offline HTML exports.
- Add regression coverage for alternating edits, MCP metadata, real touch dragging, live routing, undo/redo, persistence and scrollbar stability.

# Changelog

Every change gets an entry here: version, date, branch, and what changed. Newest first. See `CLAUDE.md` for the rules.

## 5.8.0 — 2026-10-24
Branch: feat/animated-stickers-interactions
- Added eight original animated vector stickers and a bilingual emoji library with search, favorites, recent picks, and keyboard navigation.
- Day stickers and task icons share the existing planner data across Plan, Board, Lanes, Calendar, and Feelings; changes and removals stay in sync.
- Added sticker placement and editing from the board dock, context menu, and E shortcut, with clipboard, undo, resizing, and SVG export support.
- Added gentle reactions to completion, mood selection, and button presses, respecting both app and system reduced-motion settings.
- Kept stickers self-contained in offline HTML exports and added browser coverage on desktop, phone, Persian, English, dark theme, and reduced motion.
- Added portable GitHub Actions browser checks and screenshot artifacts.
- Prevented the touch gesture that opens the sticker picker from choosing a sticker, and kept day additions apart from existing notes.
- Kept task artwork when converting a card to a habit, including its Plan and Board details views.
- Step cards now measure wrapped words with the active font so fallback fonts do not cut off their text.

## 5.7.0 — 2026-10-23
Branch: claude/project-thread-pfxhqk
- Calendar, Feelings and Stats are now one Calendar panel with three sections: Day, Feelings and Stats. The header has one Calendar tab, and it opens the section you used last. The app map has one Calendar card again (1–5).
- Stats has its own section again, so the streaks, 6-month heatmap, mood wave, recurring patterns and done-by-type are easy to find. Each section can still be hidden in Settings.
- Ctrl+Space: a panel whose name matches what you typed comes first, so "stats" opens Stats, not Calendar.
- Dark theme: text and menus on light cards were light on light. Plan rows, the Habits panel, the feelings list, Board card details (the Category menu), Settings fields and the Stats patterns now use dark text on those cards.
- Stats fixes: a month right after the first column lost its label (May was missing); in Persian the heatmap's month labels pointed at the wrong weeks; the snapshot's Persian date was in English; "open · resolved", "/30d tracked", "no data", "bugs" and the pattern names now follow the app language; done-by-type counts minutes the same way as the done % (counted and waiting cards take none).
- Calendar cells say "1 feeling" / "1 task" instead of "1 feelings" / "1 tasks".

## 5.6.0 — 2026-10-23
Branch: claude/project-thread-xnja7m
- Every panel has its own color and icon: Plan 📋 blue, Board 🧠 purple, Habits 🌱 green, Feelings 💭 red, Calendar 📅 teal, App changes 🛠️ amber. They show on the view tabs, section headings, the app map, the isolate bar and the Board sections.
- Ctrl+Space opens on a "Panels" list: pick one and it is isolated right away (Calendar and Feelings open their page). Typing a panel's name finds it first. Rows already shown on the first page are not repeated below.
- The app map has one card per panel (the two feelings cards are now one). 1–6 isolates or opens, Shift+number shows it with the rest, 0 shows all.
- Each thing now has one home. Feelings page: mood, writing and editing feelings, worries and the day note for any day. Calendar: a read-only summary of that day's feelings and note, with "Open in Feelings". Plan: a quick one-line feeling box and a list you can tick closed, with "Details in Feelings". The focus is written only in the Plan header.
- The footer no longer repeats App map, Calendar and Feelings, which are already in the header.

## 5.5.0 — 2026-10-23
Branch: claude/project-thread-xnja7m
- Added habits (like writing): tick them each day and add minutes if you like. Each day gets a color level: done, good (15m), enough (30m), too much (60m). The minutes for each level can be changed in Settings › Habits.
- Plan has a Habits panel with tick, minutes, a +15 button and the last two weeks; tap a habit's name to see its last 8 weeks, total time and streak.
- The Board has its own Feelings and Habits sections, in both Mind map and Lanes. Press + in a section to add one there.
- Drop a card into Habits to turn it into a habit. In the mind map, drop a feeling on a card to link it, or into Feelings to unlink it.
- Selecting a feeling on the Board opens a panel with the same words as the Feelings page: topic, related card, what could help, "It passed" and delete. Feeling cards show their topic and a heart instead of "!".
- Removed the old feelings box under the Board, since feelings now live inside it.
- Right-click or right-drag on a Board section works like the empty canvas.

## 5.4.0 — 2026-10-23
Branch: claude/project-thread-xnja7m
- Cards can be measured by time, by times ("3 times", with a tally to tap) or as waiting (like waiting for an email reply). Only timed cards use up hours in the day.
- Pick the measure in Plan's card editor or in the Board card details panel; it shows the same everywhere (Plan, Board, Lanes, Calendar, search).
- Quick add understands "3x", "3 times", "۳ بار" or "دفعه" for counted cards, and "⏳", "منتظر…" or "waiting for…" for waiting cards.
- Waiting cards show since when you have been waiting and have an "Arrived" button. Ticking a counted card fills its tally.
- New days from a template start counted cards at zero.
- Fixed a stray "0" showing on Board cards without hours.

## 5.3.0 — 2026-10-23
Branch: claude/project-thread-xnja7m
- Lanes no longer draw any lines. Each card is now a section that holds its own steps, feelings and linked notes, so what belongs together is shown by placement.
- Cards in Lanes have a fixed width instead of growing with their hours; time is shown as text and can be changed in the card details panel.
- Free feelings and free notes get their own "Feelings" and "Notes" sections in Lanes.
- Drag a note or feeling onto a card to attach it; drag it out of the card to detach it. Steps and attached items move with their card.
- Notes resize from both bottom corners (Shift keeps the shape), show their size while resizing, and fit their text on double-click of a handle.
- Notes moved in Lanes keep their own place there and no longer jump around in the mind map.

## 5.2.0 — 2026-10-23
Branch: claude/project-thread-xnja7m
- Board steps now show their whole text, wrap onto more lines, and read clearly as steps ("Step 1/3" label and a checkbox).
- Selecting a card opens a details panel with its category, note, steps (tick them there) and linked notes and feelings. It can be hidden.
- Added "Step" to the selection bar, so a step can be added without zooming in.
- When zoomed out, hovering or selecting a card shows its buttons at a usable size instead of hiding them.
- Block cards in the mind map show their category name.
- Shortcuts (Ctrl/Cmd+Z, Y, C, X, V, D, G, A, Ctrl+K, Alt+M and tool keys) now work with the Persian keyboard layout.

## 5.1.0 — 2026-10-23
Branch: feat/board-interaction-controls
- Added contextual right-click menus with icons, keyboard navigation, clipboard actions, alignment, grouping, locking, and layer order.
- Added custom HEX/RGB colors, live color preview, object and line opacity, note sizing, and connection appearance controls.
- Added exact numeric and stepped zoom, smart alignment guides, local canvas preferences, and clearer board buttons.
- Fixed small-zoom connection handles covering task buttons, right-click minimap jumps, and accidental Escape field commits.
- Extracted the board into readable modules and added browser and pure-operation regression coverage.

## 5.0.1 — 2026-10-23
Branch: claude/project-thread-txnja7m
- Added the app's core purpose to `CLAUDE.md`: everything stays in sync across Board, Lanes, Plan and every view; and the app is an artist's planner, not a rigid hour-by-hour scheduler.

## 5.0.0 — 2026-10-23
Branch: claude/project-thread-xnja7m
- Baseline: starting the changelog from the current version (5.0.0).
- Added `CLAUDE.md` with rules for all agents: work on a separate branch and merge, and log version + changes here after every change.
