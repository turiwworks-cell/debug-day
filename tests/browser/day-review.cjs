const assert = require("node:assert/strict");
const { start, fixture } = require("./harness.cjs");
const { mkdirSync } = require("node:fs");
const path = require("node:path");
const screenshots = process.env.DD_QA_SCREENSHOTS || process.env.DEBUG_DAY_SCREENSHOTS;
if (screenshots) mkdirSync(screenshots, { recursive: true });
const shift = (date, amount) => {
  const d = new Date(date + "T12:00:00Z");
  d.setUTCDate(d.getUTCDate() + amount);
  return d.toISOString().slice(0, 10);
};
const read = (page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem("debug-day:v2")));

async function scenario(h, mobile, language) {
  const { context, page, errors } = await h.context(mobile),
    f = await fixture(page, h.origin),
    fa = language === "fa",
    t = (en, other) => (fa ? other : en);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const empty = shift(f.date, -2),
    yesterday = shift(f.date, -1),
    next = shift(f.date, 1),
    future = shift(f.date, 3);
  f.data.setup.preferences.language = language;
  f.data.setup.reminders = [
    {
      id: "weekly",
      date: f.last,
      title: "Weekly reminder",
      repeat: "weekly",
      done: false,
      type: "writing",
      lane: "work",
      min: 30,
      note: "",
    },
    {
      id: "monthly",
      date: f.date,
      title: "Studio rent",
      repeat: "monthly",
      done: false,
      type: "writing",
      lane: "work",
      min: 0,
      note: "",
    },
  ];
  f.data.setup.life = f.data.setup.life || { v: 2, items: [], links: [] };
  f.data.setup.life.items = [
    { id: "sec-client", type: "section", parent: "", x: 40, y: 60, w: 620, h: 380, text: "Client work", color: "#9DD6FF" },
    { id: "sec-art", type: "section", parent: "", x: 700, y: 60, w: 500, h: 380, text: "Personal art", color: "#FFC48A" },
    { id: "due-overdue", type: "sticky", parent: "sec-client", x: 30, y: 80, w: 200, h: 200, text: "Overdue invoice", color: "#FFE08A", due: yesterday },
    { id: "due-today", type: "sticky", parent: "sec-client", x: 250, y: 80, w: 200, h: 200, text: "Deliver cover", color: "#FFE08A", due: f.date },
    { id: "due-future", type: "sticky", parent: "sec-art", x: 30, y: 80, w: 200, h: 200, text: "Gallery submission", color: "#FFE08A", due: future },
    { id: "todo-list", type: "sticky", parent: "sec-client", x: 30, y: 300, w: 220, h: 160, color: "#FFFFFF", style: { todo: true }, text: "- [ ] Send proofs 📅" + next },
  ];
  f.data.days[f.last].journal = "Last week journal";
  f.data.days[f.date].mood = "🙂";
  f.data.days[f.date].canvas = {
    board4: {
      links: [{ id: "feeling-link", from: "bug:feeling", to: "b:writing", label: "made starting harder" }],
      layouts: { mindmap: { "bug:feeling": { x: 10, y: 20 }, "b:writing": { x: 200, y: 20 } } },
    },
  };
  await page.evaluate((f) => {
    localStorage.setItem("debug-day:v2", JSON.stringify(f.data));
    localStorage.removeItem("debug-day:calendar-view-mode");
    localStorage.setItem("debug-day:calendar-mode", JSON.stringify("month"));
  }, f);
  await page.reload();
  await page.waitForSelector(".views", { state: "attached" });
  const baseline = await read(page);
  const activate = (locator) => (mobile ? locator.tap() : locator.click());
  const nav = () => activate(page.locator('.views button[data-panel="calendar"]'));
  async function section(id) {
    await nav();
    await page.waitForSelector(`.dd-review-root[data-section="${id}"]`);
  }
  async function closeDrawer() {
    if (await page.locator('[data-day-drawer="open"]').count()) {
      await page.keyboard.press("Escape");
      await page.locator('[data-day-drawer="open"]').waitFor({ state: "detached" });
    }
  }
  async function openDay(date) {
    await closeDrawer();
    for (let i = 0; i < 14; i++) {
      const cell = page.locator(`[data-review-date="${date}"]`);
      if (await cell.count()) {
        await activate(cell);
        await page.locator('[data-day-drawer="open"]').waitFor();
        await page.waitForFunction(
          (d) => document.querySelector(".dd-review-day time")?.dateTime === d,
          date,
        );
        return;
      }
      const first = await page.locator("[data-review-date]").first().getAttribute("data-review-date");
      await activate(
        page.getByRole("button", {
          name: date < first ? t("Previous month", "ماه قبل") : t("Next month", "ماه بعد"),
          exact: true,
        }),
      );
    }
    throw Error("Date not reachable: " + date);
  }

  await section("day");
  await page.waitForSelector(".dd-review-calendar");
  assert.equal(await page.locator("[data-review-date]").count(), 42);
  assert.equal(await page.locator(".dd-review-sections").count(), 0, "no Stats tab");

  // 1. Default mode is Plan & Deadlines, full-width layout with Day Drawer closed initially.
  assert.equal(await page.locator('[data-cal-view-mode="plan"]').getAttribute("aria-pressed"), "true");
  assert.equal(await page.locator('[data-day-drawer="open"]').count(), 0, "Day Drawer starts closed");
  const todayCell = page.locator(`[data-review-date="${f.date}"]`);
  assert.equal(await todayCell.getAttribute("data-load"), null, "Plan mode Month cells have no load heatmap");
  assert.equal(await todayCell.locator(".dd-cal-meter").count(), 0, "Plan mode Month cells have no progress bar");
  assert.equal(await page.locator(".dd-cal-summary").count(), 0, "Plan mode hides Daily Report monthly summary");

  // 2. Urgency & type color coding in Plan & Deadlines Month view.
  if (!mobile) {
    assert.equal(await page.locator(`[data-review-date="${yesterday}"] [data-cal-open-id="due-overdue"]`).getAttribute("data-urgency"), "overdue");
    assert.equal(await todayCell.locator('[data-cal-open-id="due-today"]').getAttribute("data-urgency"), "imminent");
    assert.equal(await page.locator(`[data-review-date="${future}"] [data-cal-open-id="due-future"]`).getAttribute("data-urgency"), "future");
    assert.equal(await todayCell.locator('[data-cal-open-id="weekly"]').getAttribute("data-urgency"), "reminder");
  }

  // 3. Collapsible Top Radar Strip: appears because overdue + imminent deadlines exist; click jumps to date & opens Drawer.
  const radar = page.locator("[data-cal-radar]");
  await radar.waitFor();
  assert.equal(await radar.getAttribute("data-has-overdue"), "true");
  await activate(radar.locator("[data-cal-radar-toggle]"));
  await radar.locator('[data-cal-radar-item="due-overdue"]').waitFor();
  await activate(radar.locator('[data-cal-radar-item="due-overdue"]'));
  await page.locator('[data-day-drawer="open"]').waitFor();
  assert.equal(await page.locator(".dd-review-day time").getAttribute("dateTime"), yesterday);
  assert.equal(await page.locator('[data-drawer-deadline="due-overdue"]').count(), 1);
  // Close via close button.
  await activate(page.locator("[data-drawer-close]"));
  await page.locator('[data-day-drawer="open"]').waitFor({ state: "detached" });

  // 4. Quick Filter Bar (Deadlines only, Reminders only, Section filter, Reset).
  await activate(page.locator('[data-cal-filter-type="deadlines"]'));
  if (!mobile) assert.equal(await todayCell.locator('[data-cal-open="reminder"]').count(), 0);
  await activate(page.locator('[data-cal-filter-type="reminders"]'));
  if (!mobile) assert.equal(await todayCell.locator('[data-cal-open="due"]').count(), 0);
  await activate(page.locator('[data-cal-filter-type="all"]'));
  await activate(page.locator('[data-cal-filter-section="sec-art"]'));
  if (!mobile) {
    assert.equal(await todayCell.locator('[data-cal-open-id="due-today"]').count(), 0, "Client work deadline hidden under Personal art");
    assert.equal(await page.locator(`[data-review-date="${future}"] [data-cal-open-id="due-future"]`).count(), 1);
  }
  await activate(page.locator("[data-cal-filter-reset]"));
  assert.equal(await page.locator("[data-cal-filters-active]").count(), 0);

  if (screenshots && !mobile) {
    await page.screenshot({ path: path.join(screenshots, `calendar-plan-month-${language}.png`), fullPage: true });
  }

  // 5. Switch to Daily Report mode: shows load heatmap, meter, summary, mood, section bar, without full reminder/deadline list competition.
  await activate(page.locator('[data-cal-view-mode="report"]'));
  assert.equal(await page.locator('[data-cal-view-mode="report"]').getAttribute("aria-pressed"), "true");
  assert.match(await todayCell.getAttribute("data-load"), /^[1-4]$/);
  assert.equal(await todayCell.locator(".dd-cal-meter").count(), 1);
  assert.match(await page.locator(".dd-cal-summary").innerText(), /tasks done/);
  assert.equal(await todayCell.locator(".dd-cal-rems").count(), 0, "Daily Report Month cells stay calm without full deadline/reminder list competition");
  if (screenshots && !mobile) {
    await page.screenshot({ path: path.join(screenshots, `calendar-report-month-${language}.png`), fullPage: true });
  }

  // Switch back to Plan & Deadlines mode.
  await activate(page.locator('[data-cal-view-mode="plan"]'));
  assert.deepEqual(await read(page), baseline, "browsing modes, radar, and filters is read-only");

  // 6. Quick-Add (+) creating a real Board sticky note with `due` inside a section, verified on the Board.
  await activate(page.locator(`[data-cal-quick-add="${future}"]`));
  const quickPop = page.locator(`[data-quick-add-dialog="${future}"]`);
  await quickPop.waitFor();
  await quickPop.locator("[data-quick-title]").fill("Print exhibition poster");
  await quickPop.locator("[data-quick-section]").selectOption("sec-art");
  await activate(quickPop.locator("[data-quick-submit]"));
  await quickPop.waitFor({ state: "detached" });
  await page.waitForFunction(
    (d) => JSON.parse(localStorage.getItem("debug-day:v2")).setup.life.items.some((i) => i.text === "Print exhibition poster" && i.due === d && i.parent === "sec-art"),
    future,
  );
  // Verify the newly created sticky note exists on the Board!
  await activate(page.locator('.views button[data-panel="board"]'));
  const createdId = (await read(page)).setup.life.items.find((i) => i.text === "Print exhibition poster").id;
  await page.locator(`[data-board-id="life:${createdId}"]`).waitFor({ state: "attached" });
  await section("day");

  // 7. Inline check-off syncing back to Board (`dueDone: true`) and to-do list (`- [x]`).
  if (!mobile) {
    await page.locator(`[data-review-date="${yesterday}"] [data-cal-check="due:due-overdue"]`).click();
    await page.waitForFunction(() => JSON.parse(localStorage.getItem("debug-day:v2")).setup.life.items.find((i) => i.id === "due-overdue")?.dueDone === true);
    await page.locator(`[data-review-date="${next}"] [data-cal-check="due:todo:life:todo-list:0"]`).click();
    await page.waitForFunction(() => /- \[x\] Send proofs/.test(JSON.parse(localStorage.getItem("debug-day:v2")).setup.life.items.find((i) => i.id === "todo-list")?.text || ""));
  }

  // 8. Drag-and-drop rescheduling in Month view (desktop).
  if (!mobile) {
    const dragPill = page.locator(`[data-review-date="${future}"] [data-cal-open-id="due-future"]`);
    await dragPill.dragTo(page.locator(`[data-review-date="${next}"]`));
    await page.waitForFunction((d) => JSON.parse(localStorage.getItem("debug-day:v2")).setup.life.items.find((i) => i.id === "due-future")?.due === d, next);
  }

  // 9. Day Drawer: tasks toggle, reminders (including monthly repeat).
  await openDay(f.date);
  if (screenshots && !mobile) {
    await page.screenshot({ path: path.join(screenshots, `calendar-day-drawer-${language}.png`), fullPage: true });
  }
  const task = page.locator('[data-review-task="writing"]');
  await activate(task.getByRole("button", { name: t("Toggle task: ", "تغییر وضعیت کار: ") + "Portfolio writing", exact: true }));
  let data = await read(page);
  assert.equal(data.days[f.date].blocks[0].done, true);
  await activate(task.getByRole("button", { name: t("Toggle task: ", "تغییر وضعیت کار: ") + "Portfolio writing", exact: true }));

  // Open monthly reminder in Day Drawer & verify monthly repeat is selected.
  const monthlyOpen = page.locator('.dd-review-reminder[data-reminder-id="monthly"] .dd-rem-open');
  await activate(monthlyOpen);
  const monthlyDetail = page.locator('.dd-review-reminder[data-reminder-id="monthly"] .dd-rem-detail');
  await monthlyDetail.waitFor();
  assert.equal(await monthlyDetail.locator('[data-rem-repeat="monthly"]').getAttribute("aria-checked"), "true");
  await activate(monthlyDetail.locator("[data-rem-done]"));
  await monthlyDetail.waitFor({ state: "detached" });

  // Schedule weekly reminder as a task in the Engine & verify occurrence completion survives reload.
  const reminder = page.locator(".dd-review-reminder").filter({ hasText: "Weekly reminder" });
  await activate(reminder.getByRole("button", { name: t("Make a task in the Engine", "تبدیل به کار در انجین"), exact: true }));
  await page.waitForFunction((d) => JSON.parse(localStorage.getItem("debug-day:v2")).days[d].blocks.some((b) => b.name === "Weekly reminder"), f.date);
  await page.reload();
  await page.waitForSelector(".views", { state: "attached" });
  await section("day");
  await openDay(f.date);
  assert.equal(await reminder.getByRole("button", { name: t("Make a task in the Engine", "تبدیل به کار در انجین"), exact: true }).count(), 0, "Occurrence completion survives reload");

  // 10. Persian / Gregorian calendar switcher persists across reload.
  await closeDrawer();
  await activate(page.locator(`.dd-review-system [data-calendar-system="${fa ? "gregory" : "persian"}"]`));
  await page.reload();
  await page.waitForSelector(".views", { state: "attached" });
  await section("day");
  assert.equal(await page.locator('.dd-review-system [aria-checked="true"]').getAttribute("data-calendar-system"), fa ? "gregory" : "persian");
  await activate(page.locator(`.dd-review-system [data-calendar-system="${fa ? "persian" : "gregory"}"]`));

  // 11. No horizontal overflow on desktop or mobile.
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true);
  assert.deepEqual(errors, [], "No runtime errors");
  await context.close();
  console.log(`Day review scenarios passed: ${language} ${mobile ? "phone" : "desktop"}`);
}

(async () => {
  const h = await start();
  try {
    for (const language of ["en"])
      for (const mobile of [false, true]) await scenario(h, mobile, language);
  } finally {
    await h.stop();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
