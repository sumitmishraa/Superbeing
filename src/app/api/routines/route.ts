import { randomBytes } from "node:crypto";
import { desc, eq } from "drizzle-orm";
import { SLOTS } from "@/data/truth/graph";
import { recommendableSlug } from "@/lib/compliance";
import { cleanText } from "@/lib/validate";
import { db, schema } from "@/server/db/client";
import { bad, ensureUser, newId, nowIso, readJson } from "@/server/session";

const SLOT_IDS = new Set(SLOTS.map((s) => s.id));

/** Build My Flow: save and share routines (Module 21). GET ?code= returns a shared routine to anyone. */
export async function GET(req: Request) {
  const code = new URL(req.url).searchParams.get("code");
  if (code) {
    const r = await db.query.routines.findFirst({ where: eq(schema.routines.shareCode, code.slice(0, 12)) });
    return r ? Response.json({ routine: { name: r.name, placements: r.placements } }) : bad("Not found.", 404);
  }
  const user = await ensureUser();
  return Response.json({ routines: await db.select().from(schema.routines).where(eq(schema.routines.userId, user.id)).orderBy(desc(schema.routines.createdAt)).limit(10) });
}

export async function POST(req: Request) {
  const user = await ensureUser();
  const b = await readJson<{ name?: string; placements?: { slug: string; slot: string }[] }>(req);
  const placements = (b?.placements ?? []).filter((p) => p && recommendableSlug(p.slug) && SLOT_IDS.has(p.slot as never)).slice(0, 40);
  if (!placements.length) return bad("Add at least one product to your day.");
  const row = { id: newId("rtn"), userId: user.id, name: cleanText(b?.name, 60) || "My routine", placements, shareCode: randomBytes(5).toString("base64url"), createdAt: nowIso() };
  await db.insert(schema.routines).values(row);
  return Response.json({ routine: row });
}
