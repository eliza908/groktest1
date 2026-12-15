import { chicagoToday } from "../../../lib/dates";
import { json, rejectCrossSite } from "../../../lib/guard";
import { loadDashboard } from "../../../lib/store";
import { ownerKey, requirePerson } from "../../../lib/viewer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const blocked = rejectCrossSite(request);
  if (blocked) return blocked;
  const person = await requirePerson(request);
  if (person instanceof Response) return person;
  try {
    const dashboard = await loadDashboard(ownerKey(person), person.name, chicagoToday());
    return json({ dashboard });
  } catch {
    return json({ error: "The plan couldn't load. Refresh to try again." }, 500);
  }
}
