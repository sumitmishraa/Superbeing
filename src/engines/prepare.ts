/**
 * "Get me sorted" (Life world, v9): a request and a monthly budget become a PREPARED cart.
 *
 * Rules the head's spec asks for (Part 6, agentic checkout) and that this engine enforces:
 *  - It only prepares. The shopper reviews every line and taps to add it; payment happens in the normal
 *    checkout, never here. Nothing is bought, reserved or charged automatically.
 *  - Blocked, hidden and coming-soon SKUs are never added (recommendableSlug).
 *  - The total, including delivery, never exceeds the budget. If nothing fits, it says so.
 *  - Health conditions, medicines or pregnancy route to a person, never to a cart.
 *  - What you already have at home, or ordered recently, is left out (No-Buy engine).
 *  - Hair Root 2.0 and Women Monthly Nutrition are never prepared together (combined iron above the
 *    adult upper limit; see src/data/routines.ts).
 * Pure function, shared by the page and SuperGuide's prepare_cart tool.
 */

import { PRODUCT_BY_SLUG } from "@/data/products";
import { routineFor } from "@/data/routines";
import { giveMeOne, noBuy, parseIntent, type FinderAnswers, type PantryLike } from "@/engines/advisor";
import { analyzeStack, itemFromSlug, type StackItem } from "@/engines/overlap";
import { recommendableSlug } from "@/lib/compliance";
import { quote } from "@/lib/pricing";
import type { CartLine } from "@/lib/store";

export interface PrepareInput {
  request: string;
  /** Monthly budget in rupees, delivery included. null = no cap. */
  budget: number | null;
  safety?: FinderAnswers["safety"];
  pantry?: PantryLike[];
  recentOrders?: { slug: string; at: string }[];
  now?: number;
}

export type PrepareStatus = "ready" | "food-first" | "expert" | "over-budget" | "nothing-needed";

export interface PrepareResult {
  status: PrepareStatus;
  lines: CartLine[];
  /** Bill for the prepared lines, from the same pricing code as the cart. */
  total: number;
  delivery: number;
  saved: number;
  why: { slug: string; reason: string }[];
  leftOut: { slug: string; reason: string }[];
  food: string[];
  message: string;
}

/** Pairs that must never be prepared together, with the reason shown to the shopper. */
const NEVER_TOGETHER: [string, string, string][] = [
  ["hair-root", "women-monthly-nutrition", "Both contain iron; together they would go above the adult daily upper limit."],
];

const MAX_ITEMS = 3;

function bill(lines: CartLine[]) {
  const q = quote(lines, null);
  return { total: q.total, delivery: q.deliveryFee, saved: q.savings.total - q.savings.delivery };
}

export function prepareCart(input: PrepareInput): PrepareResult {
  const empty: PrepareResult = { status: "food-first", lines: [], total: 0, delivery: 0, saved: 0, why: [], leftOut: [], food: [], message: "" };
  const text = String(input.request ?? "").slice(0, 300);
  const intent = parseIntent(text);
  const budget = input.budget != null && Number.isFinite(input.budget) && input.budget > 0 ? Math.round(input.budget) : intent.budgetPerDay != null ? intent.budgetPerDay * 30 : null;

  if (intent.medical || input.safety === "pregnant") {
    return { ...empty, status: "expert", message: "You mentioned a health condition, a medicine or pregnancy. Our nutrition team or your doctor should help you choose, so we have not prepared a cart." };
  }

  // One pick per goal mentioned (most specific first), up to three.
  const goals = intent.goals.length ? intent.goals : [null];
  const picks: { slug: string; reason: string }[] = [];
  let food: string[] = [];
  for (const goal of goals.slice(0, MAX_ITEMS)) {
    const r = giveMeOne({ query: text, goal: goal ?? undefined, line: intent.line ?? undefined, safety: input.safety, pantry: input.pantry });
    if (!food.length) food = [...r.food, ...r.habits].slice(0, 4);
    if (r.outcome === "expert") return { ...empty, status: "expert", message: r.why[0] ?? "Please speak with our nutrition team first." };
    if (r.outcome === "product" && r.slug && recommendableSlug(r.slug) && !picks.some((p) => p.slug === r.slug)) picks.push({ slug: r.slug, reason: r.why[0] ?? "" });
  }
  if (!picks.length) {
    return { ...empty, food, message: intent.goals.length ? "We don't make a product for this, and you may not need one. Start with food." : "Tell us what you'd like help with, for example 'hair fall and I'm vegetarian, under ₹4,000'." };
  }

  // Leave out what is already at home, ordered recently, or clashes with another pick.
  const leftOut: PrepareResult["leftOut"] = [];
  let kept = picks.filter((p) => {
    const nb = noBuy({ slug: p.slug, pantry: input.pantry, recentOrders: input.recentOrders, safety: input.safety, now: input.now });
    if (nb.outcome === "finish-current" || nb.outcome === "replace" || nb.outcome === "professional-review" || nb.outcome === "no-product") {
      leftOut.push({ slug: p.slug, reason: nb.reasons[0] ?? nb.headline });
      return false;
    }
    return true;
  });
  for (const [a, b, reason] of NEVER_TOGETHER) {
    if (kept.some((p) => p.slug === a) && kept.some((p) => p.slug === b)) {
      const drop = kept.findIndex((p) => p.slug === b) > kept.findIndex((p) => p.slug === a) ? b : a;
      leftOut.push({ slug: drop, reason });
      kept = kept.filter((p) => p.slug !== drop);
    }
  }
  // Every set goes through the same label overlap check as Scan My Stack: a pick is kept only if adding it
  // creates no overlap that needs a professional (iron, zinc and the like) and no near-duplicate formula.
  const safe: typeof kept = [];
  for (const p of kept) {
    const items = [...safe, p].map((x) => itemFromSlug(x.slug, { id: x.slug })).filter((x): x is StackItem => !!x);
    const a = analyzeStack(items, { takesMedication: input.safety === "medication" });
    const clash = a.overlaps.find((o) => o.review && o.items.some((i) => i.id === p.slug));
    const dup = a.duplicates.find((d) => d.drop === p.slug || d.keep === p.slug);
    if (safe.length && (clash || dup)) {
      leftOut.push({
        slug: p.slug,
        reason: clash
          ? `${clash.label} is in both formulas${clash.total ? ` (about ${clash.total} a day together)` : ""}, so we left this one out. Ask our nutrition team before combining them.`
          : dup!.reason,
      });
      continue;
    }
    safe.push(p);
  }
  kept = safe;
  if (!kept.length) return { ...empty, status: "nothing-needed", leftOut, food, message: "You already have what you need for this. Nothing to buy right now." };

  // Fit the budget: drop the last-ranked pick until the bill (delivery included) fits.
  const toLines = (list: typeof kept): CartLine[] => list.map((p) => ({ slug: p.slug, option: "standard", qty: 1, subscribe: false }));
  let fit = kept;
  while (budget != null && fit.length && bill(toLines(fit)).total > budget) {
    const dropped = fit[fit.length - 1];
    leftOut.push({ slug: dropped.slug, reason: `Left out to stay within ₹${budget.toLocaleString("en-IN")}.` });
    fit = fit.slice(0, -1);
  }
  if (!fit.length) {
    const cheapest = Math.min(...kept.map((p) => bill(toLines([p])).total));
    return { ...empty, status: "over-budget", leftOut, food, message: `The closest match costs ₹${cheapest.toLocaleString("en-IN")} with delivery, above your ₹${budget!.toLocaleString("en-IN")}. Start with food, or raise the budget.` };
  }

  const lines = toLines(fit);
  const b = bill(lines);
  const pair = fit.length === 2 ? routineFor(fit[0].slug) : undefined;
  const isRoutine = !!pair && pair.slugs.includes(fit[1].slug);
  return {
    status: "ready",
    lines,
    ...b,
    why: fit.map((p) => ({ slug: p.slug, reason: p.reason || `${PRODUCT_BY_SLUG[p.slug]?.name} matches what you asked for.` })),
    leftOut,
    food,
    message: `${fit.length === 1 ? "One formula" : `${fit.length} formulas`} for ₹${b.total.toLocaleString("en-IN")}${b.delivery ? ` including ₹${b.delivery} delivery` : ", delivery free"}${isRoutine ? ", with the 10% routine saving" : ""}. Check it, then add it to your bag.`,
  };
}
