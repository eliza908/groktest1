import { inPlan } from "./dates";
import { safeHttpUrl } from "./links";

export type ParsedTask = {
  title: string;
  date: string;
  minutes: number | null;
  href: string | null;
  note: string;
};

type Ok<T> = { ok: true; value: T };
type Err = { ok: false; error: string };

function fail(error: string): Err {
  return { ok: false, error };
}

export function parseTitle(input: unknown): Ok<string> | Err {
  if (typeof input !== "string") return fail("Add a short title.");
  const title = input.trim().replace(/\s+/g, " ");
  if (!title) return fail("Add a short title.");
  if (title.length > 240) return fail("Keep the title under 240 characters.");
  return { ok: true, value: title };
}

export function parseNote(input: unknown): Ok<string> | Err {
  if (input == null) return { ok: true, value: "" };
  if (typeof input !== "string") return fail("Keep the note short.");
  const note = input.trim();
  if (note.length > 400) return fail("Keep the note under 400 characters.");
  return { ok: true, value: note };
}

export function parseMinutes(input: unknown): Ok<number | null> | Err {
  if (input == null || input === "") return { ok: true, value: null };
  const minutes = typeof input === "number" ? input : typeof input === "string" ? Number(input.trim()) : Number.NaN;
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 600) {
    return fail("Use minutes between 1 and 600, or leave time blank.");
  }
  return { ok: true, value: minutes };
}

export function parseDate(input: unknown): Ok<string> | Err {
  if (typeof input !== "string" || !inPlan(input)) return fail("Pick a day in the break.");
  return { ok: true, value: input };
}

export function parseHref(input: unknown): Ok<string | null> | Err {
  if (input == null || input === "") return { ok: true, value: null };
  if (typeof input !== "string") return fail("Use a link that starts with http or https.");
  const href = safeHttpUrl(input);
  if (!href) return fail("Use a link that starts with http or https.");
  return { ok: true, value: href };
}

export function parseTaskFields(input: Record<string, unknown>): Ok<ParsedTask> | Err {
  const title = parseTitle(input.title);
  if (!title.ok) return title;
  const date = parseDate(input.date);
  if (!date.ok) return date;
  const minutes = parseMinutes(input.minutes);
  if (!minutes.ok) return minutes;
  const href = parseHref(input.href);
  if (!href.ok) return href;
  const note = parseNote(input.note);
  if (!note.ok) return note;
  return {
    ok: true,
    value: { title: title.value, date: date.value, minutes: minutes.value, href: href.value, note: note.value },
  };
}

export function isCustomId(id: string): boolean {
  return /^c-[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id);
}

export function parseChecked(input: unknown): Ok<boolean> | Err {
  if (typeof input !== "boolean") return fail("Couldn't read that check.");
  return { ok: true, value: input };
}

export function parseWeek(input: unknown): Ok<number> | Err {
  if (typeof input !== "number" || !Number.isInteger(input) || input < 1 || input > 5) {
    return fail("Pick a week in the plan.");
  }
  return { ok: true, value: input };
}
