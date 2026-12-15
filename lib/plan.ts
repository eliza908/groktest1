export type SeedTask = {
  id: string;
  week: number;
  date: string;
  title: string;
  meta: string;
  minutes: number;
  href: string | null;
  optional: boolean;
};

export type SeedWeek = {
  n: number;
  theme: string;
  heading: string;
  caption: string;
  intro: string;
  off: string | null;
  start: string;
  end: string;
  done: string;
  tasks: SeedTask[];
};

const ASM_EXCEL = "https://www.asimplemodel.com/resources/course-curriculum/learn-excel";
const ASM = "https://www.asimplemodel.com/financial-curriculum/financial-modeling";
const ASM_INTEG = "https://www.asimplemodel.com/financial-curriculum/financial-modeling/integrating-statements";
const EDGAR = "https://www.sec.gov/edgar/search/";
const CFI_WEBINAR =
  "https://corporatefinanceinstitute.com/resources/financial-modeling/link-the-3-financial-statements-cfi-webinar/";
const MI3 = "https://mergersandinquisitions.com/3-statement-model/";
const DAM_CLASS = "https://pages.stern.nyu.edu/~adamodar/New_Home_Page/webcastvalonline.htm";
const DAM_DATA = "https://pages.stern.nyu.edu/adamodar/New_Home_Page/data.html";
const MAC_DCF = "https://macabacus.com/learn/excel-templates-discounted-cash-flow";
const ACRE = "https://models.adventuresincre.com/tutorials/all-in-one";
const ACRE_LIB = "https://www.adventuresincre.com/library-real-estate-excel-models/";
const KHAN_STATS = "https://www.khanacademy.org/math/statistics-probability";
const KHAN_MACRO = "https://www.khanacademy.org/economics-finance-domain/macroeconomics";
const TVM = "https://tvmcalcs.com/ti/tibaiiplus/ti-baii-plus-tutorial-part-i/";
const PAPER = "https://breakingintowallstreet.com/kb/leveraged-buyouts-and-lbo-models/paper-lbo-example/";
const SIMPLE_LBO = "https://breakingintowallstreet.com/kb/leveraged-buyouts-and-lbo-models/simple-lbo-model-excel/";

function task(
  week: number,
  date: string,
  title: string,
  meta: string,
  minutes: number,
  href: string | null,
): SeedTask {
  return {
    id: `w${week}-${date}`,
    week,
    date,
    title,
    meta,
    minutes,
    href,
    optional: title.startsWith("Optional:"),
  };
}

export const WEEKS: SeedWeek[] = [
  {
    n: 1,
    theme: "Excel and the language of the statements",
    heading: "Week 1: Excel and the language of the statements",
    caption: "Tue Dec 15 to Sun Dec 20",
    intro: "Get fast in Excel and see how the three statements connect. This is the foundation for everything after it.",
    off: null,
    start: "2026-12-15",
    end: "2026-12-20",
    done: "You finished Excel for Models and can explain, in one minute, how net income, cash and the balance sheet connect.",
    tasks: [
      task(1, "2026-12-15", "Excel for Models: lessons 1 to 4", "Tue · 1 hr", 60, ASM_EXCEL),
      task(
        1,
        "2026-12-16",
        "Excel for Models: lessons 5 to 8, then jot down 10 keyboard shortcuts you will use daily",
        "Wed · 1.5 hrs",
        90,
        ASM_EXCEL,
      ),
      task(1, "2026-12-17", "Excel for Models: lessons 9 to 12", "Thu · 1.5 hrs", 90, ASM_EXCEL),
      task(1, "2026-12-18", "Introduction to Financial Statements: lessons 1 to 5", "Fri · 1.5 hrs", 90, ASM),
      task(
        1,
        "2026-12-19",
        "Optional: BA II Plus time value of money, solve five PV and FV problems",
        "Sat · 30 min",
        30,
        TVM,
      ),
    ],
  },
  {
    n: 2,
    theme: "Statements refresh and your company's numbers",
    heading: "Week 2: Statements refresh and your company's numbers",
    caption: "Mon Dec 21 to Sun Dec 27 · Christmas week, kept light",
    intro: "A short week on purpose. You finish the statements basics and load real numbers for the company you will model.",
    off: "Thu Dec 24 and Fri Dec 25 are off. Enjoy the day with your family.",
    start: "2026-12-21",
    end: "2026-12-27",
    done: "Three years of clean historicals for your company are in one workbook, and the balance sheet balances every year.",
    tasks: [
      task(2, "2026-12-21", "Introduction to Financial Statements: lessons 6 to 10", "Mon · 1 hr", 60, ASM),
      task(
        2,
        "2026-12-22",
        "Enter three years of income statement, balance sheet and cash flow from the company's latest 10-K (hardcodes in blue)",
        "Tue · 1.5 hrs",
        90,
        EDGAR,
      ),
      task(
        2,
        "2026-12-23",
        "Watch the CFI webinar on linking the statements, then open its free template to see how it is laid out",
        "Wed · 1 hr",
        60,
        CFI_WEBINAR,
      ),
      task(
        2,
        "2026-12-26",
        "Optional: peek at the Integrating Financial Statements lesson 1",
        "Sat · 30 min",
        30,
        ASM_INTEG,
      ),
    ],
  },
  {
    n: 3,
    theme: "Build the 3-statement model, then start the DCF",
    heading: "Week 3: Build the 3-statement model, then start the DCF",
    caption: "Mon Dec 28 to Sun Jan 3 · light on New Year's Eve, off New Year's Day",
    intro: "This is the big build week. By Wednesday you have a model that projects five years and balances.",
    off: "Fri Jan 1 is off.",
    start: "2026-12-28",
    end: "2027-01-03",
    done: "A five-year 3-statement model on a real public company, with a balance check that reads zero in every year.",
    tasks: [
      task(3, "2026-12-28", "Forecast revenue and the income statement", "Mon · 1.5 hrs", 90, ASM_INTEG),
      task(
        3,
        "2026-12-29",
        "Forecast the balance sheet and cash flow, with debt and PP&E schedules",
        "Tue · 1.5 hrs",
        90,
        ASM_INTEG,
      ),
      task(
        3,
        "2026-12-30",
        "Link everything, get the balance check to zero, then compare your layout to the 3-statement guide",
        "Wed · 1.5 hrs",
        90,
        MI3,
      ),
      task(3, "2026-12-31", "DCF series: first two lessons", "Thu · 1 hr", 60, ASM),
      task(
        3,
        "2027-01-02",
        "Optional: Damodaran session 3, the risk-free rate (for FIN 3830 and your DCF)",
        "Sat · 30 min",
        30,
        DAM_CLASS,
      ),
    ],
  },
  {
    n: 4,
    theme: "Finish the DCF, then build a real estate pro forma",
    heading: "Week 4: Finish the DCF, then build a real estate pro forma",
    caption: "Mon Jan 4 to Sun Jan 10",
    intro: "Two valuation styles in one week. The DCF is for companies; the pro forma is how real estate deals get underwritten.",
    off: null,
    start: "2027-01-04",
    end: "2027-01-10",
    done: "A DCF with a sensitivity table on your company, plus one real estate acquisition model whose levered IRR you can explain.",
    tasks: [
      task(
        4,
        "2027-01-04",
        "Finish the DCF: terminal value, discount rate, equity value. Pull beta and market data from Damodaran's free datasets",
        "Mon · 1.5 hrs",
        90,
        DAM_DATA,
      ),
      task(
        4,
        "2027-01-05",
        "Add a sensitivity table, then compare your setup with the free Macabacus DCF template",
        "Tue · 1 hr",
        60,
        MAC_DCF,
      ),
      task(
        4,
        "2027-01-06",
        "Download the free A.CRE All-in-One model and watch its getting started and underwriting tutorials",
        "Wed · 1.5 hrs",
        90,
        ACRE,
      ),
      task(
        4,
        "2027-01-07",
        "Fill in the model for one property with realistic assumptions, using a deal from your real estate work if you are allowed to share it, or a public listing",
        "Thu · 1.5 hrs",
        90,
        ACRE_LIB,
      ),
      task(
        4,
        "2027-01-08",
        "Read the outputs (cap rate, levered IRR, equity multiple), then 45 minutes on stats basics for DS 3620",
        "Fri · 2 hrs",
        120,
        KHAN_STATS,
      ),
      task(
        4,
        "2027-01-09",
        "Optional: BA II Plus drills (NPV, IRR, bond price), then a Khan Academy macro preview for ECON 3820",
        "Sat · 45 min",
        45,
        KHAN_MACRO,
      ),
    ],
  },
  {
    n: 5,
    theme: "Intro LBO, syllabi, and your weekly routine",
    heading: "Week 5: Intro LBO, syllabi, and your weekly routine",
    caption: "Mon Jan 11 to Sun Jan 17 · classes begin Thu Jan 14",
    intro:
      "Wrap up the modeling with a paper LBO, then switch to spring mode. Thursday is a long class day, so the study work lands Monday to Wednesday.",
    off: null,
    start: "2027-01-11",
    end: "2027-01-17",
    done: "You have done one paper LBO, every syllabus date is in your calendar, and both online classes have a standing weekly block.",
    tasks: [
      task(
        5,
        "2027-01-11",
        "Read the paper LBO example, then do it by hand with the numbers on the page",
        "Mon · 1.5 hrs",
        90,
        PAPER,
      ),
      task(
        5,
        "2027-01-12",
        "Skim the simple LBO tutorial (or the Macabacus one) to see the same logic in Excel, then write a one-page summary of your 3-statement and DCF model",
        "Tue · 1.5 hrs",
        90,
        SIMPLE_LBO,
      ),
      task(
        5,
        "2027-01-13",
        "Open every syllabus that is posted and put each exam, project and due date in your calendar. Block a weekly time for BMGT 3720 and ECON 3820",
        "Wed · 1 hr",
        60,
        null,
      ),
      task(5, "2027-01-14", "Check your BA II Plus works and is in your bag. Then just go to class", "Thu · 10 min", 10, null),
      task(5, "2027-01-16", "Optional: practice a two-minute walkthrough of your model out loud", "Sat · 30 min", 30, null),
    ],
  },
];

export const SEED_TASKS: SeedTask[] = WEEKS.flatMap((week) => week.tasks);

export function findSeed(id: string): SeedTask | undefined {
  return SEED_TASKS.find((task) => task.id === id);
}

export function weekForDate(date: string): SeedWeek | undefined {
  return WEEKS.find((week) => date >= week.start && date <= week.end);
}
