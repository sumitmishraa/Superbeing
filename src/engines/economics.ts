/**
 * Profitability engine (Modules 61–63): contribution profit per order, roll-ups, CAC intelligence and
 * the promotion firewall. Pure functions; the admin API feeds them rows from the database.
 *
 *   Net Revenue (ex-GST)
 * − COGS − Packaging − Payment cost − Fulfilment − Freight − Expected RTO − Expected returns
 * − Discount (already out of net revenue, reported separately) − Commission − Variable support
 * = Contribution Profit
 *
 * ALL COST INPUTS ARE DEMO ASSUMPTIONS until finance supplies real ones (see DEFAULT_COSTS).
 */

export type PayMethod = "upi" | "card" | "wallet" | "netbanking" | "cod" | "partial-cod";
export type Zone = "local" | "metro" | "regional" | "national";
export type Channel = "organic" | "paid-social" | "search" | "creator" | "referral" | "whatsapp" | "marketplace" | "email";

export interface CostConfig {
  gstRate: number;
  /** Landed cost of one standard pack, by slug. Trial packs use trialCogsRatio of it. */
  cogs: Record<string, number>;
  trialCogsRatio: number;
  packagingPerOrder: number;
  packagingPerUnit: number;
  paymentFeePct: Record<PayMethod, number>;
  codHandlingFee: number;
  fulfilmentPerOrder: number;
  freight: Record<Zone, number>;
  rtoRate: Record<"prepaid" | "cod", number>;
  returnRate: number;
  commission: Partial<Record<Channel, number>>;
  supportPerOrder: number;
  /** Firewall thresholds on contribution margin. */
  approveAtMargin: number;
  rejectBelowMargin: number;
}

/** DEMO cost assumptions (realistic for Indian D2C supplements, not Superbeing's actual numbers). */
export const DEFAULT_COSTS: CostConfig = {
  gstRate: 0.18,
  cogs: {
    "bloat-gut-reset": 390, "daily-fibre-gap": 300, "gut-brain-nutrition": 430, "night-recovery-magnesium": 320,
    "stresscalm-nutrition": 600, "brain-age-40-plus": 480, "indian-vegetarian-complete": 520, "omega-precision": 420,
    "satiety-craving-control": 340, "hydra-move": 160, "hydra-zero": 150, "hair-root": 600,
    "women-monthly-nutrition": 560, "collagen-glow-matrix": 560, massbuild: 640, "super-men-cleartone": 760,
  },
  trialCogsRatio: 0.56,
  packagingPerOrder: 28,
  packagingPerUnit: 6,
  paymentFeePct: { upi: 0, card: 0.0199, wallet: 0.0199, netbanking: 0.0149, cod: 0, "partial-cod": 0 },
  codHandlingFee: 35,
  fulfilmentPerOrder: 32,
  freight: { local: 42, metro: 62, regional: 78, national: 105 },
  rtoRate: { prepaid: 0.02, cod: 0.17 },
  returnRate: 0.015,
  commission: { creator: 0.12, marketplace: 0.18, referral: 0.0 },
  supportPerOrder: 14,
  approveAtMargin: 0.3,
  rejectBelowMargin: 0.15,
};

export interface OrderEconLine {
  slug: string;
  option: "standard" | "trial";
  qty: number;
  /** What the shopper paid per unit, incl. GST, after monthly savings, before coupon. */
  unitPrice: number;
}

export interface OrderEconInput {
  lines: OrderEconLine[];
  discount: number;
  deliveryFee: number;
  payment: PayMethod;
  zone: Zone;
  channel: Channel;
  /** Referral reward funded by us (counted as discount-like cost). */
  referralReward?: number;
}

export interface Contribution {
  grossInclGst: number;
  netRevenue: number;
  cogs: number;
  packaging: number;
  paymentCost: number;
  fulfilment: number;
  freight: number;
  expectedRto: number;
  expectedReturns: number;
  discount: number;
  commission: number;
  support: number;
  contribution: number;
  margin: number;
}

const r2 = (n: number) => Math.round(n * 100) / 100;

export function contribution(o: OrderEconInput, c: CostConfig = DEFAULT_COSTS): Contribution {
  const itemTotal = o.lines.reduce((n, l) => n + l.unitPrice * l.qty, 0);
  const grossInclGst = itemTotal - o.discount - (o.referralReward ?? 0) + o.deliveryFee;
  const netRevenue = grossInclGst / (1 + c.gstRate);
  const units = o.lines.reduce((n, l) => n + l.qty, 0);
  const cogs = o.lines.reduce((n, l) => n + (c.cogs[l.slug] ?? itemTotal * 0.3) * (l.option === "trial" ? c.trialCogsRatio : 1) * l.qty, 0);
  const packaging = c.packagingPerOrder + c.packagingPerUnit * units;
  const isCod = o.payment === "cod" || o.payment === "partial-cod";
  const paymentCost = grossInclGst * c.paymentFeePct[o.payment] + (isCod ? c.codHandlingFee : 0);
  const fulfilment = c.fulfilmentPerOrder;
  const freight = c.freight[o.zone];
  // An RTO costs forward + reverse freight and the packaging; goods come back to stock.
  const expectedRto = c.rtoRate[isCod ? "cod" : "prepaid"] * (freight * 2 + packaging);
  const expectedReturns = c.returnRate * netRevenue;
  const commission = (c.commission[o.channel] ?? 0) * (netRevenue - o.deliveryFee / (1 + c.gstRate));
  const support = c.supportPerOrder;
  const costs = cogs + packaging + paymentCost + fulfilment + freight + expectedRto + expectedReturns + commission + support;
  const contributionProfit = netRevenue - costs;
  return {
    grossInclGst: r2(grossInclGst),
    netRevenue: r2(netRevenue),
    cogs: r2(cogs),
    packaging: r2(packaging),
    paymentCost: r2(paymentCost),
    fulfilment: r2(fulfilment),
    freight: r2(freight),
    expectedRto: r2(expectedRto),
    expectedReturns: r2(expectedReturns),
    discount: r2(o.discount + (o.referralReward ?? 0)),
    commission: r2(commission),
    support: r2(support),
    contribution: r2(contributionProfit),
    margin: netRevenue > 0 ? r2(contributionProfit / netRevenue) : 0,
  };
}

/* ───────── Roll-ups ───────── */

export interface EconRow {
  id: string;
  customerId: string;
  placedAt: string;
  firstOrder: boolean;
  pin: string;
  zone: Zone;
  channel: Channel;
  campaignId: string | null;
  creatorId: string | null;
  payment: PayMethod;
  slugs: string[];
  c: Contribution;
  status: "placed" | "shipped" | "delivered" | "rto" | "returned" | "cancelled";
}

export interface Rollup {
  key: string;
  orders: number;
  revenue: number;
  contribution: number;
  margin: number;
  aov: number;
}

export function rollup(rows: EconRow[], keyOf: (r: EconRow) => string | string[] | null): Rollup[] {
  const map = new Map<string, { orders: number; revenue: number; contribution: number; gross: number }>();
  for (const r of rows) {
    if (r.status === "cancelled") continue;
    const keys = keyOf(r);
    for (const k of Array.isArray(keys) ? keys : keys ? [keys] : []) {
      const m = map.get(k) ?? { orders: 0, revenue: 0, contribution: 0, gross: 0 };
      const share = Array.isArray(keys) ? 1 / keys.length : 1;
      m.orders += share;
      m.revenue += r.c.netRevenue * share;
      m.contribution += r.c.contribution * share;
      m.gross += r.c.grossInclGst * share;
      map.set(k, m);
    }
  }
  return [...map.entries()]
    .map(([key, m]) => ({ key, orders: Math.round(m.orders * 10) / 10, revenue: Math.round(m.revenue), contribution: Math.round(m.contribution), margin: m.revenue ? r2(m.contribution / m.revenue) : 0, aov: m.orders ? Math.round(m.gross / m.orders) : 0 }))
    .sort((a, b) => b.contribution - a.contribution);
}

/* ───────── CAC intelligence ───────── */

export interface Campaign {
  id: string;
  name: string;
  channel: Channel;
  creatorId: string | null;
  spend: number;
  /** Product the campaign promoted, if any. */
  slug: string | null;
}

export interface CacRow {
  campaign: Campaign;
  newCustomers: number;
  cac: number | null;
  firstOrderContribution: number;
  day45Repeat: number;
  day90ContributionPerCustomer: number;
  paybackOrders: number | null;
  verdict: "scale" | "hold" | "cut";
}

const DAY = 864e5;

/**
 * CAC per campaign with Day-45 repeat and Day-90 contribution per acquired customer.
 * `cacCeiling` defaults to the Day-90 contribution the business is willing to spend to acquire.
 */
export function cacByCampaign(rows: EconRow[], campaigns: Campaign[], now = Date.now()): CacRow[] {
  const byCustomer = new Map<string, EconRow[]>();
  for (const r of rows) if (r.status !== "cancelled") byCustomer.set(r.customerId, [...(byCustomer.get(r.customerId) ?? []), r]);
  for (const list of byCustomer.values()) list.sort((a, b) => a.placedAt.localeCompare(b.placedAt));

  return campaigns.map((campaign) => {
    const firsts = rows.filter((r) => r.firstOrder && r.campaignId === campaign.id && r.status !== "cancelled");
    const n = firsts.length;
    let repeat45 = 0;
    let eligible45 = 0;
    let contrib90 = 0;
    for (const f of firsts) {
      const t0 = Date.parse(f.placedAt);
      const list = byCustomer.get(f.customerId) ?? [];
      if (now - t0 >= 45 * DAY) {
        eligible45++;
        if (list.some((r) => r.id !== f.id && Date.parse(r.placedAt) - t0 <= 45 * DAY)) repeat45++;
      }
      contrib90 += list.filter((r) => Date.parse(r.placedAt) - t0 <= 90 * DAY && r.status !== "rto").reduce((s, r) => s + r.c.contribution, 0);
    }
    const cac = n ? Math.round(campaign.spend / n) : null;
    const firstContribution = n ? Math.round(firsts.reduce((s, r) => s + r.c.contribution, 0) / n) : 0;
    const d90 = n ? Math.round(contrib90 / n) : 0;
    const avgOrderContribution = firstContribution || 1;
    const paybackOrders = cac != null && avgOrderContribution > 0 ? Math.round((cac / avgOrderContribution) * 10) / 10 : null;
    const verdict: CacRow["verdict"] = cac == null ? "hold" : d90 >= cac ? "scale" : d90 >= cac * 0.6 ? "hold" : "cut";
    return { campaign, newCustomers: n, cac, firstOrderContribution: firstContribution, day45Repeat: eligible45 ? r2(repeat45 / eligible45) : 0, day90ContributionPerCustomer: d90, paybackOrders, verdict };
  });
}

/* ───────── Profitability firewall ───────── */

export interface PromoProposal {
  kind: "coupon" | "free-shipping" | "bundle" | "creator-code" | "marketplace-offer";
  name: string;
  /** Percent off item total (0–1). */
  rate?: number;
  /** Flat rupees off. */
  flat?: number;
  minOrder?: number;
  /** Representative basket the promo will mostly apply to. Defaults to the store's typical basket. */
  basket?: OrderEconLine[];
  freeShipping?: boolean;
  channel?: Channel;
  payment?: PayMethod;
  zone?: Zone;
  /** Expected CAC for buyers this promo brings in (optional). */
  expectedCac?: number;
}

export interface FirewallResult {
  verdict: "approve" | "needs-approval" | "reject";
  margin: number;
  contribution: number;
  afterCac: number | null;
  reasons: string[];
  breakdown: Contribution;
}

export const TYPICAL_BASKET: OrderEconLine[] = [
  { slug: "hair-root", option: "standard", qty: 1, unitPrice: 1899 },
  { slug: "indian-vegetarian-complete", option: "standard", qty: 1, unitPrice: 1799 },
];

export function firewall(p: PromoProposal, c: CostConfig = DEFAULT_COSTS): FirewallResult {
  const basket = p.basket?.length ? p.basket : TYPICAL_BASKET;
  const itemTotal = basket.reduce((n, l) => n + l.unitPrice * l.qty, 0);
  const discount = Math.round(itemTotal * (p.rate ?? 0) + (p.flat ?? 0));
  const deliveryFee = p.freeShipping ? 0 : itemTotal >= 2999 ? 0 : 79;
  const breakdown = contribution(
    { lines: basket, discount, deliveryFee, payment: p.payment ?? "cod", zone: p.zone ?? "regional", channel: p.channel ?? (p.kind === "creator-code" ? "creator" : p.kind === "marketplace-offer" ? "marketplace" : "paid-social") },
    c,
  );
  const reasons: string[] = [];
  const afterCac = p.expectedCac != null ? Math.round(breakdown.contribution - p.expectedCac) : null;
  if (p.minOrder != null && p.minOrder < itemTotal * 0.5) reasons.push(`Minimum order ₹${p.minOrder} is low against a ₹${itemTotal} basket. Small orders will carry the same fixed costs.`);
  if (breakdown.margin < c.rejectBelowMargin) reasons.push(`Contribution margin ${(breakdown.margin * 100).toFixed(1)}% is below the ${(c.rejectBelowMargin * 100).toFixed(0)}% floor (worst-case COD, regional delivery).`);
  else if (breakdown.margin < c.approveAtMargin) reasons.push(`Contribution margin ${(breakdown.margin * 100).toFixed(1)}% is under the ${(c.approveAtMargin * 100).toFixed(0)}% auto-approve line.`);
  if (afterCac != null && afterCac < 0) reasons.push(`After an expected CAC of ₹${p.expectedCac}, the first order loses ₹${Math.abs(afterCac)}. It only pays back if customers repeat.`);
  const verdict = breakdown.margin < c.rejectBelowMargin ? "reject" : breakdown.margin < c.approveAtMargin || (afterCac != null && afterCac < 0) ? "needs-approval" : "approve";
  if (verdict === "approve") reasons.push("Economics hold at the worst-case payment and delivery mix.");
  return { verdict, margin: breakdown.margin, contribution: breakdown.contribution, afterCac, reasons, breakdown };
}

/* ───────── Target model (head's master spec, Part 20) ───────── */

export interface TargetInputs {
  /** Order value, ₹. */
  orderValue: number;
  /** Direct cost per order (product, packing, freight, payment), ₹. */
  directCost: number;
  /** Cost to acquire one new customer, ₹. */
  cac: number;
  /** Share of customers who buy once more (0–1). */
  repeatRate: number;
  /** Cost to bring a customer back for the repeat order (reminders, offers), ₹. */
  lifecycleCost: number;
  /** Annual revenue goal, ₹. */
  annualRevenue: number;
}

/** The head's own inputs: ₹1,100 order, ₹715 direct cost, ₹250 CAC, 50% repeat once, ₹40 lifecycle cost, ₹100 crore. */
export const HEAD_TARGET: TargetInputs = { orderValue: 1100, directCost: 715, cac: 250, repeatRate: 0.5, lifecycleCost: 40, annualRevenue: 100_00_00_000 };

export interface TargetResult {
  grossMargin: number;
  /** Contribution per order before acquisition, ₹. */
  perOrder: number;
  /** First order after CAC, ₹ (negative = loss). */
  firstOrder: number;
  /** One acquired customer with the expected repeat, ₹. */
  cohort: number;
  ordersPerDay: number;
  /** Highest CAC at which the cohort still breaks even, ₹. */
  breakEvenCac: number;
}

/** Pure arithmetic of the head's unit model, so the report's calculator and /admin show the same numbers. */
export function targetModel(i: TargetInputs): TargetResult {
  const perOrder = i.orderValue - i.directCost;
  const firstOrder = perOrder - i.cac;
  const repeatValue = i.repeatRate * (perOrder - i.lifecycleCost);
  return {
    grossMargin: i.orderValue > 0 ? r2(perOrder / i.orderValue) : 0,
    perOrder: r2(perOrder),
    firstOrder: r2(firstOrder),
    cohort: r2(firstOrder + repeatValue),
    ordersPerDay: i.orderValue > 0 ? Math.round(i.annualRevenue / i.orderValue / 365) : 0,
    breakEvenCac: r2(perOrder + repeatValue),
  };
}

/* ───────── Pincode → zone (used by economics and serviceability) ───────── */

export function zoneForPin(pin: string): Zone {
  const p3 = pin.slice(0, 3);
  if (/^56[0-2]/.test(pin)) return "local";
  if (["400", "110", "600", "500", "411", "700", "380", "122", "201", "401", "421"].includes(p3)) return "metro";
  if (/^(5|6)/.test(pin)) return "regional";
  return "national";
}
