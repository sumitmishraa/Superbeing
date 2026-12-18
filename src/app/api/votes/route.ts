import { and, count, eq } from "drizzle-orm";
import { isIdea } from "@/data/ideas";
import { db, ready, schema } from "@/server/db/client";
import { clientIp, rateLimited } from "@/server/storage";
import { bad, currentUserId, ensureUser, nowIso, readJson } from "@/server/session";

/**
 * Build It With Us (v9). One vote per person per idea: the (user_id, idea) primary key enforces it,
 * so a repeated vote is a no-op, never a second row. A "person" is a signed session: an anonymous
 * shopper who clears cookies can vote again, which the admin view states beside the numbers.
 * Counts are public (they are the point of the page); who voted is never returned.
 */

async function tally() {
  return db.select({ idea: schema.votes.idea, n: count() }).from(schema.votes).groupBy(schema.votes.idea);
}

export async function GET() {
  const uid = await currentUserId();
  await ready();
  const [rows, mine] = await Promise.all([
    tally(),
    uid ? db.select({ idea: schema.votes.idea }).from(schema.votes).where(eq(schema.votes.userId, uid)) : Promise.resolve([]),
  ]);
  return Response.json({ counts: Object.fromEntries(rows.map((r) => [r.idea, r.n])), mine: mine.map((m) => m.idea) });
}

export async function POST(req: Request) {
  if (rateLimited(`votes:${clientIp(req)}`, 60, 60 * 60 * 1000)) return bad("Too many votes from this connection. Try again in an hour.", 429);
  const b = await readJson<{ idea?: unknown }>(req, 2_000);
  if (!b || !isIdea(b.idea)) return bad("Unknown idea.");
  const user = await ensureUser();
  await db.insert(schema.votes).values({ userId: user.id, idea: b.idea, createdAt: nowIso() }).onConflictDoNothing();
  return Response.json({ ok: true, idea: b.idea });
}

export async function DELETE(req: Request) {
  const b = await readJson<{ idea?: unknown }>(req, 2_000);
  if (!b || !isIdea(b.idea)) return bad("Unknown idea.");
  const uid = await currentUserId();
  if (!uid) return Response.json({ ok: true, idea: b.idea });
  await ready();
  await db.delete(schema.votes).where(and(eq(schema.votes.userId, uid), eq(schema.votes.idea, b.idea)));
  return Response.json({ ok: true, idea: b.idea });
}
