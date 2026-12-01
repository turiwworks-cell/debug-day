import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DDremindersOn,
  DDreminderNextOn,
  DDcalDayRows,
  DDcalRadarItems,
  DDcalSectionOf,
  DDcalInSection,
  DDcalFilterDay,
  DDcalQuickAdd,
  DDcalReschedule,
  DDcalToggleDone,
  DDremBoardTarget,
} from '../public/cal-reminders.js';
import { DDdueUrgency, DDdueDone, DDdueToggleDone } from '../public/deadlines.js';
import { DDtodoDueItems, DDtodoLists } from '../public/todos.js';
import { DDnormalizeLife } from '../public/life-board.js';

test('reminders come on their day, repeat, and are done one day at a time', () => {
  const list = [
    { id: 'once', date: '2026-11-17', title: 'Invoice', repeat: 'once' },
    { id: 'week', date: '2026-11-03', title: 'Plants', repeat: 'weekly', completedDates: ['2026-11-17'] },
    { id: 'alt', date: '2026-11-15', title: 'Stretch', repeat: 'alternate' },
  ];
  assert.deepEqual(DDremindersOn(list, '2026-11-17').map((r) => r.id), ['once', 'week', 'alt']);
  assert.equal(DDremindersOn(list, '2026-11-17').find((r) => r.id === 'week').done, true);
  assert.deepEqual(DDremindersOn(list, '2026-11-18').map((r) => r.id), []);
  assert.deepEqual(DDremindersOn(list, '2026-11-24').map((r) => r.id), ['week']);
});

test('monthly repeat clamps month-end dates gracefully in Gregorian and Persian calendars', () => {
  const greg = [{ id: 'rent', date: '2026-01-31', title: 'Rent', repeat: 'monthly' }];
  // Non-leap Feb 2026 -> clamps to Feb 28
  assert.equal(DDremindersOn(greg, '2026-01-31', 'gregory').length, 1);
  assert.equal(DDremindersOn(greg, '2026-02-27', 'gregory').length, 0);
  assert.equal(DDremindersOn(greg, '2026-02-28', 'gregory').length, 1);
  assert.equal(DDremindersOn(greg, '2026-03-31', 'gregory').length, 1);
  assert.equal(DDremindersOn(greg, '2026-04-30', 'gregory').length, 1);
  assert.equal(DDreminderNextOn(greg[0], '2026-02-01', 'gregory'), '2026-02-28');
  // Leap year Feb 2024 -> clamps to Feb 29 (not Feb 28)
  const leap = [{ id: 'leap', date: '2024-01-31', title: 'Rent', repeat: 'monthly' }];
  assert.equal(DDremindersOn(leap, '2024-02-28', 'gregory').length, 0);
  assert.equal(DDremindersOn(leap, '2024-02-29', 'gregory').length, 1);
  assert.equal(DDreminderNextOn(leap[0], '2024-02-01', 'gregory'), '2024-02-29');
  // Persian calendar: 2025-04-20 is 1404-01-31 (Farvardin 31).
  // Mehr (month 7) has 30 days -> 2025-10-22 is 1404-07-30; Esfand 1404 has 29 days -> 2026-03-20 is 1404-12-29.
  const persian = [{ id: 'fa-m', date: '2025-04-20', title: 'اجاره', repeat: 'monthly' }];
  assert.equal(DDremindersOn(persian, '2025-04-20', 'persian').length, 1);
  assert.equal(DDremindersOn(persian, '2025-10-21', 'persian').length, 0);
  assert.equal(DDremindersOn(persian, '2025-10-22', 'persian').length, 1);
  assert.equal(DDremindersOn(persian, '2026-03-19', 'persian').length, 0);
  assert.equal(DDremindersOn(persian, '2026-03-20', 'persian').length, 1);
  assert.equal(DDreminderNextOn(persian[0], '2026-03-01', 'persian'), '2026-03-20');
});

test('a day lists its reminders, then to-do tasks with a time; deadlines stay deadlines', () => {
  const due = [
    { id: 'todo:life:n1:1', type: 'todo', text: 'Call Sara', due: '2026-11-17', time: '14:30' },
    { id: 'todo:life:n1:0', type: 'todo', text: 'Email', due: '2026-11-17', time: '09:00' },
    { id: 'note', type: 'sticky', text: 'Print the zine', due: '2026-11-17' },
  ];
  const { rows, deadlines } = DDcalDayRows([{ id: 'r', title: 'Invoice', repeat: 'once' }], due, 'en', '2026-11-17');
  assert.deepEqual(rows.map((r) => [r.kind, r.time || '', r.title]), [['reminder', '', 'Invoice'], ['timed', '09:00', 'Email'], ['timed', '14:30', 'Call Sara']]);
  assert.deepEqual(deadlines.map((d) => [d.id, d.urgency]), [['note', 'imminent']]);
});

test('urgency classification and top radar strip separate overdue, imminent, future, and done', () => {
  const today = '2026-11-17';
  assert.equal(DDdueUrgency('2026-11-15', today, false), 'overdue');
  assert.equal(DDdueUrgency('2026-11-17', today, false), 'imminent');
  assert.equal(DDdueUrgency('2026-11-18', today, false), 'imminent');
  assert.equal(DDdueUrgency('2026-11-19', today, false), 'future');
  assert.equal(DDdueUrgency('2026-11-15', today, true), 'done');

  const dueItems = [
    { id: 'past', type: 'sticky', text: 'Late invoice', due: '2026-11-15' },
    { id: 'past-done', type: 'sticky', text: 'Finished', due: '2026-11-14', dueDone: true },
    { id: 'tod', type: 'sticky', text: 'Ship draft', due: '2026-11-17' },
    { id: 'tom', type: 'sticky', text: 'Review', due: '2026-11-18' },
    { id: 'later', type: 'sticky', text: 'Exhibition', due: '2026-11-25' },
  ];
  const radar = DDcalRadarItems(dueItems, today, 'en');
  assert.deepEqual(radar.overdue.map((x) => x.id), ['past']);
  assert.deepEqual(radar.imminent.map((x) => x.id), ['tod', 'tom']);
  assert.equal(radar.all.length, 3);
  assert.equal(DDcalRadarItems([dueItems[1], dueItems[4]], today, 'en').all.length, 0, 'radar hides when no overdue or imminent items exist');
});

test('quick filters filter by type and Board section (including nested subsections)', () => {
  const lifeItems = [
    { id: 'sec-a', type: 'section', parent: '', text: 'Client work' },
    { id: 'sec-a1', type: 'section', parent: 'sec-a', text: 'Book cover' },
    { id: 'sec-b', type: 'section', parent: '', text: 'Personal' },
  ];
  const rows = [
    { kind: 'reminder', id: 'r1', title: 'Rent' },
    { kind: 'timed', id: 'todo:life:t1:0', title: 'Call', time: '10:00', item: { id: 'todo:life:t1:0', type: 'todo', parent: 'sec-a1' } },
  ];
  const deadlines = [
    { id: 'n1', type: 'sticky', parent: 'sec-a1', text: 'Cover', due: '2026-11-17' },
    { id: 'n2', type: 'sticky', parent: 'sec-b', text: 'Sketch', due: '2026-11-17' },
  ];
  assert.equal(DDcalSectionOf(deadlines[0], lifeItems), 'sec-a1');
  assert.equal(DDcalInSection('sec-a1', 'sec-a', lifeItems), true);
  assert.equal(DDcalInSection('sec-b', 'sec-a', lifeItems), false);

  const onlyDeadlines = DDcalFilterDay({ rows, deadlines }, { type: 'deadlines', section: '' }, lifeItems);
  assert.equal(onlyDeadlines.rows.length, 0);
  assert.equal(onlyDeadlines.deadlines.length, 2);

  const onlyReminders = DDcalFilterDay({ rows, deadlines }, { type: 'reminders', section: '' }, lifeItems);
  assert.equal(onlyReminders.rows.length, 2);
  assert.equal(onlyReminders.deadlines.length, 0);

  const bySecA = DDcalFilterDay({ rows, deadlines }, { type: 'all', section: 'sec-a' }, lifeItems);
  assert.deepEqual(bySecA.deadlines.map((d) => d.id), ['n1']);
  assert.deepEqual(bySecA.rows.map((r) => r.id), ['todo:life:t1:0']);
});

test('quick-add creates a real Board sticky note with due, a monthly reminder, or a daily task', () => {
  const base = {
    setup: {
      lanes: [{ id: 'work' }],
      types: [{ id: 'other' }],
      reminders: [],
      life: { v: 2, items: [{ id: 'sec-1', type: 'section', parent: '', x: 0, y: 0, w: 500, h: 320, text: 'Studio', color: '#9DD6FF' }], links: [] },
    },
    days: {},
  };
  const addedDue = DDcalQuickAdd(base, { kind: 'deadline', date: '2026-11-20', title: 'Deliver print', sectionId: 'sec-1', id: 'dl-1' });
  const sticky = addedDue.data.setup.life.items.find((i) => i.id === 'dl-1');
  assert.equal(sticky.type, 'sticky');
  assert.equal(sticky.parent, 'sec-1');
  assert.equal(sticky.due, '2026-11-20');
  assert.equal(sticky.text, 'Deliver print');

  const addedRem = DDcalQuickAdd(addedDue.data, { kind: 'reminder', date: '2026-11-20', title: 'Pay rent', repeat: 'monthly', note: 'Bank app', id: 'rm-1' });
  const rem = addedRem.data.setup.reminders.find((r) => r.id === 'rm-1');
  assert.equal(rem.repeat, 'monthly');
  assert.equal(rem.note, 'Bank app');

  const addedTask = DDcalQuickAdd(addedRem.data, { kind: 'task', date: '2026-11-20', title: 'Mix ink', id: 'tk-1' });
  assert.equal(addedTask.data.days['2026-11-20'].blocks[0].name, 'Mix ink');
});

test('inline check-off and drag-reschedule sync back to Board, to-do lists, reminders, and Plan', () => {
  const base = {
    setup: {
      lanes: [{ id: 'work' }],
      types: [{ id: 'other' }],
      reminders: [{ id: 'r1', date: '2026-11-17', title: 'Rent', repeat: 'monthly', done: false }],
      life: {
        v: 2,
        items: [
          { id: 'sec', type: 'section', parent: '', x: 0, y: 0, w: 500, h: 300, text: 'Client', due: '2026-11-19' },
          { id: 'note', type: 'sticky', parent: 'sec', x: 20, y: 60, w: 200, h: 200, text: 'Final file', due: '2026-11-17' },
          { id: 'list', type: 'sticky', parent: 'sec', x: 240, y: 60, w: 200, h: 200, style: { todo: true }, text: '- [ ] Call printer 📅2026-11-17T14:30\n- [ ] Send proof 📅2026-11-18' },
        ],
        links: [],
      },
    },
    days: {
      '2026-11-17': { date: '2026-11-17', blocks: [{ id: 'b1', name: 'Sketch', done: false, subtasks: [] }], notes: [], bugs: [] },
    },
  };

  // Toggle Board sticky deadline done + survives DDnormalizeLife
  const doneBoard = DDcalToggleDone(base, { kind: 'due', id: 'note' }, '2026-11-17');
  assert.equal(DDdueDone(doneBoard.setup.life.items.find((i) => i.id === 'note')), true);
  assert.equal(DDnormalizeLife(doneBoard.setup.life).items.find((i) => i.id === 'note').dueDone, true, 'dueDone survives life normalization');
  assert.equal(DDdueDone(DDdueToggleDone(doneBoard.setup.life.items.find((i) => i.id === 'note'))), false);

  // Toggle to-do deadline in underlying Board note text
  const doneTodo = DDcalToggleDone(base, { kind: 'due', id: 'todo:life:list:1' }, '2026-11-18');
  assert.match(doneTodo.setup.life.items.find((i) => i.id === 'list').text, /- \[x\] Send proof 📅2026-11-18/);
  assert.equal(DDtodoDueItems(DDtodoLists(doneTodo), { includeDone: true }).find((x) => x.id === 'todo:life:list:1').done, true);

  // Toggle monthly reminder occurrence
  const doneRem = DDcalToggleDone(base, { kind: 'reminder', id: 'r1' }, '2026-11-17');
  assert.deepEqual(doneRem.setup.reminders[0].completedDates, ['2026-11-17']);

  // Drag-reschedule Board sticky, Board section, timed to-do (preserving time), reminder, and daily block
  let moved = DDcalReschedule(base, { kind: 'life', id: 'note', from: '2026-11-17' }, '2026-11-22');
  assert.equal(moved.setup.life.items.find((i) => i.id === 'note').due, '2026-11-22');
  moved = DDcalReschedule(moved, { kind: 'life', id: 'sec', from: '2026-11-19' }, '2026-11-25');
  assert.equal(moved.setup.life.items.find((i) => i.id === 'sec').due, '2026-11-25');
  moved = DDcalReschedule(moved, { kind: 'todo', id: 'todo:life:list:0', from: '2026-11-17' }, '2026-11-21');
  assert.match(moved.setup.life.items.find((i) => i.id === 'list').text, /- \[ \] Call printer 📅2026-11-21T14:30/, 'time is preserved on reschedule');
  moved = DDcalReschedule(moved, { kind: 'reminder', id: 'r1', from: '2026-11-17' }, '2026-11-24');
  assert.equal(moved.setup.reminders[0].date, '2026-11-24');
  moved = DDcalReschedule(moved, { kind: 'block', id: 'b1', from: '2026-11-17' }, '2026-11-18');
  assert.equal(moved.days['2026-11-17'].blocks.length, 0);
  assert.equal(moved.days['2026-11-18'].blocks[0].id, 'b1');
});

test('a to-do task or a Feed note opens where it lives on the Board', () => {
  assert.deepEqual(DDremBoardTarget({ id: 'todo:life:abc:2' }), { life: 'abc' });
  assert.deepEqual(DDremBoardTarget({ id: 'todo:2026-11-17:n5:0' }), { date: '2026-11-17', id: 'n5' });
  assert.deepEqual(DDremBoardTarget({ id: 'far-note' }), { life: 'far-note' });
  assert.equal(DDremBoardTarget({}), null);
});
