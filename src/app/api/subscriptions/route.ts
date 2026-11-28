import { and, eq, ne } from "drizzle-orm";
import { PRODUCT_BY_SLUG } from "@/data/products";
import { predictRefill } from "@/engines/advisor";
import { recommendableSlug } from "@/lib/compliance";
import { db, schema } from "@/server/db/client";
import { bad, ensureUser, readJson } from "@/server/session";

type Sub = typeof schema.subscriptions.$inferSelect;
type Decision = "ship" | "delay" | "reduce" | "pause";

/**
 * Stay Stocked (Module 24) with the Subscription Value Guardian (Module 25): before each shipment
 * we check stock at home, open complaints and whether it is still being used, then recommend
 * Ship / Delay / Reduce / Pause. No dark patterns: cancel is one tap and always visible.
 */
async function guardian(userId: string, s: Sub): Promise<{ decision: Decision; reasons: string[] }> {
  const rows = await db.select().from(schema.pantry).where(and(eq(schema.pantry.userId, userId), eq(schema.pantry.slug, s.slug), ne(schema.pantry.status, "removed")));
  const remaining = rows.reduce((n, r) => n + (r.status === "active" ? predictRefill({ servingsTotal: r.servingsTotal, servingsPerDay: r.servingsPerDay, startedAt: r.startedAt, usedOverride: r.usedOverride }).remaining : 0), 0);
  const perDay = rows[0]?.servingsPerDay ?? 1;
  const daysLeft = remaining / perDay;
  const daysToShip = (Date.parse(s.nextShipAt) - Date.now()) / 864e5;
  const complaint = await db.query.tickets.findFirst({ where: and(eq(schema.tickets.userId, userId), eq(schema.tickets.status, "open")) });
  const paused = rows.length > 0 && rows.every((r) => r.status === "paused");
  if (complaint) return { decision: "pause", reasons: ["You have an open support request. We'll hold shipments until it's resolved."] };
  if (paused) return { decision: "pause", reasons: ["You paused this product in your pantry."] };
  if (daysLeft > daysToShip + 20) return { decision: "delay", reasons: [`You'll still have about ${Math.round(daysLeft)} days at home when it ships. We suggest delaying.`] };
  if (s.qty > 1 && daysLeft > daysToShip + 10) return { decision: "reduce", reasons: ["You're using it more slowly than you receive it. One pack per delivery would fit better."] };
  return { decision: "ship", reasons: ["Arrives as your current pack runs low."] };
}

export async function GET() {
  const user = await ensureUser();
  const subs = await db.select().from(schema.subscriptions).where(and(eq(schema.subscriptions.userId, user.id), ne(schema.subscriptions.status, "cancelled")));
  return Response.json({ subscriptions: await Promise.all(subs.map(async (s) => ({ ...s, guardian: s.status === "active" ? await guardian(user.id, s) : null }))) });
}

export async function PATCH(req: Request) {
  const user = await ensureUser();
  const b = await readJson<{ id?: string; action?: string; value?: unknown }>(req);
  if (!b?.id || !b.action) return bad("Invalid request.");
  const s = await db.query.subscriptions.findFirst({ where: and(eq(schema.subscriptions.id, b.id), eq(schema.subscriptions.userId, user.id)) });
  if (!s) return bad("Not found.", 404);
  const set: Partial<Sub> = {};
  const shift = (days: number) => new Date(Date.parse(s.nextShipAt) + days * 864e5).toISOString();
  switch (b.action) {
    case "skip": set.nextShipAt = shift(s.everyDays); set.skips = s.skips + 1; break;
    case "delay": set.nextShipAt = shift(Math.max(1, Math.min(60, Number(b.value) || 7))); break;
    case "pause": set.status = "paused"; break;
    case "resume": set.status = "active"; break;
    case "cancel": set.status = "cancelled"; break;
    case "alerts": set.whatsappAlerts = b.value === true; break;
    case "frequency": set.everyDays = Math.max(15, Math.min(90, Number(b.value) || 30)); break;
    case "qty": set.qty = Math.max(1, Math.min(4, Number(b.value) || 1)); break;
    case "pack": if (PRODUCT_BY_SLUG[s.slug]?.trialPack) set.option = b.value === "trial" ? "trial" : "standard"; break;
    case "switch":
      if (typeof b.value !== "string" || !recommendableSlug(b.value)) return bad("That product can't be subscribed to.");
      set.slug = b.value; set.option = "standard"; break;
    default: return bad("Unknown action.");
  }
  await db.update(schema.subscriptions).set(set).where(eq(schema.subscriptions.id, s.id));
  return GET();
}
