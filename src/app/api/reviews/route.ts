import { and, desc, eq } from "drizzle-orm";
import { lint } from "@/lib/compliance";
import { cleanText } from "@/lib/validate";
import { db, ready, schema } from "@/server/db/client";
import { bad, ensureUser, newId, nowIso, readJson } from "@/server/session";

/**
 * Verified-purchase reviews (Module 39). Only a delivered order containing the product can review it;
 * every review is moderated before it shows. Nothing is seeded or invented.
 */
export async function GET(req: Request) {
  await ready();
  const slug = new URL(req.url).searchParams.get("slug") ?? "";
  const rows = await db.select().from(schema.reviews).where(and(eq(schema.reviews.slug, slug), eq(schema.reviews.status, "approved"))).orderBy(desc(schema.reviews.createdAt)).limit(30);
  const avg = (k: "taste" | "convenience" | "format" | "packaging") => {
    const xs = rows.map((r) => r[k]).filter((x): x is number => typeof x === "number");
    return xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : null;
  };
  return Response.json({ reviews: rows.map((r) => ({ id: r.id, body: r.body, taste: r.taste, convenience: r.convenience, format: r.format, packaging: r.packaging, routineFit: r.routineFit, createdAt: r.createdAt })), scores: { taste: avg("taste"), convenience: avg("convenience"), format: avg("format"), packaging: avg("packaging") }, count: rows.length });
}

export async function POST(req: Request) {
  const user = await ensureUser();
  const b = await readJson<{ slug?: string; orderId?: string; body?: string; taste?: number; convenience?: number; format?: number; packaging?: number; routineFit?: string }>(req);
  if (!b?.slug || !b.orderId) return bad("Invalid request.");
  const order = await db.query.orders.findFirst({ where: and(eq(schema.orders.id, b.orderId), eq(schema.orders.userId, user.id)) });
  if (!order || order.status !== "delivered" || !order.lines.some((l) => l.slug === b.slug)) return bad("You can review a product once your order with it has been delivered.", 403);
  const body = cleanText(b.body, 1200);
  if (body.length < 10) return bad("Tell us a little more (10 characters or more).");
  const score = (n: unknown) => (typeof n === "number" && n >= 1 && n <= 5 ? Math.round(n) : null);
  // Every review waits for moderation; ones that read as health claims are flagged for the moderator.
  const status = "pending";
  const flagged = !lint(body).ok;
  await db.insert(schema.reviews).values({ id: newId("rev"), userId: user.id, orderId: order.id, slug: b.slug, body, taste: score(b.taste), convenience: score(b.convenience), format: score(b.format), packaging: score(b.packaging), routineFit: cleanText(b.routineFit, 40) || null, status, createdAt: nowIso() });
  return Response.json({ ok: true, status, flagged });
}
