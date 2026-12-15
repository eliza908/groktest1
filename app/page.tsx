import { connection } from "next/server";
import { headers } from "next/headers";
import { Tracker } from "../components/tracker";
import { requireIdentity } from "../cursor/identity.js";
import { chicagoToday } from "../lib/dates";
import { loadDashboard } from "../lib/store";
import { ownerKey, type Person } from "../lib/viewer";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function personFrom(identity: Awaited<ReturnType<typeof requireIdentity>>): Person | null {
  if (identity instanceof Response) return null;
  if (!identity || identity.verified !== true || identity.kind !== "person" || typeof identity.sub !== "string" || identity.sub === "") {
    return null;
  }
  return {
    sub: identity.sub,
    name: typeof identity.name === "string" ? identity.name : "",
    stage: identity.stage === "preview" ? "preview" : "production",
  };
}

export default async function Page() {
  await connection();
  const identity = await requireIdentity(await headers());
  const person = personFrom(identity);
  if (!person) {
    return (
      <main className="gate">
        <p className="eyebrow">Financial modeling</p>
        <h1>Winter break</h1>
        <p>Sign in to pick up your plan. Your checks stay with that sign-in.</p>
      </main>
    );
  }
  try {
    const dashboard = await loadDashboard(ownerKey(person), person.name, chicagoToday());
    return <Tracker initial={dashboard} />;
  } catch {
    return (
      <main className="gate">
        <p className="eyebrow">Financial modeling</p>
        <h1>Winter break</h1>
        <p>The plan couldn't load. Refresh to try again.</p>
      </main>
    );
  }
}
