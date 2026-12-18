import { desc, eq, gte, sql } from "drizzle-orm";
import { IDEAS } from "@/data/ideas";
import { PRODUCT_BY_SLUG } from "@/data/products";
import { cacByCampaign, contribution, DEFAULT_COSTS, firewall, HEAD_TARGET, rollup, targetModel, type Campaign, type Channel, type CostConfig, type EconRow, type PayMethod, type PromoProposal, type Zone } from "@/engines/economics";
import { cleanCoupon, cleanText } from "@/lib/validate";
import { db, ready, schema } from "@/server/db/client";
import { seed, wipeDemo } from "@/server/db/seed";
import { addCroChange, croReport } from "@/server/cro";
import { ADMIN_PASSWORD, bad, isAdmin, nowIso, readJson, setAdminCookie } from "@/server/session";

async function costs(): Promise<CostConfig> {
  const row = await db.query.settings.findFirst({ where: eq(schema.settings.key, "costs") });
  return (row?.value as CostConfig) ?? DEFAULT_COSTS;
}

const FUNNEL = ["page_view", "body_zone_tap", "finder_start", "finder_complete", "guide_open", "search", "pdp_view", "pdp_3d_interact", "ingredient_tap", "compare_use", "add_to_cart", "trial_add", "checkout_start", "payment_attempt", "payment_success"];

/** Internal dashboards (Modules 61–63, 66). Admin cookie required. */
export async function GET() {
  await ready();
  if (!(await isAdmin())) return bad("Sign in as admin.", 401);
  const cfg = await costs();
  const orders = await db.select().from(schema.orders).orderBy(desc(schema.orders.placedAt));
  const rows: EconRow[] = orders.map((o) => ({
    id: o.id,
    customerId: o.userId,
    placedAt: o.placedAt,
    firstOrder: o.firstOrder,
    pin: o.pin,
    zone: o.zone as Zone,
    channel: o.channel as Channel,
    campaignId: o.campaignId,
    creatorId: o.creatorId,
    payment: o.payment as PayMethod,
    slugs: o.lines.map((l) => l.slug),
    status: (["rto", "cancelled", "delivered", "refunded"].includes(o.status) ? (o.status === "refunded" ? "returned" : o.status) : "shipped") as EconRow["status"],
    c: contribution({ lines: o.lines, discount: o.discount, deliveryFee: o.deliveryFee, payment: o.payment as PayMethod, zone: o.zone as Zone, channel: o.channel as Channel }, cfg),
  }));
  // Realised economics: RTO orders lose the freight both ways and earn nothing.
  for (const r of rows) if (r.status === "rto" || r.status === "returned") r.c = { ...r.c, netRevenue: 0, contribution: Math.round(-(r.c.freight * 2 + r.c.packaging + r.c.fulfilment + r.c.paymentCost)), margin: 0 };

  const live = rows.filter((r) => r.status !== "cancelled");
  const campaigns = (await db.select().from(schema.campaigns)) as Campaign[];
  const creators = await db.select().from(schema.creators);
  const since = new Date(Date.now() - 30 * 864e5).toISOString();
  const counts = await db.select({ name: schema.events.name, n: sql<number>`count(*)` }).from(schema.events).where(gte(schema.events.at, since)).groupBy(schema.events.name);
  const zero = await db.select({ props: schema.events.props }).from(schema.events).where(eq(schema.events.name, "search_zero")).limit(500);
  const zeroTerms = Object.entries(zero.reduce<Record<string, number>>((m, e) => { const q = String((e.props as { q?: string } | null)?.q ?? "").toLowerCase(); if (q) m[q] = (m[q] ?? 0) + 1; return m; }, {})).sort((a, b) => b[1] - a[1]).slice(0, 8);
  const tickets = await db.select().from(schema.tickets).orderBy(desc(schema.tickets.createdAt)).limit(20);
  const waitlist = await db.select({ slug: schema.waitlist.slug, n: sql<number>`count(*)` }).from(schema.waitlist).groupBy(schema.waitlist.slug);
  const coupons = await db.select().from(schema.coupons).orderBy(desc(schema.coupons.createdAt));
  const voteRows = await db.select({ idea: schema.votes.idea, n: sql<number>`count(*)` }).from(schema.votes).groupBy(schema.votes.idea);
  const sum = (k: keyof EconRow["c"]) => Math.round(live.reduce((n, r) => n + (r.c[k] as number), 0));
  const delivered = rows.filter((r) => r.status === "delivered").length;
  const codOrders = rows.filter((r) => r.payment === "cod" || r.payment === "partial-cod");

  return Response.json({
    demoData: orders.some((o) => o.demo),
    costs: cfg,
    totals: {
      orders: live.length,
      customers: new Set(live.map((r) => r.customerId)).size,
      netRevenue: sum("netRevenue"),
      contribution: sum("contribution"),
      margin: sum("netRevenue") ? Math.round((sum("contribution") / sum("netRevenue")) * 1000) / 10 : 0,
      aov: live.length ? Math.round(live.reduce((n, r) => n + r.c.grossInclGst, 0) / live.length) : 0,
      rtoRate: codOrders.length ? Math.round((codOrders.filter((r) => r.status === "rto").length / codOrders.length) * 1000) / 10 : 0,
      deliveredRate: rows.length ? Math.round((delivered / rows.length) * 1000) / 10 : 0,
      refunds: rows.filter((r) => r.status === "returned").length,
    },
    waterfall: (["netRevenue", "cogs", "packaging", "paymentCost", "fulfilment", "freight", "expectedRto", "expectedReturns", "commission", "support", "contribution"] as const).map((k) => ({ key: k, value: sum(k) })),
    bySku: rollup(live, (r) => r.slugs).map((x) => ({ ...x, label: PRODUCT_BY_SLUG[x.key]?.name ?? x.key })),
    byPincode: rollup(live, (r) => r.pin.slice(0, 3) + "xxx").slice(0, 12),
    byChannel: rollup(live, (r) => r.channel),
    byZone: rollup(live, (r) => r.zone),
    byPayment: rollup(live, (r) => r.payment),
    byCreator: rollup(live, (r) => r.creatorId).map((x) => ({ ...x, label: creators.find((c) => c.id === x.key)?.name ?? x.key })),
    cac: cacByCampaign(rows, campaigns),
    funnel: FUNNEL.map((name) => ({ name, n: counts.find((c) => c.name === name)?.n ?? 0 })),
    zeroResultSearches: zeroTerms,
    tickets,
    waitlist,
    coupons,
    // Build It With Us: measured demand for the head's white-space ideas, highest first.
    demand: IDEAS.map((i) => ({ id: i.id, n: i.n, name: i.name, kind: i.kind, confidence: i.confidence, votes: Number(voteRows.find((v) => v.idea === i.id)?.n ?? 0) })).sort((a, b) => b.votes - a.votes || a.n - b.n),
    // The head's unit model beside what the orders in this database actually show.
    target: {
      inputs: HEAD_TARGET,
      model: targetModel(HEAD_TARGET),
      actual: {
        orderValue: live.length ? Math.round(live.reduce((n, r) => n + r.c.grossInclGst, 0) / live.length) : 0,
        contributionPerOrder: live.length ? Math.round(sum("contribution") / live.length) : 0,
        repeatRate: (() => { const by = new Map<string, number>(); for (const r of live) by.set(r.customerId, (by.get(r.customerId) ?? 0) + 1); return by.size ? Math.round(([...by.values()].filter((n) => n > 1).length / by.size) * 1000) / 10 : 0; })(),
      },
    },
    cro: await croReport(30),
    recentOrders: orders.slice(0, 12).map((o) => ({ id: o.id, placedAt: o.placedAt, total: o.total, status: o.status, payment: o.payment, channel: o.channel, contribution: rows.find((r) => r.id === o.id)?.c.contribution ?? 0 })),
  });
}

export async function POST(req: Request) {
  await ready();
  const b = await readJson<{ action?: string; password?: string; proposal?: PromoProposal & { code?: string } }>(req);
  if (!b?.action) return bad("Invalid request.");
  if (b.action === "login") {
    if (b.password !== ADMIN_PASSWORD) return bad("Wrong password.", 401);
    await setAdminCookie();
    return Response.json({ ok: true });
  }
  if (!(await isAdmin())) return bad("Sign in as admin.", 401);

  if (b.action === "firewall" || b.action === "create-coupon") {
    const p = b.proposal;
    if (!p?.kind) return bad("Describe the promotion.");
    const proposal: PromoProposal = { kind: p.kind, name: String(p.name ?? "").slice(0, 60), rate: Math.max(0, Math.min(0.9, Number(p.rate) || 0)), flat: Math.max(0, Number(p.flat) || 0), minOrder: Math.max(0, Number(p.minOrder) || 0), freeShipping: !!p.freeShipping, expectedCac: p.expectedCac != null ? Number(p.expectedCac) : undefined, payment: p.payment, zone: p.zone };
    const result = firewall(proposal, await costs());
    if (b.action === "create-coupon") {
      const code = cleanCoupon(p.code ?? "");
      if (!code) return bad("Enter a code (letters and numbers).");
      if (result.verdict === "reject") return Response.json({ result, created: false });
      await db.insert(schema.coupons).values({ code, kind: proposal.kind, rate: proposal.rate ?? 0, flat: proposal.flat ?? 0, minOrder: proposal.minOrder ?? 0, status: result.verdict === "approve" ? "active" : "pending-approval", firewall: result as unknown as Record<string, unknown>, createdAt: nowIso() }).onConflictDoNothing();
      return Response.json({ result, created: true });
    }
    return Response.json({ result });
  }
  if (b.action === "cro_change") {
    const label = cleanText((b as { label?: unknown }).label, 120);
    const date = String((b as { date?: unknown }).date ?? "").slice(0, 10);
    if (!label || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return bad("Add a short label and a date.");
    return Response.json({ changes: await addCroChange(label, date) });
  }
  if (b.action === "reseed") {
    await wipeDemo(db);
    await seed(db);
    return Response.json({ ok: true });
  }
  return bad("Unknown action.");
}
