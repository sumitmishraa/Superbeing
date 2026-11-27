import { eq } from "drizzle-orm";
import { db, ready, schema } from "@/server/db/client";
import { currentUserId, nowIso, readJson } from "@/server/session";

const NAME = /^[a-z0-9_]{2,40}$/;

/** First-party analytics (Module 66). Respects the analytics consent; no third-party trackers. */
export async function POST(req: Request) {
  await ready();
  const b = await readJson<{ events?: { name: string; path?: string; props?: Record<string, unknown>; sessionId?: string }[] }>(req, 16_000);
  if (!b?.events?.length) return new Response(null, { status: 204 });
  const userId = await currentUserId();
  if (userId) {
    const consent = await db.query.consents.findFirst({ where: eq(schema.consents.userId, userId) });
    if (consent && !consent.analytics) return new Response(null, { status: 204 });
  }
  const rows = b.events
    .slice(0, 20)
    .filter((e) => e && NAME.test(e.name))
    .map((e) => ({ name: e.name, path: typeof e.path === "string" ? e.path.slice(0, 120) : null, props: e.props && typeof e.props === "object" && JSON.stringify(e.props).length <= 600 ? e.props : null, sessionId: typeof e.sessionId === "string" ? e.sessionId.slice(0, 40) : null, userId, at: nowIso() }));
  if (rows.length) await db.insert(schema.events).values(rows);
  return new Response(null, { status: 204 });
}
