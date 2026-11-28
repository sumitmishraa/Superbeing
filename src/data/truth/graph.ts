/**
 * Product Truth Graph: SKU → Formula → Ingredient → Form → Quantity → Evidence → Claim → Manufacturer → Batch → Testing.
 *
 * Built from products.ts at import time so a dose is typed once, in the catalogue. Everything that
 * reasons about formulas (overlap, finder, no-buy, SuperGuide, PDP truth panel, passport) reads this.
 */

import { PRODUCTS, type Product } from "@/data/products";
import { NUTRIENTS, nutrientKeyFor, parseDose, type NutrientKey } from "./nutrients";

export type Slot = "wake" | "breakfast" | "work" | "lunch" | "activity" | "dinner" | "night" | "sleep";
export const SLOTS: { id: Slot; label: string; time: string }[] = [
  { id: "wake", label: "Wake", time: "7:00" },
  { id: "breakfast", label: "Breakfast", time: "8:30" },
  { id: "work", label: "Work", time: "11:00" },
  { id: "lunch", label: "Lunch", time: "13:30" },
  { id: "activity", label: "Activity", time: "18:00" },
  { id: "dinner", label: "Dinner", time: "20:30" },
  { id: "night", label: "Night", time: "22:00" },
  { id: "sleep", label: "Sleep", time: "23:00" },
];

export type Flag =
  | "iron-child-safety"
  | "pregnancy"
  | "mood-medication"
  | "sedative-medication"
  | "blood-thinner"
  | "antidiabetic"
  | "immunocompromised"
  | "fish"
  | "animal-derived"
  | "choking"
  | "haemochromatosis"
  | "high-sodium";

/** Flags that turn any overlap or medication answer into "talk to a professional first". */
export const REVIEW_FLAGS: Flag[] = ["mood-medication", "sedative-medication", "blood-thinner", "antidiabetic", "pregnancy", "haemochromatosis"];

export const FLAG_LABEL: Record<Flag, string> = {
  "iron-child-safety": "Contains iron: keep away from children",
  pregnancy: "Not for use in pregnancy",
  "mood-medication": "Check with your doctor if you take antidepressant or mood medication",
  "sedative-medication": "Check with your doctor if you take sedatives or sleep medication",
  "blood-thinner": "Check with your doctor if you take blood thinners",
  antidiabetic: "Check with your doctor if you take antidiabetic medication",
  immunocompromised: "Contains live cultures: check with your doctor if immunocompromised",
  fish: "Contains fish",
  "animal-derived": "Animal-derived ingredients",
  choking: "Take with plenty of water",
  haemochromatosis: "Check with your doctor if you have haemochromatosis",
  "high-sodium": "High sodium per serve",
};

const FLAG_RULES: [RegExp, Flag][] = [
  [/iron/i, "iron-child-safety"],
  [/pregnan/i, "pregnancy"],
  [/SSRI|SNRI|MAOI|antidepressant/i, "mood-medication"],
  [/sedative|sleep medication/i, "sedative-medication"],
  [/blood-thinning/i, "blood-thinner"],
  [/antidiabetic/i, "antidiabetic"],
  [/immunocompromised/i, "immunocompromised"],
  [/contains fish/i, "fish"],
  [/animal-derived|bovine/i, "animal-derived"],
  [/choking/i, "choking"],
  [/haemochromatosis/i, "haemochromatosis"],
  [/sodium about 1|total sodium/i, "high-sodium"],
];

export interface FormulaLine {
  group: string;
  name: string;
  /** As printed on the label. */
  dose: string;
  amount: number | null;
  unit: string | null;
  approx: boolean;
  disclosed: boolean;
  nutrient: NutrientKey;
  /** Actives carry the formula; base covers premix, carriers and sweetening carbohydrate. */
  role: "active" | "base";
  purpose: string;
}

export interface RoutineMeta {
  /** Recommended moments from the pack instructions. */
  slots: Slot[];
  /** Separate times a day you have to remember it. */
  actions: number;
  /** Servings used per day of normal use. */
  servingsPerDay: number;
  /** Instruction the timeline shows in the slot. */
  note: string;
  /** Pack instructions say "as needed" or "once a day" with no fixed time. */
  flexible?: boolean;
  needsWater?: number;
  format: "sachet" | "stick" | "melt" | "tablet" | "softgel" | "capsule";
}

/** Timing taken from each SKU's "How to take" in the brief. Kept beside the graph so Build My Flow never guesses. */
export const ROUTINE_META: Record<string, RoutineMeta> = {
  "bloat-gut-reset": { slots: ["dinner"], actions: 1, servingsPerDay: 1, note: "After your main meal, in 200ml water", needsWater: 200, format: "sachet" },
  "daily-fibre-gap": { slots: ["dinner"], actions: 1, servingsPerDay: 1, note: "After your main meal, in 200ml water", needsWater: 200, format: "sachet" },
  "gut-brain-nutrition": { slots: ["night"], actions: 1, servingsPerDay: 1, note: "Once a day, stirred into water", flexible: true, format: "sachet" },
  "night-recovery-magnesium": { slots: ["sleep"], actions: 1, servingsPerDay: 1, note: "Before bed, in warm water (60–70°C)", needsWater: 200, format: "sachet" },
  "stresscalm-nutrition": { slots: ["breakfast", "dinner"], actions: 2, servingsPerDay: 2, note: "One capsule at breakfast, one at dinner", format: "capsule" },
  "brain-age-40-plus": { slots: ["lunch"], actions: 1, servingsPerDay: 1, note: "Straight after a meal that contains some fat", format: "melt" },
  "indian-vegetarian-complete": { slots: ["breakfast", "dinner"], actions: 2, servingsPerDay: 2, note: "One capsule at breakfast, one at dinner, two hours apart from chai", format: "capsule" },
  "omega-precision": { slots: ["lunch"], actions: 1, servingsPerDay: 1, note: "With a meal that contains some fat", format: "softgel" },
  "satiety-craving-control": { slots: ["lunch"], actions: 1, servingsPerDay: 1, note: "30 minutes before a meal, with at least 250ml water. Not before lying down", needsWater: 250, format: "sachet" },
  "hydra-move": { slots: ["activity"], actions: 1, servingsPerDay: 1, note: "Around heavy-sweat activity. Mind the daily stick limit", format: "stick" },
  "hydra-zero": { slots: ["work"], actions: 1, servingsPerDay: 1, note: "As needed through the day", flexible: true, format: "stick" },
  "hair-root": { slots: ["breakfast", "dinner"], actions: 2, servingsPerDay: 2, note: "One capsule at breakfast, one at dinner", format: "capsule" },
  "super-men-cleartone": { slots: ["breakfast", "dinner"], actions: 2, servingsPerDay: 2, note: "One capsule at breakfast, one at dinner, with food", format: "capsule" },
  "women-monthly-nutrition": { slots: ["breakfast", "dinner"], actions: 2, servingsPerDay: 2, note: "One capsule at breakfast, one at dinner", format: "capsule" },
  "collagen-glow-matrix": { slots: ["breakfast"], actions: 1, servingsPerDay: 1, note: "Once a day in 150ml water", flexible: true, needsWater: 150, format: "sachet" },
  massbuild: { slots: ["sleep"], actions: 1, servingsPerDay: 2, note: "Two capsules together before sleep, after the evening meal", format: "capsule" },
};

export interface TruthNode {
  sku: string;
  slug: string;
  product: Product;
  lines: FormulaLine[];
  actives: FormulaLine[];
  /** Nutrient → total amount per day of normal use (summed across lines, e.g. EPA + DHA). */
  perDay: Partial<Record<NutrientKey, { amount: number; unit: string | null; approx: boolean }>>;
  flags: Flag[];
  routine: RoutineMeta | null;
  formulaVersion: string;
  packagingVersion: string;
  /** Science-team reference status. No citation is shown until the science team supplies one. */
  evidence: { status: "pending-science-review"; note: string };
}

const BASE_GROUPS = /^(carrier|carbohydrate)$/i;

function buildLines(p: Product): FormulaLine[] {
  return p.formula.flatMap((g) =>
    g.items.map((it) => {
      const dose = parseDose(it.dose);
      const nutrient = nutrientKeyFor(it.name, it.dose);
      const base = nutrient === "premix" || nutrient === "electrolyte-carb" || BASE_GROUPS.test(g.group) || /^sugar$/i.test(it.name);
      return {
        group: g.group,
        name: it.name,
        dose: it.dose,
        amount: dose.amount,
        unit: dose.unit,
        approx: dose.approx,
        disclosed: dose.disclosed,
        nutrient,
        role: base ? ("base" as const) : ("active" as const),
        purpose: NUTRIENTS[nutrient].purpose,
      };
    }),
  );
}

function buildNode(p: Product): TruthNode {
  const lines = buildLines(p);
  const routine = ROUTINE_META[p.slug] ?? null;
  // The brief lists every dose as the total for one day of use (split tablets are listed per
  // tablet, e.g. "KSM-66®, morning" + "KSM-66®, evening"), so summing lines gives the daily total.
  const perDay: TruthNode["perDay"] = {};
  for (const l of lines) {
    if (l.amount == null || l.role !== "active" || l.nutrient === "other" || l.nutrient === "enzymes") continue;
    const cur = perDay[l.nutrient];
    perDay[l.nutrient] = { amount: (cur?.amount ?? 0) + l.amount, unit: l.unit, approx: (cur?.approx ?? false) || l.approx };
  }
  const safetyText = [...p.safety, p.frontOfPackNote ?? ""].join(" ");
  const flags = [...new Set(FLAG_RULES.filter(([re]) => re.test(safetyText)).map(([, f]) => f))];
  if (perDay.iron && !flags.includes("iron-child-safety")) flags.push("iron-child-safety");
  return {
    sku: p.code,
    slug: p.slug,
    product: p,
    lines,
    actives: lines.filter((l) => l.role === "active"),
    perDay,
    flags,
    routine,
    formulaVersion: p.status === "live" ? "F1.0 (Phase-1 launch formula)" : "In development",
    packagingVersion: p.status === "live" ? "P1.0" : "Not final",
    evidence: {
      status: "pending-science-review",
      note: "Ingredient research references are being compiled by our science team and will be listed here. Research is on the ingredients, not a study of this product.",
    },
  };
}

/** Every visible product (hidden SKUs never enter the graph). */
export const TRUTH: TruthNode[] = PRODUCTS.map(buildNode);
export const TRUTH_BY_SLUG: Record<string, TruthNode> = Object.fromEntries(TRUTH.map((n) => [n.slug, n]));

/** Products that can be recommended, sold or put in a routine. Coming-soon SKUs never qualify. */
export const RECOMMENDABLE = TRUTH.filter((n) => n.product.status === "live");
