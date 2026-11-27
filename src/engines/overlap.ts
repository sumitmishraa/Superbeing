/**
 * Overlap engine (Modules 15–17, 20, 35). Pure functions, no I/O.
 *
 * Compares a stack of products (ours or anyone's label) on nutrient keys. It never answers "yes,
 * safe to combine": it reports what overlaps, which mandatory warnings apply and when a
 * professional should look. This is a label comparison, not a drug-interaction assessment.
 */

import { NUTRIENTS, nutrientKeyFor, parseDose, formatAmount, type NutrientKey } from "@/data/truth/nutrients";
import { FLAG_LABEL, REVIEW_FLAGS, TRUTH_BY_SLUG, type Flag } from "@/data/truth/graph";
import { perServe } from "@/lib/pricing";

export interface StackNutrient {
  key: NutrientKey;
  name: string;
  amount: number | null;
  unit: string | null;
}

export interface StackItem {
  id: string;
  label: string;
  brand: string;
  slug?: string;
  source: "superbeing" | "external";
  nutrients: StackNutrient[];
  flags: Flag[];
  actionsPerDay: number;
  servingsPerDay: number;
  remainingServings?: number;
  costPerDay?: number;
}

export function itemFromSlug(slug: string, extra: Partial<StackItem> = {}): StackItem | null {
  const n = TRUTH_BY_SLUG[slug];
  if (!n) return null;
  const nutrients: StackNutrient[] = Object.entries(n.perDay).map(([key, v]) => ({
    key: key as NutrientKey,
    name: NUTRIENTS[key as NutrientKey].label,
    amount: v!.amount,
    unit: v!.unit,
  }));
  return {
    id: extra.id ?? `sb:${slug}`,
    label: n.product.name,
    brand: "Superbeing",
    slug,
    source: "superbeing",
    nutrients,
    flags: n.flags,
    actionsPerDay: n.routine?.actions ?? 1,
    servingsPerDay: n.routine?.servingsPerDay ?? 1,
    costPerDay: n.product.status === "live" ? perServe(n.product, "standard") : undefined,
    ...extra,
  };
}

export interface ExternalInput {
  id?: string;
  name: string;
  brand?: string;
  /** Ingredient lines as read from a label, e.g. { name: "Iron (as ferrous bisglycinate)", dose: "18mg" }. */
  ingredients: { name: string; dose?: string; amount?: number | null; unit?: string | null }[];
  servingsPerDay?: number;
  actionsPerDay?: number;
  remainingServings?: number;
  /** Words on the label that map to mandatory flags ("fish", "iron", "pregnancy"...). */
  warnings?: string[];
}

const EXTERNAL_FLAG_RULES: [RegExp, Flag][] = [
  [/iron/i, "iron-child-safety"],
  [/pregnan/i, "pregnancy"],
  [/antidepress|ssri|snri|maoi/i, "mood-medication"],
  [/sedative|sleep medic/i, "sedative-medication"],
  [/blood[- ]thin|anticoag|warfarin/i, "blood-thinner"],
  [/diabet/i, "antidiabetic"],
  [/fish|krill/i, "fish"],
];

export function itemFromExternal(input: ExternalInput): StackItem {
  const nutrients: StackNutrient[] = input.ingredients.map((ing) => {
    const parsed = ing.dose ? parseDose(ing.dose) : { amount: ing.amount ?? null, unit: ing.unit ?? null };
    return { key: nutrientKeyFor(ing.name, ing.dose ?? ""), name: ing.name, amount: parsed.amount, unit: parsed.unit };
  });
  const text = [...input.ingredients.map((i) => i.name), ...(input.warnings ?? [])].join(" ");
  const flags = [...new Set(EXTERNAL_FLAG_RULES.filter(([re]) => re.test(text)).map(([, f]) => f))];
  // Same nutrient-driven flags as our own SKUs, so an outside label is held to the same checks.
  const keys = new Set(nutrients.map((n) => n.key));
  if (keys.has("saffron") || keys.has("5-htp") || keys.has("mucuna")) flags.push("mood-medication");
  if (keys.has("omega-3") && !flags.includes("blood-thinner")) flags.push("blood-thinner");
  return {
    id: input.id ?? `ext:${input.brand ?? ""}:${input.name}`.toLowerCase().replace(/\s+/g, "-"),
    label: input.name,
    brand: input.brand ?? "Other brand",
    source: "external",
    nutrients,
    flags: [...new Set(flags)],
    actionsPerDay: input.actionsPerDay ?? 1,
    servingsPerDay: input.servingsPerDay ?? 1,
    remainingServings: input.remainingServings,
  };
}

/** Nutrients that are not worth flagging when they appear twice (carriers, cultures, base). */
const QUIET: NutrientKey[] = ["other", "premix", "electrolyte-carb", "piperine", "enzymes", "citrate", "chloride", "probiotic"];

export interface Overlap {
  key: NutrientKey;
  label: string;
  items: { id: string; label: string; amount: number | null; unit: string | null }[];
  total: string | null;
  review: boolean;
}

export type ItemVerdict = "keep" | "compare" | "duplicate" | "finish-first" | "simplify" | "professional-review";

export interface StackContext {
  takesMedication?: boolean;
  pregnant?: boolean;
}

export interface StackAnalysis {
  overlaps: Overlap[];
  duplicates: { keep: string; drop: string; reason: string }[];
  warnings: { flag: Flag; label: string; items: string[] }[];
  complexity: { products: number; actionsPerDay: number; level: "simple" | "moderate" | "busy"; costPerDay: number };
  review: { needed: boolean; reasons: string[] };
  summary: "simple" | "overlaps" | "professional-review";
  perItem: { id: string; label: string; verdict: ItemVerdict; reason: string }[];
  /** Why the check could not be more specific. */
  needsMoreInfo: string[];
}

function sumAmounts(items: Overlap["items"]): string | null {
  const units = new Set(items.map((i) => i.unit));
  if (units.size !== 1 || items.some((i) => i.amount == null)) return null;
  const total = items.reduce((n, i) => n + (i.amount ?? 0), 0);
  return formatAmount(total, items[0].unit);
}

function activeKeys(item: StackItem): Set<NutrientKey> {
  return new Set(item.nutrients.map((n) => n.key).filter((k) => !QUIET.includes(k)));
}

export function analyzeStack(items: StackItem[], ctx: StackContext = {}): StackAnalysis {
  const byKey = new Map<NutrientKey, Overlap["items"]>();
  for (const item of items) {
    const seen = new Map<NutrientKey, { amount: number | null; unit: string | null }>();
    for (const n of item.nutrients) {
      if (QUIET.includes(n.key)) continue;
      const cur = seen.get(n.key);
      seen.set(n.key, { amount: cur?.amount != null && n.amount != null ? cur.amount + n.amount : (n.amount ?? cur?.amount ?? null), unit: n.unit ?? cur?.unit ?? null });
    }
    for (const [key, v] of seen) {
      const list = byKey.get(key) ?? [];
      list.push({ id: item.id, label: item.label, amount: v.amount, unit: v.unit });
      byKey.set(key, list);
    }
  }

  const overlaps: Overlap[] = [...byKey.entries()]
    .filter(([, list]) => list.length > 1)
    .map(([key, list]) => ({ key, label: NUTRIENTS[key].label, items: list, total: sumAmounts(list), review: !!NUTRIENTS[key].reviewOnOverlap }))
    .sort((a, b) => Number(b.review) - Number(a.review) || b.items.length - a.items.length);

  // Duplicates: the same product twice, or two products whose actives overlap almost entirely.
  const duplicates: StackAnalysis["duplicates"] = [];
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const a = items[i];
      const b = items[j];
      if (a.slug && a.slug === b.slug) {
        duplicates.push({ keep: a.id, drop: b.id, reason: "Same product listed twice." });
        continue;
      }
      const ka = activeKeys(a);
      const kb = activeKeys(b);
      if (!ka.size || !kb.size) continue;
      const shared = [...ka].filter((k) => kb.has(k)).length;
      const similarity = shared / Math.min(ka.size, kb.size);
      if (similarity >= 0.7 && shared >= 2) {
        const [keep, drop] = (a.remainingServings ?? 0) >= (b.remainingServings ?? 0) ? [a, b] : [b, a];
        duplicates.push({ keep: keep.id, drop: drop.id, reason: `${Math.round(similarity * 100)}% of the actives in one are also in the other.` });
      }
    }
  }

  const warnMap = new Map<Flag, string[]>();
  for (const item of items) for (const f of item.flags) warnMap.set(f, [...(warnMap.get(f) ?? []), item.label]);
  const warnings = [...warnMap.entries()].map(([flag, list]) => ({ flag, label: FLAG_LABEL[flag], items: list }));

  const actionsPerDay = items.reduce((n, i) => n + i.actionsPerDay, 0);
  const costPerDay = Math.round(items.reduce((n, i) => n + (i.costPerDay ?? 0), 0));
  const level = actionsPerDay <= 2 ? "simple" : actionsPerDay <= 4 ? "moderate" : "busy";

  const reasons: string[] = [];
  for (const o of overlaps.filter((o) => o.review)) reasons.push(`${o.label} appears in ${o.items.length} products${o.total ? ` (about ${o.total} a day in total)` : ""}.`);
  const reviewFlagsPresent = warnings.filter((w) => REVIEW_FLAGS.includes(w.flag));
  if (ctx.takesMedication && reviewFlagsPresent.length) reasons.push("You take medication, and at least one product carries a medication warning.");
  if (ctx.pregnant && warnMap.has("pregnancy")) reasons.push("You told us you're pregnant, and at least one product is not for use in pregnancy.");
  if (ctx.takesMedication && !reviewFlagsPresent.length) reasons.push("You take medication. Labels can't tell us how supplements sit alongside it.");
  if (reviewFlagsPresent.filter((w) => w.flag === "mood-medication").length && warnMap.get("mood-medication")!.length > 1)
    reasons.push("More than one product carries an antidepressant/mood-medication warning.");

  const needsMoreInfo: string[] = [];
  for (const item of items) {
    if (item.source === "external" && item.nutrients.some((n) => n.amount == null && n.key !== "other")) needsMoreInfo.push(`Some amounts on ${item.label} were not readable, so totals may be incomplete.`);
    if (item.source === "external" && item.nutrients.every((n) => n.key === "other")) needsMoreInfo.push(`We couldn't match the ingredients on ${item.label}. Add them by hand for a full check.`);
  }

  const reviewIds = new Set(overlaps.filter((o) => o.review).flatMap((o) => o.items.map((i) => i.id)));
  const dropIds = new Set(duplicates.map((d) => d.drop));
  const perItem = items.map((item) => {
    const itemReview = (ctx.takesMedication || ctx.pregnant) && item.flags.some((f) => REVIEW_FLAGS.includes(f));
    if (itemReview || reviewIds.has(item.id))
      return { id: item.id, label: item.label, verdict: "professional-review" as const, reason: itemReview ? "Carries a warning that applies to you." : "Shares a nutrient worth checking with a professional." };
    if (dropIds.has(item.id)) {
      const d = duplicates.find((x) => x.drop === item.id)!;
      return { id: item.id, label: item.label, verdict: "duplicate" as const, reason: d.reason };
    }
    const overlapsWithOthers = overlaps.some((o) => o.items.some((i) => i.id === item.id));
    if (overlapsWithOthers && (item.remainingServings ?? 0) > 14) return { id: item.id, label: item.label, verdict: "finish-first" as const, reason: `You still have about ${item.remainingServings} servings. Finish it before adding something similar.` };
    if (level === "busy" && item.actionsPerDay > 1) return { id: item.id, label: item.label, verdict: "simplify" as const, reason: `Adds ${item.actionsPerDay} separate moments to your day.` };
    if (item.source === "external" && overlapsWithOthers) return { id: item.id, label: item.label, verdict: "compare" as const, reason: "Overlaps with something else in your stack. Compare them side by side." };
    return { id: item.id, label: item.label, verdict: "keep" as const, reason: "No overlap with the rest of your stack." };
  });

  const reviewNeeded = reasons.length > 0;
  return {
    overlaps,
    duplicates,
    warnings,
    complexity: { products: items.length, actionsPerDay, level, costPerDay },
    review: { needed: reviewNeeded, reasons },
    summary: reviewNeeded ? "professional-review" : overlaps.length || duplicates.length ? "overlaps" : "simple",
    perItem,
    needsMoreInfo,
  };
}
