/**
 * Demo seed. Fills an empty database with clearly-flagged sample rows (demo = 1) so the admin
 * dashboards (contribution profit, CAC, funnel) have something real to calculate from.
 * Deterministic (seeded PRNG), so every fresh database shows the same numbers.
 *
 * No reviews are seeded: verified-purchase reviews only ever come from real orders.
 */

import { sql } from "drizzle-orm";
import { LIVE_PRODUCTS } from "@/data/products";
import { unitPrice } from "@/lib/pricing";
import { zoneForPin, DEFAULT_COSTS, type Channel, type PayMethod } from "@/engines/economics";
import type { Db } from "./client";
import { campaigns, creators, events, orders, referrals, settings, users, type OrderLineRow, type TimelineStep } from "./schema";

function prng(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const PINS = ["560001", "560034", "560076", "560102", "400050", "110017", "600040", "500032", "411014", "700019", "380015", "122002", "682016", "641002", "302017", "226010", "800001", "751024", "452001", "781006"];

const CREATORS = [
  { id: "cr_ananya", name: "Ananya (fitness)", handle: "@ananya.lifts", code: "ANANYA10", commission: 0.12 },
  { id: "cr_rahul", name: "Rahul (runner)", handle: "@rahulruns", code: "RAHUL10", commission: 0.12 },
  { id: "cr_meera", name: "Meera (nutritionist)", handle: "@meera.eats", code: "MEERA10", commission: 0.1 },
];

const CAMPAIGNS: { id: string; name: string; channel: Channel; creatorId: string | null; slug: string | null; spend: number }[] = [
  { id: "cmp_meta_gut", name: "Meta: Gut Comfort video", channel: "paid-social", creatorId: null, slug: "bloat-gut-reset", spend: 96000 },
  { id: "cmp_meta_hydra", name: "Meta: Hot Day hydration", channel: "paid-social", creatorId: null, slug: "hydra-zero", spend: 54000 },
  { id: "cmp_google_brand", name: "Google: brand + ingredient search", channel: "search", creatorId: null, slug: null, spend: 38000 },
  { id: "cmp_cr_ananya", name: "Creator: Ananya gym routine", channel: "creator", creatorId: "cr_ananya", slug: "hydra-move", spend: 25000 },
  { id: "cmp_cr_rahul", name: "Creator: Rahul long-run kit", channel: "creator", creatorId: "cr_rahul", slug: "hydra-move", spend: 18000 },
  { id: "cmp_cr_meera", name: "Creator: Meera veg gaps", channel: "creator", creatorId: "cr_meera", slug: "indian-vegetarian-complete", spend: 30000 },
];

const FUNNEL: [string, number][] = [
  ["page_view", 1],
  ["body_zone_tap", 0.22],
  ["finder_start", 0.16],
  ["finder_complete", 0.11],
  ["guide_open", 0.09],
  ["search", 0.14],
  ["search_zero", 0.012],
  ["pdp_view", 0.48],
  ["pdp_3d_interact", 0.17],
  ["ingredient_tap", 0.09],
  ["compare_use", 0.05],
  ["add_to_cart", 0.12],
  ["trial_add", 0.03],
  ["checkout_start", 0.07],
  ["payment_attempt", 0.055],
  ["payment_success", 0.047],
];

export async function seedIfEmpty(db: Db) {
  const [{ n }] = await db.select({ n: sql<number>`count(*)` }).from(orders);
  if (n > 0) return;
  await seed(db);
}

export async function seed(db: Db) {
  const rand = prng(20261126);
  const pick = <T,>(xs: T[]) => xs[Math.floor(rand() * xs.length)];
  const now = Date.now();
  const iso = (t: number) => new Date(t).toISOString();

  await db.insert(settings).values({ key: "costs", value: DEFAULT_COSTS }).onConflictDoNothing();
  await db.insert(creators).values(CREATORS.map((c) => ({ ...c, demo: true }))).onConflictDoNothing();
  await db.insert(campaigns).values(CAMPAIGNS.map((c) => ({ ...c, startedAt: iso(now - 120 * 864e5), demo: true }))).onConflictDoNothing();

  const userRows: (typeof users.$inferInsert)[] = [];
  const orderRows: (typeof orders.$inferInsert)[] = [];
  const referralRows: (typeof referrals.$inferInsert)[] = [];
  const weights = LIVE_PRODUCTS.map((p) => (p.slug === "bloat-gut-reset" ? 5 : p.slug.startsWith("hydra") ? 4 : p.slug === "indian-vegetarian-complete" ? 3 : 1.5));
  const totalW = weights.reduce((a, b) => a + b, 0);
  const pickProduct = () => {
    let r = rand() * totalW;
    for (let i = 0; i < LIVE_PRODUCTS.length; i++) if ((r -= weights[i]) <= 0) return LIVE_PRODUCTS[i];
    return LIVE_PRODUCTS[0];
  };

  for (let i = 0; i < 190; i++) {
    const uid = `demo_u${i}`;
    userRows.push({ id: uid, phone: null, name: `Demo customer ${i + 1}`, anonymous: false, referralCode: `SB${(1000 + i).toString(36).toUpperCase()}`, createdAt: iso(now - 120 * 864e5), demo: true });
    const r = rand();
    const channel: Channel = r < 0.32 ? "paid-social" : r < 0.47 ? "search" : r < 0.65 ? "creator" : r < 0.75 ? "referral" : r < 0.83 ? "whatsapp" : "organic";
    const campaign =
      channel === "paid-social" ? pick(CAMPAIGNS.filter((c) => c.channel === "paid-social"))
      : channel === "search" ? CAMPAIGNS[2]
      : channel === "creator" ? pick(CAMPAIGNS.filter((c) => c.channel === "creator"))
      : null;
    const pin = pick(PINS);
    const firstAt = now - Math.floor(rand() * 115 + 3) * 864e5;
    const repeats = rand() < 0.42 ? (rand() < 0.4 ? 2 : 1) : 0;
    if (channel === "referral") referralRows.push({ id: `demo_ref${i}`, referrerId: `demo_u${Math.max(0, i - 7)}`, code: `SB${(1000 + Math.max(0, i - 7)).toString(36).toUpperCase()}`, refereeId: uid, status: "rewarded", createdAt: iso(firstAt - 864e5), demo: true });

    for (let k = 0; k <= repeats; k++) {
      const at = firstAt + k * Math.floor(25 + rand() * 20) * 864e5;
      if (at > now) break;
      const nLines = rand() < 0.62 ? 1 : 2;
      const lines: OrderLineRow[] = [];
      for (let j = 0; j < nLines; j++) {
        const p = pickProduct();
        if (lines.some((l) => l.slug === p.slug)) continue;
        const option = p.trialPack && k === 0 && rand() < 0.45 ? "trial" : "standard";
        const subscribe = k > 0 && rand() < 0.35;
        lines.push({ slug: p.slug, option, qty: 1, subscribe, unitPrice: unitPrice(p, option, subscribe) });
      }
      const itemTotal = lines.reduce((n, l) => n + l.unitPrice * l.qty, 0);
      const discount = k === 0 && rand() < 0.55 ? Math.round(itemTotal * 0.1) : itemTotal >= 1999 ? Math.round(itemTotal * 0.05) : 0;
      const deliveryFee = itemTotal >= 999 ? 0 : 79;
      const pr = rand();
      const payment: PayMethod = pr < 0.46 ? "upi" : pr < 0.56 ? "card" : pr < 0.6 ? "wallet" : pr < 0.66 ? "partial-cod" : "cod";
      const isCod = payment === "cod" || payment === "partial-cod";
      const sr = rand();
      const age = (now - at) / 864e5;
      const status = age < 3 ? "shipped" : sr < (isCod ? 0.15 : 0.02) ? "rto" : sr < 0.18 ? "cancelled" : sr < 0.19 ? "refunded" : "delivered";
      const timeline: TimelineStep[] = [{ status: "placed", at: iso(at) }];
      if (status !== "cancelled") timeline.push({ status: "shipped", at: iso(at + 864e5) });
      if (status === "delivered" || status === "refunded") timeline.push({ status: "delivered", at: iso(at + 3 * 864e5) });
      if (status === "rto") timeline.push({ status: "rto", at: iso(at + 5 * 864e5), note: "Not accepted at the door" });
      if (status === "cancelled") timeline.push({ status: "cancelled", at: iso(at + 2 * 36e5) });
      if (status === "refunded") timeline.push({ status: "refunded", at: iso(at + 9 * 864e5) });
      orderRows.push({
        id: `DEMO-${i}-${k}`,
        userId: uid,
        placedAt: iso(at),
        status,
        payment,
        paymentStatus: status === "rto" || status === "cancelled" ? "failed" : isCod && status !== "delivered" ? "cod-due" : "paid",
        prepaidAmount: payment === "partial-cod" ? 99 : isCod ? 0 : itemTotal - discount + deliveryFee,
        itemTotal,
        discount,
        deliveryFee,
        total: itemTotal - discount + deliveryFee,
        coupon: discount ? (k === 0 ? "FIRSTLABEL" : "ROUTINE5") : null,
        pin,
        zone: zoneForPin(pin),
        channel: k === 0 ? channel : rand() < 0.5 ? "whatsapp" : "organic",
        campaignId: k === 0 ? (campaign?.id ?? null) : null,
        creatorId: k === 0 ? (campaign?.creatorId ?? null) : null,
        referralCode: null,
        firstOrder: k === 0,
        lines,
        address: { name: `Demo customer ${i + 1}`, city: "Demo", pin },
        timeline,
        demo: true,
      });
    }
  }

  await db.insert(users).values(userRows).onConflictDoNothing();
  for (let i = 0; i < orderRows.length; i += 100) await db.insert(orders).values(orderRows.slice(i, i + 100)).onConflictDoNothing();
  if (referralRows.length) await db.insert(referrals).values(referralRows).onConflictDoNothing();

  // Funnel events: daily counts for the last 30 days, scaled from ~180 visitors a day.
  const eventRows: (typeof events.$inferInsert)[] = [];
  for (let d = 0; d < 30; d++) {
    const visitors = Math.round(150 + rand() * 70);
    for (const [name, ratio] of FUNNEL) {
      const count = Math.round(visitors * ratio * (0.85 + rand() * 0.3));
      for (let k = 0; k < count; k++) eventRows.push({ name, at: iso(now - d * 864e5 - Math.floor(rand() * 864e5)), sessionId: `demo_s${d}_${k}`, demo: true, props: name === "search_zero" ? { q: pick(["keto", "kids gummies", "creatine", "melatonin", "biotin gummies"]) } : null });
    }
  }
  for (let i = 0; i < eventRows.length; i += 400) await db.insert(events).values(eventRows.slice(i, i + 400));
}

export async function wipeDemo(db: Db) {
  for (const t of [orders, users, referrals, events, campaigns, creators]) await db.delete(t).where(sql`demo = 1`);
}
