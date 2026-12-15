import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { PLAN_END, PLAN_START, addDays, chicagoToday, daysUntil, formatLong, weekdayShort } from "./dates";
import { safeHttpUrl } from "./links";
import { buildDashboard, withMilestoneChecked, withTaskChecked, type SeedState } from "./model";
import { SEED_TASKS, WEEKS } from "./plan";
import { parseHref, parseNote, parseTaskFields } from "./validate";

const HREFS: Record<string, string | null> = {
  "w1-2026-12-15": "https://www.asimplemodel.com/resources/course-curriculum/learn-excel",
  "w1-2026-12-16": "https://www.asimplemodel.com/resources/course-curriculum/learn-excel",
  "w1-2026-12-17": "https://www.asimplemodel.com/resources/course-curriculum/learn-excel",
  "w1-2026-12-18": "https://www.asimplemodel.com/financial-curriculum/financial-modeling",
  "w1-2026-12-19": "https://tvmcalcs.com/ti/tibaiiplus/ti-baii-plus-tutorial-part-i/",
  "w2-2026-12-21": "https://www.asimplemodel.com/financial-curriculum/financial-modeling",
  "w2-2026-12-22": "https://www.sec.gov/edgar/search/",
  "w2-2026-12-23": "https://corporatefinanceinstitute.com/resources/financial-modeling/link-the-3-financial-statements-cfi-webinar/",
  "w2-2026-12-26": "https://www.asimplemodel.com/financial-curriculum/financial-modeling/integrating-statements",
  "w3-2026-12-28": "https://www.asimplemodel.com/financial-curriculum/financial-modeling/integrating-statements",
  "w3-2026-12-29": "https://www.asimplemodel.com/financial-curriculum/financial-modeling/integrating-statements",
  "w3-2026-12-30": "https://mergersandinquisitions.com/3-statement-model/",
  "w3-2026-12-31": "https://www.asimplemodel.com/financial-curriculum/financial-modeling",
  "w3-2027-01-02": "https://pages.stern.nyu.edu/~adamodar/New_Home_Page/webcastvalonline.htm",
  "w4-2027-01-04": "https://pages.stern.nyu.edu/adamodar/New_Home_Page/data.html",
  "w4-2027-01-05": "https://macabacus.com/learn/excel-templates-discounted-cash-flow",
  "w4-2027-01-06": "https://models.adventuresincre.com/tutorials/all-in-one",
  "w4-2027-01-07": "https://www.adventuresincre.com/library-real-estate-excel-models/",
  "w4-2027-01-08": "https://www.khanacademy.org/math/statistics-probability",
  "w4-2027-01-09": "https://www.khanacademy.org/economics-finance-domain/macroeconomics",
  "w5-2027-01-11": "https://breakingintowallstreet.com/kb/leveraged-buyouts-and-lbo-models/paper-lbo-example/",
  "w5-2027-01-12": "https://breakingintowallstreet.com/kb/leveraged-buyouts-and-lbo-models/simple-lbo-model-excel/",
  "w5-2027-01-13": null,
  "w5-2027-01-14": null,
  "w5-2027-01-16": null,
};

const DONE = [
  "You finished Excel for Models and can explain, in one minute, how net income, cash and the balance sheet connect.",
  "Three years of clean historicals for your company are in one workbook, and the balance sheet balances every year.",
  "A five-year 3-statement model on a real public company, with a balance check that reads zero in every year.",
  "A DCF with a sensitivity table on your company, plus one real estate acquisition model whose levered IRR you can explain.",
  "You have done one paper LBO, every syllabus date is in your calendar, and both online classes have a standing weekly block.",
];

function checked(ids: string[], extra: Partial<SeedState> = {}): SeedState[] {
  return ids.map((taskId) => ({
    checked: true,
    note: "",
    title: null,
    taskDate: null,
    minutes: null,
    minutesCustom: false,
    href: null,
    hrefCustom: false,
    deleted: false,
    ...extra,
    taskId,
  }));
}

function dash(today: string, ids: string[] = [], seeds: SeedState[] = checked(ids)) {
  return buildDashboard({ name: "Eliza Eldridge", today, seeds, custom: [], milestones: [] });
}

describe("plan content", () => {
  it("covers the break without gaps and keeps every source task", () => {
    assert.equal(SEED_TASKS.length, 25);
    assert.equal(WEEKS.length, 5);
    assert.deepEqual(WEEKS.map((week) => week.done), DONE);
    assert.equal(WEEKS[1].off, "Thu Dec 24 and Fri Dec 25 are off. Enjoy the day with your family.");
    assert.equal(WEEKS[2].off, "Fri Jan 1 is off.");
    assert.equal(WEEKS[0].off, null);
    let cursor = PLAN_START;
    for (const week of WEEKS) {
      assert.equal(week.heading, `Week ${week.n}: ${week.theme}`);
      assert.equal(week.start, cursor);
      for (const task of week.tasks) {
        assert.equal(task.week, week.n);
        assert.ok(task.date >= week.start && task.date <= week.end);
        assert.equal(task.id, `w${week.n}-${task.date}`);
        assert.equal(weekdayShort(task.date), task.meta.slice(0, 3));
        assert.equal(task.optional, task.title.startsWith("Optional:"));
        assert.equal(task.href, HREFS[task.id]);
        assert.equal(safeHttpUrl(task.href), task.href);
      }
      cursor = addDays(week.end, 1);
    }
    assert.equal(cursor, addDays(PLAN_END, 1));
    assert.equal(new Set(SEED_TASKS.map((task) => task.id)).size, 25);
    assert.equal(SEED_TASKS.filter((task) => task.optional).length, 5);
    assert.equal(SEED_TASKS.filter((task) => task.href === null).map((task) => task.id).join(","), "w5-2027-01-13,w5-2027-01-14,w5-2027-01-16");
  });
});

describe("central time", () => {
  it("uses the Chicago calendar date", () => {
    assert.equal(chicagoToday(new Date("2026-12-15T05:59:00Z")), "2026-12-14");
    assert.equal(chicagoToday(new Date("2026-12-15T06:00:00Z")), "2026-12-15");
    assert.equal(chicagoToday(new Date("2027-01-14T05:59:00Z")), "2027-01-13");
    assert.equal(chicagoToday(new Date("2027-01-14T06:00:00Z")), "2027-01-14");
    assert.equal(daysUntil("2026-12-15", "2027-01-14"), 30);
    assert.equal(formatLong("2026-12-15"), "Tuesday, December 15");
    assert.equal(weekdayShort("2027-01-14"), "Thu");
  });
});

describe("dashboard", () => {
  it("opens on the first task with nothing overdue", () => {
    const view = dash("2026-12-15");
    assert.equal(view.viewerFirstName, "Eliza");
    assert.equal(view.todayTasks.map((task) => task.title).join("|"), "Excel for Models: lessons 1 to 4");
    assert.equal(view.todayTasks[0].meta, "Tue · 1 hr");
    assert.equal(view.todayTasks[0].linkLabel, "A Simple Model");
    assert.equal(view.overdueGroups.length, 0);
    assert.equal(view.streak, 0);
    assert.equal(view.progress.total, 30);
    assert.equal(view.progress.done, 0);
    assert.equal(view.countdown.days, 30);
    assert.equal(view.todayMessage, "One thing for today.");
    assert.equal(view.currentWeek?.n, 1);
  });

  it("counts a finished task toward today, the week, and the streak", () => {
    const view = withTaskChecked(dash("2026-12-15"), "w1-2026-12-15", true);
    assert.equal(view.streak, 1);
    assert.equal(view.streakHint, "That includes today.");
    assert.equal(view.progress.done, 1);
    assert.equal(view.progress.percent, 3);
    assert.equal(view.weeks[0].progress.done, 1);
    assert.equal(view.weeks[0].progress.total, 6);
    assert.equal(view.weeks[0].progress.percent, 17);
    assert.equal(view.todayMessage, "That's everything for today.");
  });

  it("surfaces earlier open tasks and keeps the streak across rest days", () => {
    const missed = dash("2026-12-17", ["w1-2026-12-16"]);
    assert.deepEqual(missed.overdueGroups.map((group) => group.tasks.map((task) => task.id)), [["w1-2026-12-15"]]);
    assert.equal(missed.streak, 1);

    const caughtUp = dash("2026-12-17", ["w1-2026-12-15", "w1-2026-12-16"]);
    assert.equal(caughtUp.overdueGroups.length, 0);
    assert.equal(caughtUp.streak, 2);

    const throughFriday = dash("2026-12-20", ["w1-2026-12-15", "w1-2026-12-16", "w1-2026-12-17", "w1-2026-12-18"]);
    assert.equal(throughFriday.streak, 4);
    assert.equal(throughFriday.streakHint, "Nothing required today. Your streak holds.");

    const withSaturday = dash("2026-12-20", ["w1-2026-12-15", "w1-2026-12-16", "w1-2026-12-17", "w1-2026-12-18", "w1-2026-12-19"]);
    assert.equal(withSaturday.streak, 5);

    const afterChristmas = dash("2026-12-26", ["w2-2026-12-21", "w2-2026-12-22", "w2-2026-12-23"]);
    assert.equal(afterChristmas.streak, 3);
    assert.equal(afterChristmas.todayTasks[0].id, "w2-2026-12-26");
  });

  it("breaks the streak once a required day passes unfinished", () => {
    const view = dash("2026-12-17", ["w1-2026-12-15"]);
    assert.equal(view.streak, 0);
  });

  it("counts milestones, custom tasks, edits, and removals", () => {
    const base = dash("2026-12-15");
    const milestone = withMilestoneChecked(base, 1, true);
    assert.equal(milestone.weeks[0].progress.done, 1);
    assert.equal(milestone.progress.done, 1);

    const edited = buildDashboard({
      name: "Eliza Eldridge",
      today: "2026-12-15",
      seeds: [
        {
          taskId: "w1-2026-12-19",
          checked: false,
          note: "Bring the calculator.",
          title: "Renamed optional",
          taskDate: "2026-12-22",
          minutes: 45,
          minutesCustom: true,
          href: "",
          hrefCustom: true,
          deleted: false,
        },
        {
          taskId: "w1-2026-12-15",
          checked: false,
          note: "",
          title: null,
          taskDate: null,
          minutes: null,
          minutesCustom: false,
          href: null,
          hrefCustom: false,
          deleted: true,
        },
      ],
      custom: [
        {
          id: "c-12345678-1234-1234-1234-123456789abc",
          date: "2026-12-15",
          title: "Skim yesterday's shortcuts",
          minutes: 20,
          href: "https://www.khanacademy.org/math/statistics-probability",
          note: "Quiet review.",
          checked: false,
          createdAt: "2026-12-15T18:00:00.000Z",
        },
      ],
      milestones: [],
    });
    assert.equal(edited.todayTasks.some((task) => task.id === "w1-2026-12-15"), false);
    assert.equal(edited.todayTasks[0].title, "Skim yesterday's shortcuts");
    assert.equal(edited.todayTasks[0].linkLabel, "Khan Academy");
    assert.equal(edited.todayTasks[0].meta, "Tue · 20 min");
    const moved = edited.weeks[1].tasks.find((task) => task.id === "w1-2026-12-19");
    assert.ok(moved);
    assert.equal(moved.optional, true);
    assert.equal(moved.title, "Renamed optional");
    assert.equal(moved.href, null);
    assert.equal(moved.meta, "Tue · 45 min");
    assert.equal(moved.note, "Bring the calculator.");
    assert.equal(edited.progress.total, 30);
  });
});

describe("validation", () => {
  it("rejects unsafe links and dates outside the break", () => {
    assert.equal(parseHref("javascript:alert(1)").ok, false);
    assert.equal(parseHref("https://example.com").ok, true);
    assert.equal(parseHref("").ok, true);
    const bad = parseTaskFields({ title: "Read", date: "2027-02-01", minutes: 30, href: "", note: "" });
    assert.equal(bad.ok, false);
    assert.equal(parseNote("x".repeat(401)).ok, false);
    const good = parseTaskFields({ title: "  Read notes  ", date: "2026-12-24", minutes: "", href: " https://www.sec.gov/edgar/search/ ", note: " hi " });
    assert.equal(good.ok, true);
    if (good.ok) {
      assert.equal(good.value.title, "Read notes");
      assert.equal(good.value.href, "https://www.sec.gov/edgar/search/");
      assert.equal(good.value.note, "hi");
      assert.equal(good.value.minutes, null);
    }
  });
});
