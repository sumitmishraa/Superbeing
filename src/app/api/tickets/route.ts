import { recommendableSlug } from "@/lib/compliance";
import { cleanEmail, cleanIndianMobile, cleanText } from "@/lib/validate";
import { db, schema } from "@/server/db/client";
import { bad, ensureUser, newId, nowIso, readJson } from "@/server/session";
import { PRODUCT_BY_SLUG } from "@/data/products";

const KINDS = ["order", "delivery", "refund", "product-use", "complaint", "adverse-event", "expert", "waitlist"] as const;

/**
 * Support capture (Module 56) and waitlist (Module 47). Adverse events are marked urgent and
 * always routed to a human; complaints suppress marketing for that customer.
 */
export async function POST(req: Request) {
  const user = await ensureUser();
  const b = await readJson<{ kind?: string; message?: string; orderId?: string; slug?: string; contact?: string }>(req);
  if (!b || !KINDS.includes(b.kind as (typeof KINDS)[number])) return bad("Invalid request.");
  const at = nowIso();
  if (b.kind === "waitlist") {
    const contact = cleanEmail(b.contact ?? "") ?? cleanIndianMobile(b.contact ?? "");
    if (!contact || !b.slug || !PRODUCT_BY_SLUG[b.slug] || recommendableSlug(b.slug)) return bad("Enter an email or mobile number.");
    await db.insert(schema.waitlist).values({ id: newId("wl"), slug: b.slug, contact, createdAt: at });
    return Response.json({ ok: true });
  }
  const message = cleanText(b.message, 2000);
  if (message.length < 3) return bad("Tell us a little more.");
  const id = newId("tkt");
  await db.insert(schema.tickets).values({ id, userId: user.id, orderId: cleanText(b.orderId, 20) || null, kind: b.kind!, message, status: "open", priority: b.kind === "adverse-event" ? "urgent" : "normal", createdAt: at });
  return Response.json({ id, human: b.kind === "adverse-event" || b.kind === "expert" || b.kind === "complaint" });
}
