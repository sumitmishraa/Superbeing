import { and, eq, lte } from "drizzle-orm";
import { PRODUCT_BY_SLUG } from "@/data/products";
import { SITE_URL } from "@/lib/site";
import { db, ready, schema } from "@/server/db/client";
import { bad, nowIso } from "@/server/session";
import { sendWhatsApp } from "@/server/whatsapp";

/**
 * Daily subscription run (Vercel Cron, see vercel.json; protected by CRON_SECRET).
 *  1. Three days before a dispatch: one WhatsApp reminder with the date and a link to skip or pause.
 *  2. On the dispatch day: the refill is queued, the customer gets a "dispatched" WhatsApp, and the
 *     next date moves on by the subscription's interval.
 * WhatsApp goes only to customers who opted in (consents.whatsapp) and kept alerts on.
 * Charging the UPI Autopay mandate and creating the shipment happen in the payment gateway and the
 * courier integration, which are still placeholders: this run records the dispatch and notifies.
 */

const DAY = 864e5;

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  const auth = req.headers.get("authorization");
  if (process.env.NODE_ENV === "production" && (!secret || auth !== `Bearer ${secret}`)) return bad("Unauthorised.", 401);
  if (process.env.NODE_ENV !== "production" && secret && auth !== `Bearer ${secret}`) return bad("Unauthorised.", 401);

  await ready();
  const now = Date.now();
  const horizon = new Date(now + 3 * DAY).toISOString();
  const due = await db
    .select({ s: schema.subscriptions, phone: schema.users.phone, whatsapp: schema.consents.whatsapp })
    .from(schema.subscriptions)
    .leftJoin(schema.users, eq(schema.users.id, schema.subscriptions.userId))
    .leftJoin(schema.consents, eq(schema.consents.userId, schema.subscriptions.userId))
    .where(and(eq(schema.subscriptions.status, "active"), lte(schema.subscriptions.nextShipAt, horizon)));

  const log: { id: string; action: string; dryRun?: boolean; ok?: boolean }[] = [];
  for (const { s, phone, whatsapp } of due) {
    const p = PRODUCT_BY_SLUG[s.slug];
    const name = p?.name.replace("™", "") ?? s.slug;
    const canMessage = !!phone && !!whatsapp && s.whatsappAlerts;
    const shipAt = Date.parse(s.nextShipAt);

    if (shipAt <= now) {
      const next = new Date(shipAt + s.everyDays * DAY).toISOString();
      await db.update(schema.subscriptions).set({ nextShipAt: next, remindedFor: null }).where(eq(schema.subscriptions.id, s.id));
      const sent = canMessage ? await sendWhatsApp(phone!, "dispatched", [name, `${SITE_URL}/pantry`]) : null;
      log.push({ id: s.id, action: "dispatch-queued", dryRun: sent?.dryRun, ok: sent?.ok });
    } else if (s.remindedFor !== s.nextShipAt) {
      const date = new Date(shipAt).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
      const sent = canMessage ? await sendWhatsApp(phone!, "dispatch_reminder", [name, date, `${SITE_URL}/pantry`]) : null;
      await db.update(schema.subscriptions).set({ remindedFor: s.nextShipAt }).where(eq(schema.subscriptions.id, s.id));
      log.push({ id: s.id, action: canMessage ? "reminder" : "reminder-skipped-no-optin", dryRun: sent?.dryRun, ok: sent?.ok });
    }
  }
  return Response.json({ ranAt: nowIso(), checked: due.length, log });
}
