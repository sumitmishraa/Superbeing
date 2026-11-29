/**
 * Order domain: create (server re-prices everything with pricing.quote), pay (mock gateway), move
 * through fulfilment, cancel, return, reorder. Also creates pantry items, subscriptions and referral
 * credit as side effects, so the retention features see what was bought.
 */

import { and, desc, eq } from "drizzle-orm";
import { FREE_SHIPPING_AT, PRODUCT_BY_SLUG } from "@/data/products";
import { partnerOf, ROUTINE_OFF } from "@/data/routines";
import { checkPin } from "@/data/truth/operations";
import { ROUTINE_META } from "@/data/truth/graph";
import { DELIVERY_FEE, OFFER_BY_CODE, quote, unitPrice, type Delivery } from "@/lib/pricing";
import type { CartLine } from "@/lib/store";
import { cleanIndianMobile, cleanName, cleanPin, cleanText, MAX } from "@/lib/validate";
import { zoneForPin, type Channel, type PayMethod } from "@/engines/economics";
import { db, schema } from "./db/client";
import { newId, nowIso } from "./session";
import type { OrderLineRow, TimelineStep } from "./db/schema";

export const PAY_METHODS: PayMethod[] = ["upi", "card", "wallet", "netbanking", "cod", "partial-cod"];
export const PARTIAL_COD_UPFRONT = 99;
export const STEPS = ["placed", "packed", "shipped", "out-for-delivery", "delivered"] as const;

export interface CreateOrderBody {
  lines: CartLine[];
  coupon?: string | null;
  delivery?: Delivery;
  payment: PayMethod;
  address: { name: string; phone: string; line1: string; city: string; state: string; pin: string };
  gstin?: string;
  giftNote?: string;
  /** Opt-in to WhatsApp heads-ups before each subscription dispatch (and other order updates). */
  whatsappAlerts?: boolean;
  attribution?: { source?: string; campaign?: string; creator?: string; referral?: string };
}

function channelFrom(a: CreateOrderBody["attribution"]): Channel {
  const s = (a?.source ?? "").toLowerCase();
  if (a?.referral) return "referral";
  if (a?.creator) return "creator";
  if (/facebook|instagram|meta|fb|ig/.test(s)) return "paid-social";
  if (/google|bing|search/.test(s)) return "search";
  if (/whatsapp|wa/.test(s)) return "whatsapp";
  if (/email|newsletter/.test(s)) return "email";
  return "organic";
}

export async function createOrder(userId: string, body: CreateOrderBody) {
  const lines = (Array.isArray(body.lines) ? body.lines : [])
    .slice(0, 20)
    .filter((l) => l && typeof l.slug === "string" && PRODUCT_BY_SLUG[l.slug]?.status === "live")
    .map((l) => ({ slug: l.slug, option: l.option === "trial" && PRODUCT_BY_SLUG[l.slug].trialPack ? ("trial" as const) : ("standard" as const), qty: Math.min(9, Math.max(1, Math.floor(Number(l.qty) || 1))), subscribe: l.subscribe === true }));
  if (!lines.length) return { error: "Your cart is empty." };

  const a = body.address ?? ({} as CreateOrderBody["address"]);
  const address = { name: cleanName(a.name) || cleanText(a.name, MAX.name), phone: cleanIndianMobile(a.phone) ?? "", line1: cleanText(a.line1, MAX.line), city: cleanText(a.city, MAX.city), state: cleanText(a.state, MAX.city), pin: cleanPin(a.pin) ?? "" };
  if (!address.name || !address.phone || !address.pin || address.line1.length < 4) return { error: "Please check the delivery address." };

  const svc = checkPin(address.pin);
  if (!svc || !svc.serviceable) return { error: "We don't deliver to this PIN code yet." };

  const previous = await db.select({ id: schema.orders.id }).from(schema.orders).where(and(eq(schema.orders.userId, userId))).limit(1);
  const firstOrder = previous.length === 0;
  const offer = body.coupon ? OFFER_BY_CODE[String(body.coupon).toUpperCase()] : undefined;
  const coupon = offer && (!offer.firstOrderOnly || firstOrder) ? offer.code : null;
  const payment = PAY_METHODS.includes(body.payment) ? body.payment : "upi";
  const bill = quote(lines, coupon, body.delivery === "express" && svc.express ? "express" : "standard", payment);

  const isCod = payment === "cod" || payment === "partial-cod";
  if (isCod && !svc.cod) return { error: "Cash on delivery isn't available for this PIN code. Please pay online." };
  if (isCod && lines.some((l) => l.subscribe)) return { error: "Monthly auto-delivery is paid by UPI Autopay, so cash on delivery isn't available for it. Pay online, or switch those items to one-time." };
  if (isCod && bill.total > svc.codLimit) return { error: `Cash on delivery is available up to ₹${svc.codLimit}. Please pay online or use part-prepaid.` };

  let referralCode: string | null = null;
  if (body.attribution?.referral && firstOrder) {
    const ref = await db.query.users.findFirst({ where: eq(schema.users.referralCode, String(body.attribution.referral).toUpperCase().slice(0, 12)) });
    if (ref && ref.id !== userId) referralCode = ref.referralCode;
  }
  const creator = body.attribution?.creator ? await db.query.creators.findFirst({ where: eq(schema.creators.code, String(body.attribution.creator).toUpperCase().slice(0, 20)) }) : undefined;
  const campaign = body.attribution?.campaign ? await db.query.campaigns.findFirst({ where: eq(schema.campaigns.id, String(body.attribution.campaign).slice(0, 40)) }) : undefined;

  const at = nowIso();
  const id = "SB" + Date.now().toString(36).toUpperCase().slice(-7);
  const rowLines: OrderLineRow[] = lines.map((l) => ({ ...l, unitPrice: unitPrice(PRODUCT_BY_SLUG[l.slug], l.option, l.subscribe) }));
  const prepaid = payment === "partial-cod" ? PARTIAL_COD_UPFRONT : isCod ? 0 : bill.total;
  const row = {
    id,
    userId,
    placedAt: at,
    status: "placed",
    payment,
    paymentStatus: isCod && payment === "cod" ? "cod-due" : "pending",
    prepaidAmount: prepaid,
    itemTotal: bill.itemTotal,
    discount: bill.discount,
    deliveryFee: bill.deliveryFee + bill.expressFee + bill.codFee,
    total: bill.total,
    coupon,
    pin: address.pin,
    zone: zoneForPin(address.pin),
    channel: channelFrom(body.attribution),
    campaignId: campaign?.id ?? null,
    creatorId: creator?.id ?? campaign?.creatorId ?? null,
    referralCode,
    firstOrder,
    lines: rowLines,
    address: { ...address, ...(body.giftNote ? { giftNote: cleanText(body.giftNote, 200) } : {}) },
    timeline: [{ status: "placed", at }] as TimelineStep[],
    gstin: body.gstin ? cleanText(body.gstin, 15).toUpperCase() : null,
  };
  await db.insert(schema.orders).values(row);
  await db.insert(schema.addresses).values({ id: newId("adr"), userId, ...address, createdAt: at }).onConflictDoNothing();

  // Retention side effects: pantry entries (estimated start = expected delivery), subscriptions.
  const eta = Date.now() + svc.standardDays[1] * 864e5;
  for (const l of lines) {
    const p = PRODUCT_BY_SLUG[l.slug];
    const per = ROUTINE_META[l.slug]?.servingsPerDay ?? 1;
    const count = parseInt(l.option === "trial" ? p.trialPack!.packCount : p.packCount, 10) || p.days * per;
    let subscriptionId: string | null = null;
    if (l.subscribe) {
      subscriptionId = newId("sub");
      await db.insert(schema.subscriptions).values({ id: subscriptionId, userId, slug: l.slug, option: l.option, qty: l.qty, everyDays: Math.round((count / per) * l.qty), nextShipAt: new Date(eta + (count / per) * l.qty * 864e5 - 5 * 864e5).toISOString(), status: "active", createdAt: at, whatsappAlerts: body.whatsappAlerts === true });
    }
    await db.insert(schema.pantry).values({ id: newId("pan"), userId, slug: l.slug, label: p.name, brand: "Superbeing", servingsTotal: count * l.qty, servingsPerDay: per, startedAt: new Date(eta).toISOString(), unopened: Math.max(0, l.qty - 1), status: "active", source: "order", subscriptionId, createdAt: at });
  }
  if (body.whatsappAlerts === true)
    await db.insert(schema.consents).values({ userId, whatsapp: true, updatedAt: at }).onConflictDoUpdate({ target: schema.consents.userId, set: { whatsapp: true, updatedAt: at } });
  if (referralCode) {
    const ref = await db.query.users.findFirst({ where: eq(schema.users.referralCode, referralCode) });
    if (ref) await db.insert(schema.referrals).values({ id: newId("ref"), referrerId: ref.id, code: referralCode, refereeId: userId, status: "ordered", orderId: id, createdAt: at });
  }
  return { order: row, nextStep: isCod && payment === "cod" ? "confirm-cod" : "pay", payNow: prepaid };
}

export async function getOrder(userId: string, id: string) {
  return db.query.orders.findFirst({ where: and(eq(schema.orders.id, id), eq(schema.orders.userId, userId)) });
}

export async function listOrders(userId: string) {
  return db.select().from(schema.orders).where(eq(schema.orders.userId, userId)).orderBy(desc(schema.orders.placedAt)).limit(50);
}

type Order = typeof schema.orders.$inferSelect;

/** How long after placing an order the post-purchase add-on stays open. */
const ADDON_WINDOW_MS = 30 * 60 * 1000;

async function save(o: Order, patch: Partial<Order>, step?: TimelineStep) {
  const timeline = step ? [...o.timeline, step] : o.timeline;
  await db.update(schema.orders).set({ ...patch, timeline }).where(eq(schema.orders.id, o.id));
  return { ...o, ...patch, timeline };
}

export async function orderAction(userId: string, id: string, action: string, extra: Record<string, unknown> = {}) {
  const o = await getOrder(userId, id);
  if (!o) return { error: "Order not found." };
  const at = nowIso();
  switch (action) {
    case "pay": {
      if (o.paymentStatus !== "pending") return { order: o };
      const ok = extra.outcome !== "fail";
      if (!ok) return { order: await save(o, { paymentStatus: "failed" }, { status: "payment-failed", at, note: "Payment was not completed. You can retry or switch to cash on delivery." }) };
      return { order: await save(o, { paymentStatus: o.payment === "partial-cod" ? "partially-paid" : "paid" }, { status: "paid", at, note: o.payment === "partial-cod" ? `₹${o.prepaidAmount} paid now, ₹${o.total - o.prepaidAmount} on delivery` : `Paid by ${o.payment.toUpperCase()}` }) };
    }
    case "addon": {
      // Post-purchase one-tap add-on: the routine partner at 10% off, while the order is still being packed.
      const slug = String(extra.slug ?? "");
      const partner = PRODUCT_BY_SLUG[slug];
      const eligible = o.lines.some((l) => !l.subscribe && l.option === "standard" && partnerOf(l.slug)?.slug === slug) && !o.lines.some((l) => l.slug === slug);
      if (!partner || !eligible) return { error: "This add-on isn't available for this order." };
      if (o.status !== "placed" || Date.now() - Date.parse(o.placedAt) > ADDON_WINDOW_MS) return { error: "This order is already being packed, so it can't be changed now." };
      const price = Math.round(partner.price * (1 - ROUTINE_OFF));
      const paid = o.paymentStatus === "paid";
      // If the add-on lifts the order past the free-delivery threshold, take the delivery fee back off.
      const deliveryBack = o.itemTotal < FREE_SHIPPING_AT && o.itemTotal + price >= FREE_SHIPPING_AT && o.deliveryFee >= DELIVERY_FEE ? DELIVERY_FEE : 0;
      const patch: Partial<Order> = {
        lines: [...o.lines, { slug, option: "standard", qty: 1, subscribe: false, unitPrice: price }],
        itemTotal: o.itemTotal + price,
        deliveryFee: o.deliveryFee - deliveryBack,
        total: o.total + price - deliveryBack,
        ...(paid ? { paymentStatus: "partially-paid", prepaidAmount: o.total } : {}),
      };
      return { order: await save(o, patch, { status: "add-on", at, note: `Added ${partner.name} for ₹${price}${paid ? ", paid on delivery" : ""}${deliveryBack ? ". Delivery is now free" : ""}` }) };
    }
    case "confirm-cod":
      return { order: await save(o, {}, { status: "cod-confirmed", at, note: "Cash on delivery confirmed" }) };
    case "cancel": {
      if (!["placed", "packed"].includes(o.status)) return { error: "This order has already shipped. You can refuse it at the door or request a return after delivery." };
      await db.update(schema.pantry).set({ status: "removed" }).where(and(eq(schema.pantry.userId, userId), eq(schema.pantry.source, "order"), eq(schema.pantry.createdAt, o.placedAt)));
      return { order: await save(o, { status: "cancelled", paymentStatus: o.paymentStatus === "paid" ? "refunded" : o.paymentStatus }, { status: "cancelled", at, note: o.paymentStatus === "paid" ? "Refund started to your original payment method (3–5 working days)" : undefined }) };
    }
    case "return": {
      if (o.status !== "delivered") return { error: "Returns open once the order is delivered." };
      const reason = cleanText(extra.reason, 300) || "Not specified";
      await db.insert(schema.tickets).values({ id: newId("tkt"), userId, orderId: o.id, kind: "refund", message: `Return request: ${reason}`, status: "open", createdAt: at });
      return { order: await save(o, { status: "return-requested" }, { status: "return-requested", at, note: reason }) };
    }
    case "advance": {
      // Demo control: moves the order one step along so tracking, pantry and referral flows can be seen.
      const i = STEPS.indexOf(o.status as (typeof STEPS)[number]);
      if (i < 0 || i === STEPS.length - 1) return { order: o };
      const next = STEPS[i + 1];
      const patch: Partial<Order> = { status: next };
      if (next === "delivered" && o.paymentStatus !== "paid") patch.paymentStatus = "paid";
      if (next === "delivered" && o.referralCode) await db.update(schema.referrals).set({ status: "rewarded" }).where(eq(schema.referrals.orderId, o.id));
      if (next === "delivered") await db.update(schema.pantry).set({ startedAt: at }).where(and(eq(schema.pantry.userId, userId), eq(schema.pantry.source, "order"), eq(schema.pantry.createdAt, o.placedAt)));
      return { order: await save(o, patch, { status: next, at }) };
    }
    default:
      return { error: "Unknown action." };
  }
}
