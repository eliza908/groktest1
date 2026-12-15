import "server-only";
import { requireIdentity } from "../cursor/identity.js";

export type Person = {
  sub: string;
  name: string;
  stage: "production" | "preview";
};

const PRIVATE = { "cache-control": "private, no-store" };

export async function requirePerson(request: Request): Promise<Person | Response> {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  if (!identity || identity.verified !== true || identity.kind !== "person" || typeof identity.sub !== "string" || identity.sub === "") {
    return Response.json({ error: "This plan is for a signed-in person." }, { status: 403, headers: PRIVATE });
  }
  return {
    sub: identity.sub,
    name: typeof identity.name === "string" ? identity.name : "",
    stage: identity.stage === "preview" ? "preview" : "production",
  };
}

export function ownerKey(person: Person): string {
  return `${person.stage}:${person.sub}`;
}
