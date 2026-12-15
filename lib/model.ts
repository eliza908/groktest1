import { CLASSES_START, OFF_DATES, PLAN_END, PLAN_START, addDays, daysUntil, eachDate, formatLong, formatMinutes, formatShort, weekdayShort } from "./dates";
import { linkLabel, safeHttpUrl } from "./links";
import { SEED_TASKS, WEEKS, findSeed, weekForDate, type SeedWeek } from "./plan";

export type Progress = { done: number; total: number; percent: number };

export type TaskView = {
  id: string;
  week: number;
  date: string;
  dateLabel: string;
  title: string;
  meta: string;
  minutes: number | null;
  href: string | null;
  linkLabel: string | null;
  note: string;
  checked: boolean;
  optional: boolean;
  custom: boolean;
};

export type DateOption = { date: string; label: string; off: boolean };

export type WeekView = {
  n: number;
  heading: string;
  theme: string;
  caption: string;
  intro: string;
  off: string | null;
  start: string;
  end: string;
  current: boolean;
  done: string;
  milestoneChecked: boolean;
  progress: Progress;
  tasks: TaskView[];
  dates: DateOption[];
};

export type OverdueGroup = { date: string; label: string; tasks: TaskView[] };

export type Countdown = {
  days: number;
  numberLabel: string;
  unit: string;
  line: string;
  sentence: string;
};

export type Dashboard = {
  viewerFirstName: string;
  today: string;
  todayLabel: string;
  countdown: Countdown;
  streak: number;
  streakLabel: string;
  streakHint: string;
  progress: Progress;
  weeks: WeekView[];
  todayTasks: TaskView[];
  overdueGroups: OverdueGroup[];
  todayMessage: string;
  currentWeek: { n: number; theme: string; progress: Progress } | null;
};

export type SeedState = {
  taskId: string;
  checked: boolean;
  note: string;
  title: string | null;
  taskDate: string | null;
  minutes: number | null;
  minutesCustom: boolean;
  href: string | null;
  hrefCustom: boolean;
  deleted: boolean;
};

export type CustomState = {
  id: string;
  date: string;
  title: string;
  minutes: number | null;
  href: string | null;
  note: string;
  checked: boolean;
  createdAt: string;
};

function progressOf(done: number, total: number): Progress {
  return { done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
}

export function firstName(name: string): string {
  const cleaned = name.trim();
  if (!cleaned) return "";
  return cleaned.split(/\s+/)[0] ?? "";
}

export function countdownFor(today: string): Countdown {
  const days = daysUntil(today, CLASSES_START);
  if (days > 1) {
    return {
      days,
      numberLabel: String(days),
      unit: "days to class",
      line: "Spring classes start Thu, Jan 14",
      sentence: `${days} days until spring classes on Thursday, January 14.`,
    };
  }
  if (days === 1) {
    return {
      days,
      numberLabel: "1",
      unit: "day to class",
      line: "Spring classes start tomorrow",
      sentence: "Spring classes start tomorrow, Thursday, January 14.",
    };
  }
  if (days === 0) {
    return {
      days,
      numberLabel: "Today",
      unit: "classes start",
      line: "Spring classes start today",
      sentence: "Spring classes start today.",
    };
  }
  return {
    days,
    numberLabel: "Now",
    unit: "in class",
    line: "Spring classes started Thu, Jan 14",
    sentence: "Spring classes started Thursday, January 14.",
  };
}

function taskMeta(date: string, minutes: number | null, original: string | null): string {
  if (original) return original;
  const day = weekdayShort(date);
  if (minutes == null) return day;
  return `${day} · ${formatMinutes(minutes)}`;
}

function viewFromSeed(seedId: string, state: SeedState | undefined): TaskView | null {
  const seed = findSeed(seedId);
  if (!seed || state?.deleted) return null;
  const date = state?.taskDate && state.taskDate !== seed.date ? state.taskDate : seed.date;
  const week = weekForDate(date);
  if (!week) return null;
  const minutes = state?.minutesCustom ? state.minutes : seed.minutes;
  const scheduleCustom = Boolean(state?.minutesCustom) || date !== seed.date;
  const href = state?.hrefCustom ? safeHttpUrl(state.href) : seed.href;
  const title = state?.title?.trim() ? state.title.trim() : seed.title;
  return {
    id: seed.id,
    week: week.n,
    date,
    dateLabel: formatShort(date),
    title,
    meta: taskMeta(date, minutes, scheduleCustom ? null : seed.meta),
    minutes,
    href,
    linkLabel: href ? linkLabel(href) : null,
    note: state?.note ?? "",
    checked: state?.checked ?? false,
    optional: seed.optional,
    custom: false,
  };
}

function viewFromCustom(task: CustomState): TaskView | null {
  const week = weekForDate(task.date);
  if (!week) return null;
  const href = safeHttpUrl(task.href);
  return {
    id: task.id,
    week: week.n,
    date: task.date,
    dateLabel: formatShort(task.date),
    title: task.title,
    meta: taskMeta(task.date, task.minutes, null),
    minutes: task.minutes,
    href,
    linkLabel: href ? linkLabel(href) : null,
    note: task.note,
    checked: task.checked,
    optional: false,
    custom: true,
  };
}

function dateOptions(week: SeedWeek): DateOption[] {
  return eachDate(week.start, week.end).map((date) => ({
    date,
    label: OFF_DATES.has(date) ? `${formatShort(date)} · off` : formatShort(date),
    off: OFF_DATES.has(date),
  }));
}

type DayStatus = "empty" | "done" | "miss";

function dayStatus(tasks: TaskView[]): DayStatus {
  if (tasks.length === 0) return "empty";
  if (tasks.some((task) => task.checked)) return "done";
  if (tasks.some((task) => !task.optional)) return "miss";
  return "empty";
}

export function computeStreak(tasks: TaskView[], today: string): { days: number; todayStatus: DayStatus } {
  const byDate = new Map<string, TaskView[]>();
  for (const task of tasks) {
    const list = byDate.get(task.date) ?? [];
    list.push(task);
    byDate.set(task.date, list);
  }
  const status = (date: string) => dayStatus(byDate.get(date) ?? []);
  const todayStatus = today >= PLAN_START && today <= PLAN_END ? status(today) : "empty";
  if (today < PLAN_START) return { days: 0, todayStatus };
  let cursor = today > PLAN_END ? PLAN_END : today;
  let days = 0;
  while (cursor >= PLAN_START) {
    const current = status(cursor);
    if (current === "done") days += 1;
    else if (current === "miss" && cursor !== today) break;
    cursor = addDays(cursor, -1);
  }
  return { days, todayStatus };
}

function streakCopy(days: number, todayStatus: DayStatus): { label: string; hint: string } {
  const label = days === 0 ? "No streak yet" : days === 1 ? "1-day streak" : `${days}-day streak`;
  if (days > 0 && todayStatus === "done") return { label, hint: "That includes today." };
  if (days === 0) return { label, hint: "Finish one task to start a streak." };
  if (todayStatus === "empty") return { label, hint: "Nothing required today. Your streak holds." };
  return { label, hint: "Finish one today to keep it." };
}

function messageFor(todayTasks: TaskView[], overdueCount: number): string {
  if (todayTasks.length === 0 && overdueCount === 0) return "Nothing scheduled today. A quiet day is part of this plan.";
  if (todayTasks.length === 0) return "Nothing new today. Earlier tasks are below if you want them.";
  if (todayTasks.every((task) => task.checked)) return "That's everything for today.";
  const open = todayTasks.filter((task) => !task.checked).length;
  if (open === todayTasks.length) return todayTasks.length === 1 ? "One thing for today." : `${todayTasks.length} things for today.`;
  return open === 1 ? "One thing still open today." : `${open} things still open today.`;
}

export function recompute(input: { viewerFirstName: string; today: string; weeks: WeekView[] }): Dashboard {
  const weeks = input.weeks.map((week) => {
    const done = week.tasks.filter((task) => task.checked).length + (week.milestoneChecked ? 1 : 0);
    return {
      ...week,
      current: input.today >= week.start && input.today <= week.end,
      progress: progressOf(done, week.tasks.length + 1),
    };
  });
  const tasks = weeks.flatMap((week) => week.tasks);
  const todayTasks = tasks.filter((task) => task.date === input.today);
  const overdue = tasks
    .filter((task) => task.date < input.today && !task.checked)
    .sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));
  const groups = new Map<string, TaskView[]>();
  for (const task of overdue) {
    const list = groups.get(task.date) ?? [];
    list.push(task);
    groups.set(task.date, list);
  }
  const overdueGroups = [...groups.entries()].map(([date, group]) => ({
    date,
    label: formatShort(date),
    tasks: group,
  }));
  const progress = progressOf(
    weeks.reduce((sum, week) => sum + week.progress.done, 0),
    weeks.reduce((sum, week) => sum + week.progress.total, 0),
  );
  const streak = computeStreak(tasks, input.today);
  const copy = streakCopy(streak.days, streak.todayStatus);
  const current = weeks.find((week) => week.current) ?? null;
  return {
    viewerFirstName: input.viewerFirstName,
    today: input.today,
    todayLabel: formatLong(input.today),
    countdown: countdownFor(input.today),
    streak: streak.days,
    streakLabel: copy.label,
    streakHint: copy.hint,
    progress,
    weeks,
    todayTasks,
    overdueGroups,
    todayMessage: messageFor(todayTasks, overdue.length),
    currentWeek: current ? { n: current.n, theme: current.theme, progress: current.progress } : null,
  };
}

export function buildDashboard(input: {
  name: string;
  today: string;
  seeds: SeedState[];
  custom: CustomState[];
  milestones: { week: number; checked: boolean }[];
}): Dashboard {
  const seedStates = new Map(input.seeds.map((state) => [state.taskId, state]));
  const milestoneChecked = new Map(input.milestones.map((item) => [item.week, item.checked]));
  const customOrder = new Map(input.custom.map((task, index) => [task.id, index]));
  const customViews = input.custom.map(viewFromCustom).filter((task): task is TaskView => task !== null);
  const seedViews = SEED_TASKS.map((seed) => viewFromSeed(seed.id, seedStates.get(seed.id))).filter(
    (task): task is TaskView => task !== null,
  );
  const weeks = WEEKS.map((week) => {
    const tasks = [...seedViews.filter((task) => task.week === week.n), ...customViews.filter((task) => task.week === week.n)].sort(
      (a, b) =>
        a.date.localeCompare(b.date) ||
        Number(a.custom) - Number(b.custom) ||
        (customOrder.get(a.id) ?? 0) - (customOrder.get(b.id) ?? 0) ||
        a.id.localeCompare(b.id),
    );
    return {
      n: week.n,
      heading: week.heading,
      theme: week.theme,
      caption: week.caption,
      intro: week.intro,
      off: week.off,
      start: week.start,
      end: week.end,
      current: false,
      done: week.done,
      milestoneChecked: milestoneChecked.get(week.n) ?? false,
      progress: progressOf(0, 1),
      tasks,
      dates: dateOptions(week),
    };
  });
  return recompute({ viewerFirstName: firstName(input.name), today: input.today, weeks });
}

export function withTaskChecked(dashboard: Dashboard, id: string, checked: boolean): Dashboard {
  return recompute({
    viewerFirstName: dashboard.viewerFirstName,
    today: dashboard.today,
    weeks: dashboard.weeks.map((week) => ({
      ...week,
      tasks: week.tasks.map((task) => (task.id === id ? { ...task, checked } : task)),
    })),
  });
}

export function withMilestoneChecked(dashboard: Dashboard, weekNumber: number, checked: boolean): Dashboard {
  return recompute({
    viewerFirstName: dashboard.viewerFirstName,
    today: dashboard.today,
    weeks: dashboard.weeks.map((week) => (week.n === weekNumber ? { ...week, milestoneChecked: checked } : week)),
  });
}

export function findTask(dashboard: Dashboard, id: string): TaskView | undefined {
  for (const week of dashboard.weeks) {
    const task = week.tasks.find((item) => item.id === id);
    if (task) return task;
  }
  return undefined;
}
