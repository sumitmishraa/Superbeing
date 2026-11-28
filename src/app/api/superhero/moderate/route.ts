import { desc, eq } from "drizzle-orm";
import { randomBytes } from "node:crypto";
import { PRODUCT_BY_SLUG } from "@/data/products";
import { db, ready, schema } from "@/server/db/client";
import { bad, isAdmin, nowIso, readJson } from "@/server/session";
import { sendWhatsApp } from "@/server/whatsapp";

/** Default store credit for an approved story; override with the "superheroReward" setting. */
const DEFAULT_REWARD = 250;

async function rewardAmount() {
  const row = await db.query.settings.findFirst({ where: eq(schema.settings.key, "superheroReward") });
  return typeof row?.value === "number" ? row.value : DEFAULT_REWARD;
}

/** Admin: every story, newest first, with phone numbers (for the reward) and lint flags. */
export async function GET() {
  await ready();
  if (!(await isAdmin())) return bad("Sign in as admin.", 401);
  const rows = await db.select().from(schema.superheroStories).orderBy(desc(schema.superheroStories.createdAt)).limit(200);
  return Response.json({ reward: await rewardAmount(), stories: rows.map((r) => ({ ...r, product: PRODUCT_BY_SLUG[r.slug]?.name ?? r.slug })) });
}

/**
 * Admin: approve or reject a story. Approving issues a one-time store-credit code (coupons table)
 * and sends it on WhatsApp. Stories with weight-loss or medical claims should be rejected (ASCI).
 */
export async function POST(req: Request) {
  await ready();
  if (!(await isAdmin())) return bad("Sign in as admin.", 401);
  const b = await readJson<{ id?: string; action?: "approve" | "reject" }>(req);
  if (!b?.id || (b.action !== "approve" && b.action !== "reject")) return bad("Invalid request.");
  const row = await db.query.superheroStories.findFirst({ where: eq(schema.superheroStories.id, b.id) });
  if (!row) return bad("Not found.", 404);
  if (row.status !== "pending") return bad(`Already ${row.status}.`, 409);

  if (b.action === "reject") {
    await db.update(schema.superheroStories).set({ status: "rejected", reviewedAt: nowIso() }).where(eq(schema.superheroStories.id, row.id));
    return Response.json({ ok: true, status: "rejected" });
  }

  const amount = await rewardAmount();
  const code = `HERO${randomBytes(4).toString("hex").toUpperCase()}`;
  await db.insert(schema.coupons).values({ code, kind: "superhero-credit", rate: 0, flat: amount, minOrder: 0, status: "active", firewall: { story: row.id }, createdAt: nowIso() });
  await db.update(schema.superheroStories).set({ status: "approved", rewardCode: code, reviewedAt: nowIso() }).where(eq(schema.superheroStories.id, row.id));
  const sent = await sendWhatsApp(row.phone, "superhero_reward", [row.name.split(" ")[0], String(amount), code]);
  return Response.json({ ok: true, status: "approved", code, whatsapp: sent });
}
