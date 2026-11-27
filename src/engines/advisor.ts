/**
 * Advisor engines (Modules 2, 12, 13, 18–23, 35): Find My Fit, Give Me One, No-Buy, Predictive Cart,
 * One-Tap Simplify, Predictive Refill, Build My Flow checks, and a deterministic intent parser.
 *
 * Pure functions. Safe to import on the client (they only read static catalogue data) so pages can
 * answer instantly without a round trip; SuperGuide calls the same functions as tools.
 *
 * Every output names products by slug only. Benefit copy is rendered from product.claims by the UI.
 */

import { PRODUCT_BY_SLUG, type Line, type Product } from "@/data/products";
import { GOALS, GOAL_BY_ID, WORLDS, type Goal } from "@/data/truth/goals";
import { REVIEW_FLAGS, ROUTINE_META, SLOTS, TRUTH_BY_SLUG, type Slot } from "@/data/truth/graph";
import { isRecommendable, MEDICAL_CONTEXT, recommendableSlug } from "@/lib/compliance";
import { FLAGS } from "@/lib/flags";
import { perServe } from "@/lib/pricing";
import { analyzeStack, itemFromSlug, type StackItem } from "./overlap";

/* ───────── Intent parsing ───────── */

export type FormatPref = "drink" | "tablet" | "on-the-go" | "no-water" | "any";

const GOAL_WORDS: [RegExp, string][] = [
  [/bloat|gas\b|heavy after|digest|gut|stomach|acidity|after meals?/i, "gut-comfort"],
  [/fib(re|er)|regular|roughage/i, "more-fibre"],
  [/sleep|bed ?time|wind ?down|restless|can'?t switch off|tired in the morning/i, "wind-down"],
  [/stress|calm|wired|tense|pressure|overwhelm|deadline/i, "calm"],
  [/focus|memory|brain|sharp|concentrat|forgetful|exam|study/i, "focus"],
  [/vegetarian|vegan|\bb12\b|vitamin d|multivitamin|basics|omega|fish oil|nutrient gap/i, "daily-basics"],
  [/full(er)?\b|craving|hungry|appetite|portion|satiety|snack/i, "feel-fuller"],
  [/weight/i, "fuller-stronger"],
  [/hydrat|electrolyte|\bheat\b|\bhot\b|sweat|thirst|summer|commute|dehydrat/i, "hydrate"],
  [/hair|shedding|scalp|hairfall|hair fall/i, "hair"],
  [/skin|glow|collagen|dull|dry skin/i, "skin"],
  [/period|cycle|monthly|menstru|\biron\b/i, "monthly"],
  [/gym|muscle|strength|workout|training|recovery|lift|protein/i, "strength"],
  [/evening routine|night routine|before bed/i, "night-routine"],
];

const FORMAT_WORDS: [RegExp, FormatPref][] = [
  [/no water|melt|without water/i, "no-water"],
  [/stick|portable|on the go|carry|bag|commute|travel|easy|quick/i, "on-the-go"],
  [/tablet|pill|capsule|softgel|swallow/i, "tablet"],
  [/sachet|powder|drink|mix/i, "drink"],
];

const WORLD_WORDS: [RegExp, string][] = [
  [/\bhot\b|\bheat\b|summer|sun\b/i, "hot-day"],
  [/office|desk|meeting|commute|work day/i, "office"],
  [/gym|lift|weights/i, "gym"],
  [/\brun(ning)?\b|marathon|jog/i, "running"],
  [/badminton|tennis|squash/i, "badminton"],
  [/travel|flight|trip|train|road trip/i, "travel"],
  [/exam|study|college|campus/i, "study"],
  [/night|evening|bed/i, "night"],
  [/weekend|party|brunch/i, "weekend"],
  [/fast(ing)?\b|vrat|roza|ramadan|navratri/i, "fasting"],
  [/morning|breakfast/i, "morning-reset"],
  [/40\+|over forty|after 40|forties|fifties/i, "active-40"],
  [/ageing|aging|senior|elderly|parents?/i, "healthy-ageing"],
];

export interface Intent {
  goals: string[];
  format: FormatPref | null;
  world: string | null;
  budgetPerDay: number | null;
  line: Line | null;
  medical: boolean;
  wantsOne: boolean;
  compare: boolean;
  orderHelp: boolean;
  noBuy: boolean;
}

export function parseIntent(text: string): Intent {
  const t = text.toLowerCase();
  const goals = [...new Set(GOAL_WORDS.filter(([re]) => re.test(t)).map(([, g]) => g))].filter((g) => !GOAL_BY_ID[g]?.flag || FLAGS.glpArc);
  const format = FORMAT_WORDS.find(([re]) => re.test(t))?.[1] ?? null;
  const world = WORLD_WORDS.find(([re]) => re.test(t))?.[1] ?? null;
  const budget = t.match(/(?:under|below|less than|max|within)\s*(?:rs\.?|₹|inr)?\s*(\d{2,5})/i);
  const budgetNum = budget ? parseInt(budget[1], 10) : null;
  // A rupee cap above ₹200 is a pack budget; convert to an approximate per-day figure (30-day pack).
  const budgetPerDay = budgetNum == null ? (/cheap|budget|affordable|low cost/.test(t) ? 45 : null) : budgetNum > 200 ? Math.round(budgetNum / 30) : budgetNum;
  const line: Line | null = /\b(women|woman|female|her|wife|mother|mom)\b/.test(t) ? "women" : /\b(men|man|male|him|husband|father|dad)\b/.test(t) ? "men" : null;
  return {
    goals,
    format,
    world,
    budgetPerDay,
    line,
    medical: MEDICAL_CONTEXT.test(text),
    wantsOne: /give me one|just one|pick (one|for me)|what should i (take|buy|start)|where do i start|recommend/i.test(t),
    compare: /compare|vs\.?|versus|difference between|better than/i.test(t),
    orderHelp: /order|track|deliver|refund|return|cancel|invoice|where is my/i.test(t),
    noBuy: /do i (even )?need|should i buy|worth it|already (have|take)/i.test(t),
  };
}

/* ───────── Find My Fit: adaptive quick check (max 3 questions) ───────── */

export interface FinderAnswers {
  goal?: string;
  format?: FormatPref;
  routine?: "one" | "two";
  safety?: "none" | "pregnant" | "medication" | "immuno";
  line?: Line;
}

export interface FinderQuestion {
  id: keyof FinderAnswers;
  title: string;
  help?: string;
  options: { value: string; label: string; hint?: string }[];
}

export function visibleGoals(): Goal[] {
  return GOALS.filter((g) => !g.flag || FLAGS[g.flag]);
}

function candidatesFor(a: FinderAnswers): Product[] {
  const goal = a.goal ? GOAL_BY_ID[a.goal] : undefined;
  const slugs = goal ? goal.slugs : [];
  return slugs.map((s) => PRODUCT_BY_SLUG[s]).filter(isRecommendable);
}

function matchesFormat(p: Product, f?: FormatPref) {
  if (!f || f === "any") return true;
  const fmt = ROUTINE_META[p.slug]?.format;
  if (f === "drink") return fmt === "sachet";
  if (f === "tablet") return fmt === "tablet" || fmt === "softgel";
  if (f === "on-the-go") return fmt === "stick" || fmt === "melt" || fmt === "tablet" || fmt === "softgel";
  return fmt === "melt";
}

export function nextQuestion(a: FinderAnswers): FinderQuestion | null {
  if (!a.goal)
    return {
      id: "goal",
      title: "What would you like help with?",
      options: visibleGoals().map((g) => ({ value: g.id, label: g.label, hint: g.question })),
    };
  const goal = GOAL_BY_ID[a.goal];
  const cands = candidatesFor(a);
  // Only ask about format when the goal actually offers more than one.
  const formats = new Set(cands.map((p) => ROUTINE_META[p.slug]?.format));
  if (!a.format && formats.size > 1)
    return {
      id: "format",
      title: "How do you like to take things?",
      options: [
        { value: "drink", label: "A drink I stir into water" },
        { value: "tablet", label: "A tablet or softgel" },
        { value: "on-the-go", label: "Something I can carry" },
        { value: "any", label: "No preference" },
      ],
    };
  const pool = cands.filter((p) => matchesFormat(p, a.format));
  const flagged = pool.some((p) => TRUTH_BY_SLUG[p.slug].flags.some((f) => REVIEW_FLAGS.includes(f)));
  const asked = Number(!!a.format);
  if (!a.safety && flagged && asked < 2)
    return {
      id: "safety",
      title: "One safety check before we suggest anything",
      help: `Some ${goal.label.toLowerCase()} products carry label warnings. This stays on your device unless you save it.`,
      options: [
        { value: "none", label: "None of these apply" },
        { value: "pregnant", label: "Pregnant or breastfeeding" },
        { value: "medication", label: "I take prescription medicine" },
        { value: "immuno", label: "My immune system is weakened" },
      ],
    };
  const twoAction = pool.some((p) => (ROUTINE_META[p.slug]?.actions ?? 1) > 1);
  if (!a.routine && twoAction && pool.length > 1 && Number(!!a.format) + Number(!!a.safety) < 2)
    return {
      id: "routine",
      title: "How many moments a day can you keep?",
      options: [
        { value: "one", label: "Once a day, keep it simple" },
        { value: "two", label: "Twice a day is fine" },
      ],
    };
  return null;
}

/* ───────── Give Me One ───────── */

export type Outcome = "product" | "food-first" | "finish-current" | "no-product" | "expert";

export interface PantryLike {
  slug?: string;
  label?: string;
  remainingServings?: number;
  item?: StackItem;
}

export interface GiveMeOneInput extends FinderAnswers {
  query?: string;
  budgetPerDay?: number | null;
  pantry?: PantryLike[];
  rejected?: string[];
}

export interface GiveMeOneResult {
  outcome: Outcome;
  goal: string | null;
  slug: string | null;
  why: string[];
  confidence: { level: "high" | "medium" | "low"; score: number; because: string[] };
  trial: boolean;
  alternatives: string[];
  food: string[];
  habits: string[];
  comingSoon: string[];
}

export function giveMeOne(input: GiveMeOneInput): GiveMeOneResult {
  const intent = input.query ? parseIntent(input.query) : null;
  const goalId = input.goal ?? intent?.goals[0] ?? null;
  const goal = goalId ? GOAL_BY_ID[goalId] : undefined;
  const base: GiveMeOneResult = { outcome: "food-first", goal: goalId, slug: null, why: [], confidence: { level: "low", score: 20, because: [] }, trial: false, alternatives: [], food: goal?.food ?? [], habits: goal?.habits ?? [], comingSoon: [] };

  if (intent?.medical || input.safety === "pregnant") {
    return { ...base, outcome: "expert", why: ["You mentioned a health condition, medication or pregnancy. A nutrition expert or your doctor should help you choose."], confidence: { level: "high", score: 90, because: ["Safety first"] } };
  }
  if (!goal) return { ...base, why: ["Tell us what you'd like help with and we'll pick one starting point. Until then, here's what helps most people without buying anything."], food: ["Water through the day", "Dal or another protein at every meal", "Two portions of fruit and vegetables at each meal"], habits: ["Seven to eight hours of sleep", "A daily walk"] };
  if (goal.flag && !FLAGS[goal.flag]) return { ...base, outcome: "expert", why: ["This range isn't available yet. A nutrition expert can help you in the meantime."] };

  base.comingSoon = goal.slugs.filter((s) => PRODUCT_BY_SLUG[s] && !isRecommendable(PRODUCT_BY_SLUG[s]));
  const format = input.format ?? intent?.format ?? undefined;
  const budget = input.budgetPerDay ?? intent?.budgetPerDay ?? null;
  const line = input.line ?? intent?.line ?? null;
  const rejected = new Set(input.rejected ?? []);
  const cands = candidatesFor({ goal: goal.id }).filter((p) => !rejected.has(p.slug));
  if (!cands.length) return { ...base, outcome: base.comingSoon.length ? "food-first" : "no-product", why: [base.comingSoon.length ? "The product for this is coming soon. Start with food in the meantime." : "We don't make a product for this, and you may not need one. Start with food."] };

  // Finish what you have: something in the pantry already covers this goal.
  const owned = (input.pantry ?? []).find((x) => x.slug && goal.slugs.includes(x.slug) && (x.remainingServings ?? 0) > 7);
  if (owned) {
    return { ...base, outcome: "finish-current", slug: owned.slug!, why: [`You already have ${PRODUCT_BY_SLUG[owned.slug!]?.name ?? "a product for this"} with about ${owned.remainingServings} servings left. Finish it before adding anything.`], confidence: { level: "high", score: 85, because: ["Based on your pantry"] } };
  }

  const safetyFlag = input.safety === "medication";
  const scored = cands
    .map((p, rank) => {
      const meta = ROUTINE_META[p.slug];
      const perDay = perServe(p, "standard");
      let score = 10 - rank * 2;
      const because: string[] = [];
      if (format && format !== "any") {
        if (matchesFormat(p, format)) {
          score += 4;
          because.push("Matches the format you prefer");
        } else score -= 4;
      }
      if (input.routine === "one" && (meta?.actions ?? 1) > 1) score -= 3;
      if (input.routine === "one" && (meta?.actions ?? 1) === 1) because.push("Once a day");
      if (budget != null) {
        if (perDay <= budget) {
          score += 2;
          because.push("Within your budget");
        } else score -= 3;
      }
      if (line && p.line !== "everyone") {
        if (p.line === line) {
          score += 1;
          because.push(`Made for ${line}`);
        } else score -= 6;
      }
      if (safetyFlag && TRUTH_BY_SLUG[p.slug].flags.some((f) => REVIEW_FLAGS.includes(f))) score -= 8;
      return { p, score, because };
    })
    .sort((a, b) => b.score - a.score);

  const top = scored[0];
  if (safetyFlag && TRUTH_BY_SLUG[top.p.slug].flags.some((f) => REVIEW_FLAGS.includes(f))) {
    return { ...base, outcome: "expert", why: ["You take prescription medicine and the products for this goal carry medication warnings. Please check with your doctor or our nutrition team first."], alternatives: scored.map((s) => s.p.slug), confidence: { level: "high", score: 88, because: ["Safety first"] } };
  }

  // A format answer only counts as missing when the goal actually offers more than one format.
  const formatSettled = !!format || new Set(cands.map((p) => ROUTINE_META[p.slug]?.format)).size <= 1;
  const signals = [!!input.goal || !!intent?.goals.length, formatSettled, input.safety === "none" || !TRUTH_BY_SLUG[top.p.slug].flags.some((f) => REVIEW_FLAGS.includes(f)), scored.length === 1 || top.score - (scored[1]?.score ?? 0) >= 2];
  const hit = signals.filter(Boolean).length;
  const level = hit >= 4 ? "high" : hit >= 3 ? "medium" : "low";
  const meta = ROUTINE_META[top.p.slug];
  return {
    ...base,
    outcome: "product",
    slug: top.p.slug,
    why: [
      `It's our ${goal.label.toLowerCase()} formula${scored.length > 1 ? `, and the best fit of ${scored.length}` : ""}.`,
      ...(top.because.length ? [top.because.join(" · ")] : []),
      meta ? `${meta.note}. ${meta.actions === 1 ? "One moment a day." : `${meta.actions} moments a day.`}` : "",
    ].filter(Boolean),
    confidence: { level, score: [0, 35, 55, 72, 88][hit], because: ["your goal", format ? "your format" : "", input.safety ? "your safety check" : ""].filter(Boolean) },
    trial: !!top.p.trialPack,
    alternatives: scored.slice(1).map((s) => s.p.slug),
  };
}

/* ───────── No-Buy / Before I Buy ───────── */

export type NoBuyOutcome = "buy" | "try-smaller" | "finish-current" | "replace" | "food-first" | "no-product" | "professional-review";

export interface NoBuyInput {
  slug: string;
  pantry?: PantryLike[];
  /** Slugs with the date they were last ordered (ISO). */
  recentOrders?: { slug: string; at: string }[];
  safety?: FinderAnswers["safety"];
  now?: number;
}

export interface NoBuyResult {
  outcome: NoBuyOutcome;
  headline: string;
  reasons: string[];
  servingsLeft: number | null;
  overlapsWith: string[];
  perDay: number;
  dailyActionsAdded: number;
  trial: boolean;
  simpler: string | null;
}

export function noBuy(input: NoBuyInput): NoBuyResult {
  const p = PRODUCT_BY_SLUG[input.slug];
  const node = TRUTH_BY_SLUG[input.slug];
  const now = input.now ?? Date.now();
  const meta = ROUTINE_META[input.slug];
  const base: NoBuyResult = { outcome: "buy", headline: "", reasons: [], servingsLeft: null, overlapsWith: [], perDay: p ? perServe(p, "standard") : 0, dailyActionsAdded: meta?.actions ?? 1, trial: !!p?.trialPack, simpler: null };
  if (!p || !isRecommendable(p)) return { ...base, outcome: "no-product", headline: "Not available yet", reasons: ["This product is coming soon."] };

  if ((input.safety === "pregnant" || input.safety === "medication") && node.flags.some((f) => REVIEW_FLAGS.includes(f)))
    return { ...base, outcome: "professional-review", headline: "Check with a professional first", reasons: ["This product carries a label warning that applies to you."] };

  const same = (input.pantry ?? []).find((x) => x.slug === input.slug);
  if (same && (same.remainingServings ?? 0) > 10)
    return { ...base, outcome: "finish-current", servingsLeft: same.remainingServings ?? null, headline: "Finish the one you have", reasons: [`You have about ${same.remainingServings} servings left. We'll remind you before it runs out.`] };

  const recent = (input.recentOrders ?? []).filter((o) => o.slug === input.slug).sort((a, b) => b.at.localeCompare(a.at))[0];
  if (recent) {
    const days = Math.floor((now - Date.parse(recent.at)) / 864e5);
    if (days < Math.max(10, p.days - 7))
      return { ...base, outcome: "finish-current", headline: "You ordered this recently", reasons: [`Your last order was ${days} day${days === 1 ? "" : "s"} ago. A ${p.days}-day pack should still have plenty left.`] };
  }

  // Overlap against everything already in the pantry.
  const pantryItems = (input.pantry ?? []).map((x) => x.item ?? (x.slug ? itemFromSlug(x.slug, { remainingServings: x.remainingServings }) : null)).filter((x): x is StackItem => !!x);
  if (pantryItems.length) {
    const self = itemFromSlug(input.slug)!;
    const a = analyzeStack([...pantryItems, self]);
    const dup = a.duplicates.find((d) => d.drop === self.id || d.keep === self.id);
    base.overlapsWith = a.overlaps.filter((o) => o.items.some((i) => i.id === self.id)).map((o) => o.label);
    if (dup) {
      const other = pantryItems.find((i) => i.id === (dup.drop === self.id ? dup.keep : dup.drop));
      return { ...base, outcome: "replace", headline: "Replace rather than add", reasons: [`${other?.label ?? "Something you have"} covers most of the same actives. Swap one for the other instead of taking both.`] };
    }
    if (a.review.needed) return { ...base, outcome: "professional-review", headline: "Check with a professional first", reasons: a.review.reasons };
  }

  const goal = GOALS.find((g) => g.slugs[0] === input.slug) ?? GOALS.find((g) => g.slugs.includes(input.slug));
  const simplerSlug = goal?.slugs.find((s) => s !== input.slug && recommendableSlug(s) && (ROUTINE_META[s]?.actions ?? 1) < (meta?.actions ?? 1)) ?? null;
  base.simpler = simplerSlug;

  const everOrdered = (input.recentOrders ?? []).some((o) => o.slug === input.slug);
  if (p.trialPack && !everOrdered)
    return { ...base, outcome: "try-smaller", headline: "Start with the trial pack", reasons: [`A ${p.trialPack.packCount} trial lets you check taste and fit before a full ${p.packCount}.`] };

  return { ...base, headline: base.overlapsWith.length ? "Fine to add, with a small overlap" : "Good to go", reasons: base.overlapsWith.length ? [`Shares ${base.overlapsWith.join(", ")} with what you have. Totals are shown in the check.`] : ["Nothing similar in your pantry, no recent order of it."] };
}

/* ───────── Predictive cart ───────── */

export type CartAdvice = "remove" | "downsize" | "delay" | "consolidate" | "continue";

export function predictiveCart(cart: { slug: string; option: "standard" | "trial" }[], pantry: PantryLike[] = [], recentOrders: { slug: string; at: string }[] = []) {
  const lines = cart.map((l) => {
    const p = PRODUCT_BY_SLUG[l.slug];
    const own = pantry.find((x) => x.slug === l.slug);
    const daily = ROUTINE_META[l.slug]?.servingsPerDay ?? 1;
    if (own && (own.remainingServings ?? 0) / daily > 20) return { slug: l.slug, advice: "remove" as CartAdvice, reason: `You still have about ${Math.round((own.remainingServings ?? 0) / daily)} days of this at home.` };
    if (own && (own.remainingServings ?? 0) / daily > 7) return { slug: l.slug, advice: "delay" as CartAdvice, reason: `Your current pack lasts about ${Math.round((own.remainingServings ?? 0) / daily)} more days. We can deliver closer to then.` };
    if (p?.trialPack && l.option === "standard" && !recentOrders.some((o) => o.slug === l.slug)) return { slug: l.slug, advice: "downsize" as CartAdvice, reason: `First time? The ${p.trialPack.packCount} trial costs less up front.` };
    return { slug: l.slug, advice: "continue" as CartAdvice, reason: "" };
  });
  const items = cart.map((l) => itemFromSlug(l.slug, { id: `cart:${l.slug}` })).filter((x): x is StackItem => !!x);
  const a = analyzeStack(items);
  for (const d of a.duplicates) {
    const line = lines.find((x) => `cart:${x.slug}` === d.drop);
    if (line) Object.assign(line, { advice: "consolidate", reason: `Overlaps heavily with another item in your cart. ${d.reason}` });
  }
  // Shipping optimisation: something in the pantry is due within ten days. Add it now to save a delivery.
  const dueSoon = pantry.filter((x) => x.slug && !cart.some((c) => c.slug === x.slug) && (x.remainingServings ?? 99) / (ROUTINE_META[x.slug]?.servingsPerDay ?? 1) <= 10).map((x) => x.slug!);
  return { lines, overlaps: a.overlaps, review: a.review, addToSaveShipment: dueSoon.filter(recommendableSlug) };
}

/* ───────── Predictive refill ───────── */

export interface RefillInput {
  servingsTotal: number;
  servingsPerDay: number;
  startedAt: string;
  /** Servings the shopper told us they've used, overriding the estimate. */
  usedOverride?: number | null;
  leadDays?: number;
  now?: number;
}

export function predictRefill(r: RefillInput) {
  const now = r.now ?? Date.now();
  const days = Math.max(0, (now - Date.parse(r.startedAt)) / 864e5);
  const used = r.usedOverride ?? Math.min(r.servingsTotal, Math.round(days * r.servingsPerDay));
  const remaining = Math.max(0, r.servingsTotal - used);
  const daysLeft = Math.floor(remaining / Math.max(0.1, r.servingsPerDay));
  const runOut = new Date(now + daysLeft * 864e5);
  const lead = r.leadDays ?? 4;
  const refillBy = new Date(runOut.getTime() - lead * 864e5);
  const status = remaining === 0 ? "out" : daysLeft <= lead ? "refill-now" : daysLeft <= lead + 7 ? "refill-soon" : "plenty";
  return { used, remaining, daysLeft, runOut: runOut.toISOString(), refillBy: refillBy.toISOString(), status } as const;
}

/* ───────── Build My Flow ───────── */

export interface Placement {
  slug: string;
  slot: Slot;
}

export function checkFlow(placements: Placement[]) {
  const issues: { slug: string; slot: Slot; level: "info" | "warn"; text: string }[] = [];
  for (const pl of placements) {
    const meta = ROUTINE_META[pl.slug];
    const p = PRODUCT_BY_SLUG[pl.slug];
    if (!meta || !p) continue;
    if (!meta.flexible && !meta.slots.includes(pl.slot)) issues.push({ slug: pl.slug, slot: pl.slot, level: "warn", text: `The pack says: ${meta.note.toLowerCase()}.` });
    if (pl.slug === "satiety-craving-control" && (pl.slot === "sleep" || pl.slot === "night")) issues.push({ slug: pl.slug, slot: pl.slot, level: "warn", text: "Not to be taken just before bed or lying down (choking hazard)." });
    if (pl.slug === "indian-vegetarian-complete") issues.push({ slug: pl.slug, slot: pl.slot, level: "info", text: "Keep it two hours away from chai or coffee." });
  }
  const unique = [...new Set(placements.map((p) => p.slug))];
  const items = unique.map((s) => itemFromSlug(s)).filter((x): x is StackItem => !!x);
  const analysis = analyzeStack(items);
  const moments = new Set(placements.map((p) => p.slot)).size;
  const cost = Math.round(unique.reduce((n, s) => n + (PRODUCT_BY_SLUG[s] ? perServe(PRODUCT_BY_SLUG[s], "standard") : 0), 0));
  return { issues, analysis, moments, actions: placements.length, costPerDay: cost };
}

/** Default placements for a set of products: each product goes to its first recommended slot. */
export function autoPlace(slugs: string[]): Placement[] {
  return slugs.flatMap((slug) => (ROUTINE_META[slug]?.slots ?? ["breakfast"]).map((slot) => ({ slug, slot })));
}

/* ───────── One-Tap Simplify ───────── */

export function simplify(slugs: string[], budgetPerDay?: number | null, external: StackItem[] = []) {
  const items = [...slugs.map((s) => itemFromSlug(s)).filter((x): x is StackItem => !!x), ...external];
  const before = analyzeStack(items);
  const drop = new Set(before.duplicates.map((d) => d.drop));
  let kept = items.filter((i) => !drop.has(i.id));
  const steps: string[] = before.duplicates.map((d) => `Drop ${items.find((i) => i.id === d.drop)?.label}: ${d.reason}`);
  // Stay within budget: drop the most expensive per day first, keeping at least one.
  if (budgetPerDay != null) {
    const sorted = [...kept].sort((a, b) => (b.costPerDay ?? 0) - (a.costPerDay ?? 0));
    while (sorted.length > 1 && sorted.reduce((n, i) => n + (i.costPerDay ?? 0), 0) > budgetPerDay) {
      const out = sorted.shift()!;
      steps.push(`Pause ${out.label} to stay within ₹${budgetPerDay}/day.`);
    }
    kept = sorted;
  }
  // Fewer moments: move flexible products into a slot already in use.
  const placements = autoPlace(kept.filter((i) => i.slug).map((i) => i.slug!));
  const fixed = new Set(placements.filter((p) => !ROUTINE_META[p.slug]?.flexible).map((p) => p.slot));
  const merged = placements.map((p) => {
    if (ROUTINE_META[p.slug]?.flexible && !fixed.has(p.slot) && fixed.size) {
      const target = SLOTS.find((s) => fixed.has(s.id))!.id;
      steps.push(`Take ${PRODUCT_BY_SLUG[p.slug].name} at ${target} with your other products.`);
      return { ...p, slot: target };
    }
    return p;
  });
  const after = analyzeStack(kept);
  return {
    steps,
    kept: kept.map((i) => i.id),
    placements: merged,
    before: { products: items.length, moments: new Set(autoPlace(slugs).map((p) => p.slot)).size, costPerDay: before.complexity.costPerDay },
    after: { products: kept.length, moments: new Set(merged.map((p) => p.slot)).size, costPerDay: after.complexity.costPerDay },
  };
}

/* ───────── Generative UI planner (P1 preview) ───────── */

export type SectionKind = "world" | "education" | "food-first" | "product" | "availability" | "trial" | "compare" | "tool" | "expert" | "goals";

export function planPage(query: string): { title: string; sections: { kind: SectionKind; ref?: string }[]; intent: Intent } {
  const intent = parseIntent(query);
  if (intent.medical) return { title: "Let's get you the right help", intent, sections: [{ kind: "expert" }, { kind: "food-first", ref: intent.goals[0] }] };
  const world = intent.world ? WORLDS.find((w) => w.id === intent.world) : undefined;
  const goalId = intent.goals[0] ?? world?.goal;
  const pick = goalId ? giveMeOne({ goal: goalId, format: intent.format ?? undefined, budgetPerDay: intent.budgetPerDay }) : null;
  const sections: { kind: SectionKind; ref?: string }[] = [];
  if (world) sections.push({ kind: "world", ref: world.id });
  if (goalId) sections.push({ kind: "education", ref: goalId });
  if (pick?.slug && pick.outcome === "product") {
    sections.push({ kind: "product", ref: pick.slug }, { kind: "availability", ref: pick.slug });
    if (pick.trial) sections.push({ kind: "trial", ref: pick.slug });
    if (pick.alternatives.length) sections.push({ kind: "compare", ref: [pick.slug, ...pick.alternatives].join(",") });
  }
  if (goalId) sections.push({ kind: "food-first", ref: goalId });
  if (!goalId) sections.push({ kind: "goals" });
  sections.push({ kind: "tool", ref: intent.noBuy ? "scan" : "flow" });
  const title = world ? world.label : goalId ? GOAL_BY_ID[goalId].label : "Start here";
  return { title, sections, intent };
}
