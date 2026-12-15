import "server-only";
import { sql } from "./db";
import { buildDashboard, type CustomState, type Dashboard, type SeedState } from "./model";
import { findSeed } from "./plan";
import { isCustomId, type ParsedTask } from "./validate";

type SeedRow = {
  task_id: string;
  checked: unknown;
  note: unknown;
  title: unknown;
  task_date: unknown;
  minutes: unknown;
  minutes_custom: unknown;
  href: unknown;
  href_custom: unknown;
  deleted: unknown;
};

type CustomRow = {
  id: string;
  task_date: unknown;
  title: unknown;
  minutes: unknown;
  href: unknown;
  note: unknown;
  checked: unknown;
  created_at: unknown;
};

type MilestoneRow = { week_n: unknown; checked: unknown };

function asBool(value: unknown): boolean {
  return value === true || value === "t" || value === "true" || value === 1 || value === "1";
}

function asText(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function asInt(value: unknown): number | null {
  if (value == null || value === "") return null;
  const number = typeof value === "number" ? value : Number(value);
  return Number.isFinite(number) ? Math.trunc(number) : null;
}

function asInstant(value: unknown): string {
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "string") {
    const parsed = Date.parse(value);
    return Number.isNaN(parsed) ? value : new Date(parsed).toISOString();
  }
  return "";
}

function seedFromRow(row: SeedRow): SeedState {
  return {
    taskId: row.task_id,
    checked: asBool(row.checked),
    note: asText(row.note) ?? "",
    title: asText(row.title),
    taskDate: asText(row.task_date),
    minutes: asInt(row.minutes),
    minutesCustom: asBool(row.minutes_custom),
    href: asText(row.href),
    hrefCustom: asBool(row.href_custom),
    deleted: asBool(row.deleted),
  };
}

async function readState(owner: string): Promise<{ seeds: SeedState[]; custom: CustomState[]; milestones: { week: number; checked: boolean }[] }> {
  const [seeds, custom, milestones] = await Promise.all([
    sql<SeedRow>("select task_id, checked, note, title, task_date, minutes, minutes_custom, href, href_custom, deleted from task_state where owner = $1", [owner]),
    sql<CustomRow>("select id, task_date, title, minutes, href, note, checked, created_at from custom_tasks where owner = $1 order by created_at asc", [owner]),
    sql<MilestoneRow>("select week_n, checked from milestone_state where owner = $1", [owner]),
  ]);
  return {
    seeds: seeds.map(seedFromRow),
    custom: custom.map((row) => ({
      id: row.id,
      date: asText(row.task_date) ?? "",
      title: asText(row.title) ?? "",
      minutes: asInt(row.minutes),
      href: asText(row.href),
      note: asText(row.note) ?? "",
      checked: asBool(row.checked),
      createdAt: asInstant(row.created_at),
    })),
    milestones: milestones.map((row) => ({ week: asInt(row.week_n) ?? 0, checked: asBool(row.checked) })),
  };
}

export async function loadDashboard(owner: string, name: string, today: string): Promise<Dashboard> {
  const state = await readState(owner);
  return buildDashboard({ name, today, ...state });
}

async function saved(owner: string, name: string, today: string): Promise<Dashboard> {
  return loadDashboard(owner, name, today);
}

export async function setTaskChecked(owner: string, name: string, today: string, id: string, checked: boolean): Promise<Dashboard | null> {
  if (isCustomId(id)) {
    const rows = await sql<{ id: string }>(
      `update custom_tasks
       set checked = $3,
           checked_at = case when $3 then coalesce(checked_at, now()) else null end
       where owner = $1 and id = $2
       returning id`,
      [owner, id, checked],
    );
    if (rows.length === 0) return null;
    return saved(owner, name, today);
  }
  if (!findSeed(id)) return null;
  const rows = await sql<{ task_id: string }>(
    `insert into task_state (owner, task_id, checked, checked_at, note, deleted, minutes_custom, href_custom, updated_at)
     values ($1, $2, $3, case when $3 then now() else null end, '', false, false, false, now())
     on conflict (owner, task_id) do update set
       checked = excluded.checked,
       checked_at = case when excluded.checked then coalesce(task_state.checked_at, now()) else null end,
       updated_at = now()
     where task_state.deleted = false
     returning task_id`,
    [owner, id, checked],
  );
  if (rows.length === 0) return null;
  return saved(owner, name, today);
}

export async function setTaskNote(owner: string, name: string, today: string, id: string, note: string): Promise<Dashboard | null> {
  if (isCustomId(id)) {
    const rows = await sql<{ id: string }>("update custom_tasks set note = $3 where owner = $1 and id = $2 returning id", [owner, id, note]);
    if (rows.length === 0) return null;
    return saved(owner, name, today);
  }
  if (!findSeed(id)) return null;
  const rows = await sql<{ task_id: string }>(
    `insert into task_state (owner, task_id, note, checked, deleted, minutes_custom, href_custom, updated_at)
     values ($1, $2, $3, false, false, false, false, now())
     on conflict (owner, task_id) do update set note = excluded.note, updated_at = now()
     where task_state.deleted = false
     returning task_id`,
    [owner, id, note],
  );
  if (rows.length === 0) return null;
  return saved(owner, name, today);
}

export async function saveTask(owner: string, name: string, today: string, id: string, fields: ParsedTask): Promise<Dashboard | null> {
  if (isCustomId(id)) {
    const rows = await sql<{ id: string }>(
      `update custom_tasks
       set task_date = $3, title = $4, minutes = $5, href = $6, note = $7
       where owner = $1 and id = $2
       returning id`,
      [owner, id, fields.date, fields.title, fields.minutes, fields.href, fields.note],
    );
    if (rows.length === 0) return null;
    return saved(owner, name, today);
  }
  const seed = findSeed(id);
  if (!seed) return null;
  const title = fields.title === seed.title ? null : fields.title;
  const taskDate = fields.date === seed.date ? null : fields.date;
  const minutesCustom = fields.minutes !== seed.minutes;
  const hrefCustom = fields.href !== seed.href;
  const rows = await sql<{ task_id: string }>(
    `insert into task_state (
       owner, task_id, checked, note, title, task_date, minutes, minutes_custom, href, href_custom, deleted, updated_at
     ) values ($1, $2, false, $3, $4, $5, $6, $7, $8, $9, false, now())
     on conflict (owner, task_id) do update set
       note = excluded.note,
       title = excluded.title,
       task_date = excluded.task_date,
       minutes = excluded.minutes,
       minutes_custom = excluded.minutes_custom,
       href = excluded.href,
       href_custom = excluded.href_custom,
       updated_at = now()
     where task_state.deleted = false
     returning task_id`,
    [owner, id, fields.note, title, taskDate, minutesCustom ? fields.minutes : null, minutesCustom, hrefCustom ? (fields.href ?? "") : null, hrefCustom],
  );
  if (rows.length === 0) return null;
  return saved(owner, name, today);
}

export async function deleteTask(owner: string, name: string, today: string, id: string): Promise<Dashboard | null> {
  if (isCustomId(id)) {
    const rows = await sql<{ id: string }>("delete from custom_tasks where owner = $1 and id = $2 returning id", [owner, id]);
    if (rows.length === 0) return null;
    return saved(owner, name, today);
  }
  if (!findSeed(id)) return null;
  await sql(
    `insert into task_state (owner, task_id, checked, note, deleted, minutes_custom, href_custom, updated_at)
     values ($1, $2, false, '', true, false, false, now())
     on conflict (owner, task_id) do update set deleted = true, updated_at = now()`,
    [owner, id],
  );
  return saved(owner, name, today);
}

export async function createTask(owner: string, name: string, today: string, id: string, fields: ParsedTask): Promise<Dashboard | "full" | null> {
  const rows = await sql<{ id: string }>(
    `insert into custom_tasks (owner, id, task_date, title, minutes, href, note)
     select $1, $2, $3, $4, $5, $6, $7
     where (select count(*) from custom_tasks where owner = $1) < 60
     returning id`,
    [owner, id, fields.date, fields.title, fields.minutes, fields.href, fields.note],
  );
  if (rows.length === 0) return "full";
  return saved(owner, name, today);
}

export async function setMilestoneChecked(owner: string, name: string, today: string, week: number, checked: boolean): Promise<Dashboard> {
  await sql(
    `insert into milestone_state (owner, week_n, checked, checked_at)
     values ($1, $2, $3, case when $3 then now() else null end)
     on conflict (owner, week_n) do update set
       checked = excluded.checked,
       checked_at = case when excluded.checked then coalesce(milestone_state.checked_at, now()) else null end`,
    [owner, week, checked],
  );
  return saved(owner, name, today);
}
