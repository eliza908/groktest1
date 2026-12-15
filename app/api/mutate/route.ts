import { chicagoToday } from "../../../lib/dates";
import { json, rejectCrossSite } from "../../../lib/guard";
import { createTask, deleteTask, saveTask, setMilestoneChecked, setTaskChecked, setTaskNote } from "../../../lib/store";
import { isCustomId, parseChecked, parseNote, parseTaskFields, parseWeek } from "../../../lib/validate";
import { findSeed } from "../../../lib/plan";
import { ownerKey, requirePerson } from "../../../lib/viewer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MISSING = "That task is no longer on your list.";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function taskId(value: unknown): string | null {
  if (typeof value !== "string") return null;
  if (isCustomId(value) || findSeed(value)) return value;
  return null;
}

export async function POST(request: Request) {
  const blocked = rejectCrossSite(request);
  if (blocked) return blocked;
  const person = await requirePerson(request);
  if (person instanceof Response) return person;
  const owner = ownerKey(person);
  const today = chicagoToday();
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Couldn't read that." }, 400);
  }
  if (!isRecord(body) || typeof body.action !== "string") return json({ error: "Couldn't read that." }, 400);

  try {
    switch (body.action) {
      case "check-task": {
        const id = taskId(body.id);
        const checked = parseChecked(body.checked);
        if (!id || !checked.ok) return json({ error: checked.ok ? MISSING : checked.error }, 400);
        const dashboard = await setTaskChecked(owner, person.name, today, id, checked.value);
        if (!dashboard) return json({ error: MISSING }, 404);
        return json({ dashboard });
      }
      case "set-note": {
        const id = taskId(body.id);
        const note = parseNote(body.note);
        if (!id || !note.ok) return json({ error: note.ok ? MISSING : note.error }, 400);
        const dashboard = await setTaskNote(owner, person.name, today, id, note.value);
        if (!dashboard) return json({ error: MISSING }, 404);
        return json({ dashboard });
      }
      case "save-task": {
        const id = taskId(body.id);
        const fields = parseTaskFields(body);
        if (!id || !fields.ok) return json({ error: fields.ok ? MISSING : fields.error }, 400);
        const dashboard = await saveTask(owner, person.name, today, id, fields.value);
        if (!dashboard) return json({ error: MISSING }, 404);
        return json({ dashboard });
      }
      case "delete-task": {
        const id = taskId(body.id);
        if (!id) return json({ error: MISSING }, 400);
        const dashboard = await deleteTask(owner, person.name, today, id);
        if (!dashboard) return json({ error: MISSING }, 404);
        return json({ dashboard });
      }
      case "create-task": {
        const fields = parseTaskFields(body);
        if (!fields.ok) return json({ error: fields.error }, 400);
        const id = `c-${crypto.randomUUID()}`;
        const dashboard = await createTask(owner, person.name, today, id, fields.value);
        if (dashboard === "full") return json({ error: "Delete an extra task before adding another." }, 400);
        if (!dashboard) return json({ error: "Couldn't add that task. Try again." }, 400);
        return json({ dashboard });
      }
      case "check-milestone": {
        const week = parseWeek(body.week);
        const checked = parseChecked(body.checked);
        if (!week.ok) return json({ error: week.error }, 400);
        if (!checked.ok) return json({ error: checked.error }, 400);
        const dashboard = await setMilestoneChecked(owner, person.name, today, week.value, checked.value);
        return json({ dashboard });
      }
      default:
        return json({ error: "That action isn't available." }, 400);
    }
  } catch {
    return json({ error: "Couldn't save that. Try again." }, 500);
  }
}
