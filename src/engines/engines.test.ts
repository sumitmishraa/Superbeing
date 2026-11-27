import { describe, it } from "node:test";
import assert from "node:assert/strict";

/** Minimal expect() on node:assert, so the suite runs on Node's built-in runner (no native bundler needed). */
function expect<T>(actual: T, msg?: string) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const a: any = actual;
  const m: [string] | [] = msg === undefined ? [] : [msg];
  return {
    toBe: (v: unknown) => assert.equal(actual, v, ...m),
    toEqual: (v: unknown) => assert.deepEqual(actual, v, ...m),
    toBeNull: () => assert.equal(actual, null, ...m),
    toBeUndefined: () => assert.equal(actual, undefined, ...m),
    toContain: (v: unknown) => assert.ok((a as unknown as unknown[]).includes(v as never), msg ?? `expected to contain ${String(v)}`),
    toContainAll: (vs: unknown[]) => vs.forEach((v) => assert.ok((a as unknown as unknown[]).includes(v as never), `missing ${String(v)}`)),
    toHaveLength: (n: number) => assert.equal(a.length, n, ...m),
    toMatchObject: (o: Record<string, unknown>) => Object.entries(o).forEach(([k, v]) => assert.deepEqual(a[k], v, `${k}`)),
    toBeLessThan: (n: number) => assert.ok(a < n, msg ?? `${a} < ${n}`),
    toBeLessThanOrEqual: (n: number) => assert.ok(a <= n, msg ?? `${a} <= ${n}`),
    toBeGreaterThan: (n: number) => assert.ok(a > n, msg ?? `${a} > ${n}`),
    toBeCloseTo: (n: number, digits = 2) => assert.ok(Math.abs(a - n) < Math.pow(10, -digits) / 2, `${a} ≈ ${n}`),
    toMatch: (re: RegExp) => assert.match(String(actual), re),
    not: { toMatch: (re: RegExp) => assert.doesNotMatch(String(actual), re) },
  };
}
import { PRODUCTS } from "@/data/products";
import { GOALS } from "@/data/truth/goals";
import { TRUTH_BY_SLUG } from "@/data/truth/graph";
import { parseDose } from "@/data/truth/nutrients";
import { checkPin } from "@/data/truth/operations";
import { scienceFor } from "@/data/truth/science";
import { BLOCKED_SKUS, isRecommendable, lint, sanitize } from "@/lib/compliance";
import { checkFlow, giveMeOne, nextQuestion, noBuy, parseIntent, planPage, predictRefill, predictiveCart, simplify, type FinderAnswers } from "./advisor";
import { contribution, firewall, cacByCampaign, type EconRow } from "./economics";
import { analyzeStack, itemFromExternal, itemFromSlug, type StackItem } from "./overlap";

const items = (...slugs: string[]) => slugs.map((s) => itemFromSlug(s)!).filter(Boolean) as StackItem[];

describe("truth graph", () => {
  it("parses label doses", () => {
    expect(parseDose("6,000mg")).toMatchObject({ amount: 6000, unit: "mg" });
    expect(parseDose("10B CFU")).toMatchObject({ amount: 1e10, unit: "CFU" });
    expect(parseDose("~10mg")).toMatchObject({ amount: 10, approx: true });
    expect(parseDose("1,000IU")).toMatchObject({ amount: 1000, unit: "IU" });
    expect(parseDose("Not disclosed").disclosed).toBe(false);
  });
  it("sums split doses per day (KSM-66 morning + evening = 600mg)", () => {
    expect(TRUTH_BY_SLUG["stresscalm-nutrition"].perDay.ashwagandha?.amount).toBe(600);
    expect(TRUTH_BY_SLUG["omega-precision"].perDay["omega-3"]?.amount).toBe(1000);
  });
  it("never includes hidden GLP Arc SKUs", () => {
    expect(PRODUCTS.some((p) => p.code.startsWith("U16") || p.name.includes("GLP"))).toBe(false);
    expect(TRUTH_BY_SLUG["glp-prime"]).toBeUndefined();
  });
  it("science layers only exist for live products and use permitted claims", () => {
    expect(scienceFor("hydra-heat")).toBeNull();
    const s = scienceFor("bloat-gut-reset")!;
    expect(TRUTH_BY_SLUG["bloat-gut-reset"].product.claims).toContain(s.three.what);
  });
});

describe("compliance", () => {
  it("flags banned phrasing", () => {
    expect(lint("This cures IBS fast").ok).toBe(false);
    expect(lint("Helps with weight loss").ok).toBe(false);
    expect(lint("Better than Ozempic").ok).toBe(false);
    expect(lint("One sachet after dinner, in 200ml water.").ok).toBe(true);
  });
  it("sanitizes by dropping offending sentences", () => {
    const r = sanitize("Take one sachet after dinner with 200ml of water every evening. It treats bloating.");
    expect(r.changed).toBe(true);
    expect(r.text).not.toMatch(/treats/);
  });
  it("blocked SKUs are never recommendable", () => {
    for (const p of PRODUCTS) if (BLOCKED_SKUS.has(p.code)) expect(isRecommendable(p)).toBe(false);
  });
  it("no goal recommends a blocked SKU", () => {
    for (const g of GOALS) {
      const r = giveMeOne({ goal: g.id, format: "any", safety: "none" });
      if (r.slug && r.outcome === "product") expect(BLOCKED_SKUS.has(TRUTH_BY_SLUG[r.slug].sku)).toBe(false);
    }
  });
  it("goal labels pass the linter", () => {
    for (const g of GOALS.filter((x) => !x.flag)) expect(lint(g.label).ok, g.label).toBe(true);
  });
});

describe("find my fit", () => {
  it("asks at most three questions before a result", () => {
    for (const g of GOALS.filter((x) => !x.flag)) {
      const a: FinderAnswers = { goal: g.id };
      let asked = 1;
      for (let q = nextQuestion(a); q; q = nextQuestion(a)) {
        asked++;
        (a as Record<string, string>)[q.id] = q.options[0].value;
        expect(asked).toBeLessThanOrEqual(3);
      }
    }
  });
  it("routes medical context to an expert, never a product", () => {
    expect(giveMeOne({ query: "I have IBS and take antidepressants" }).outcome).toBe("expert");
    expect(giveMeOne({ goal: "calm", safety: "medication" }).outcome).toBe("expert");
    // Plurals and stems must be caught too (regression: "antidepressants" once slipped through).
    for (const q of ["I take antidepressants", "on blood thinners", "my BP tablets", "taking medicines for thyroid", "for my kids"]) expect(parseIntent(q).medical, q).toBe(true);
    expect(parseIntent("something for a hot office commute").medical).toBe(false);
  });
  it("prefers what's already in the pantry", () => {
    const r = giveMeOne({ goal: "gut-comfort", pantry: [{ slug: "bloat-gut-reset", remainingServings: 20 }] });
    expect(r.outcome).toBe("finish-current");
  });
  it("parses a hot office commute into hydration", () => {
    const i = parseIntent("Something easy for a hot office commute");
    expect(i.goals).toContain("hydrate");
    expect(i.format).toBe("on-the-go");
    const plan = planPage("Something easy for a hot office commute");
    expect(plan.sections.map((s) => s.kind)).toContain("product");
    const product = plan.sections.find((s) => s.kind === "product")!;
    expect(["hydra-zero", "hydra-move"]).toContain(product.ref);
  });
});

describe("overlap engine", () => {
  it("flags iron across U08 + W01 + W03 for professional review", () => {
    const a = analyzeStack(items("indian-vegetarian-complete", "hair-root", "women-monthly-nutrition"));
    const iron = a.overlaps.find((o) => o.key === "iron")!;
    expect(iron.items).toHaveLength(3);
    expect(iron.total).toBe("66mg");
    expect(a.summary).toBe("professional-review");
  });
  it("flags KSM-66 across U06 + W01 + M02", () => {
    const a = analyzeStack(items("stresscalm-nutrition", "hair-root", "massbuild"));
    expect(a.overlaps.find((o) => o.key === "ashwagandha")?.total).toBe("1,800mg");
  });
  it("never says 'safe': medication always produces review reasons", () => {
    const a = analyzeStack(items("hydra-zero"), { takesMedication: true });
    expect(a.review.needed).toBe(true);
  });
  it("reads another brand's label", () => {
    const ext = itemFromExternal({ name: "Generic multivitamin", ingredients: [{ name: "Iron (as ferrous fumarate)", dose: "14 mg" }, { name: "Vitamin D3", dose: "400 IU" }] });
    const a = analyzeStack([ext, itemFromSlug("indian-vegetarian-complete")!]);
    expect(a.overlaps.map((o) => o.key)).toContainAll(["iron", "vitamin-d"]);
  });
  it("detects a duplicate product", () => {
    const a = analyzeStack([itemFromSlug("hydra-zero", { id: "a" })!, itemFromSlug("hydra-zero", { id: "b" })!]);
    expect(a.duplicates).toHaveLength(1);
  });
});

describe("no-buy, cart, flow, refill, simplify", () => {
  it("finish current when plenty left", () => expect(noBuy({ slug: "hydra-zero", pantry: [{ slug: "hydra-zero", remainingServings: 12 }] }).outcome).toBe("finish-current"));
  it("suggests the trial pack first time", () => expect(noBuy({ slug: "bloat-gut-reset" }).outcome).toBe("try-smaller"));
  it("blocks coming-soon products", () => expect(noBuy({ slug: "hydra-heat" }).outcome).toBe("no-product"));
  it("predictive cart removes what you already have", () => {
    const r = predictiveCart([{ slug: "hydra-zero", option: "standard" }], [{ slug: "hydra-zero", remainingServings: 30 }]);
    expect(r.lines[0].advice).toBe("remove");
  });
  it("flow warns about satiety before bed", () => {
    const r = checkFlow([{ slug: "satiety-craving-control", slot: "sleep" }]);
    expect(r.issues.some((i) => /choking/i.test(i.text))).toBe(true);
  });
  it("refill predicts run-out", () => {
    const now = Date.parse("2026-11-26T00:00:00Z");
    const r = predictRefill({ servingsTotal: 30, servingsPerDay: 1, startedAt: "2026-11-06T00:00:00Z", now });
    expect(r.remaining).toBe(10);
    expect(r.status).toBe("refill-soon");
  });
  it("simplify drops duplicates", () => {
    const r = simplify(["hydra-zero", "hydra-zero"]);
    expect(r.after.products).toBeLessThanOrEqual(r.before.products);
  });
});

describe("economics", () => {
  const base = { lines: [{ slug: "bloat-gut-reset", option: "standard" as const, qty: 1, unitPrice: 1499 }], discount: 0, deliveryFee: 0, payment: "upi" as const, zone: "metro" as const, channel: "organic" as const };
  it("computes contribution with GST removed", () => {
    const c = contribution(base);
    expect(c.netRevenue).toBeCloseTo(1499 / 1.18, 1);
    expect(c.contribution).toBeLessThan(c.netRevenue);
    expect(c.contribution).toBeGreaterThan(0);
  });
  it("COD costs more than UPI", () => {
    expect(contribution({ ...base, payment: "cod" }).contribution).toBeLessThan(contribution(base).contribution);
  });
  it("firewall rejects a 50% coupon and approves a modest one", () => {
    expect(firewall({ kind: "coupon", name: "half", rate: 0.5 }).verdict).toBe("reject");
    expect(firewall({ kind: "coupon", name: "small", rate: 0.05, payment: "upi", zone: "metro" }).verdict).toBe("approve");
  });
  it("CAC per campaign", () => {
    const c = contribution(base);
    const rows: EconRow[] = [{ id: "o1", customerId: "c1", placedAt: "2026-08-01T00:00:00Z", firstOrder: true, pin: "560001", zone: "local", channel: "paid-social", campaignId: "m", creatorId: null, payment: "upi", slugs: ["bloat-gut-reset"], status: "delivered", c }];
    const [r] = cacByCampaign(rows, [{ id: "m", name: "Meta", channel: "paid-social", creatorId: null, slug: null, spend: 500 }], Date.parse("2026-11-26T00:00:00Z"));
    expect(r.cac).toBe(500);
    expect(r.newCustomers).toBe(1);
  });
});

describe("serviceability", () => {
  it("Bengaluru gets same-day and COD", () => {
    const s = checkPin("560034")!;
    expect(s.sameDay).toBe(true);
    expect(s.cod).toBe(true);
  });
  it("rejects malformed PINs", () => expect(checkPin("12345")).toBeNull());
  it("remote areas are prepaid only", () => expect(checkPin("791001")!.cod).toBe(false));
});
