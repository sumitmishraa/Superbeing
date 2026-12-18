/**
 * Protein Check and Fibre Check (Body world, v9). Pure functions over src/data/foods.ts.
 *
 * Targets, each with its source:
 *  - Protein: ICMR-NIN 2020 RDA, 0.83 g per kg body weight a day for healthy adults; 1 g/kg for people
 *    eating a mostly cereal-based diet with lower-quality protein (footnote to Table 2a).
 *    https://www.nin.res.in/rdabook/brief_note.pdf
 *  - Fibre: CEEW's 2025 analysis of national consumption data put average daily need at 32.7 g.
 *    NIN's guidelines say "include more fibre-rich foods" but give no single number in the public booklet.
 * This is food guidance for healthy adults, not a diagnosis. Nothing here recommends a product.
 */

import { FOOD_BY_ID, FOODS, type Food } from "@/data/foods";

export type Diet = "veg" | "egg" | "non-veg" | "vegan";

export const PROTEIN_RDA_PER_KG = 0.83;
export const PROTEIN_CEREAL_DIET_PER_KG = 1;
export const FIBRE_REFERENCE_G = 32.7;

export const TARGET_SOURCES = {
  protein: { label: "ICMR-NIN Nutrient Requirements 2020", href: "https://www.nin.res.in/rdabook/brief_note.pdf" },
  fibre: { label: "CEEW analysis of Indian diets (2025)", href: "https://www.ceew.in/node/4796" },
  guidelines: { label: "ICMR-NIN Dietary Guidelines for Indians", href: "https://nin.res.in/downloads/DGI_Booklet_English_CMYK.pdf" },
} as const;

export interface PlateItem {
  id: string;
  /** Portions, 0.5 steps, capped at 6. */
  qty: number;
}

export interface FoodLine {
  food: Food;
  qty: number;
  protein: number;
  fibre: number;
}

export interface PlateTotals {
  lines: FoodLine[];
  protein: number;
  fibre: number;
  /** Share of the day's protein that comes from roti, rice and millets (0–1). */
  cerealShare: number;
}

const r1 = (n: number) => Math.round(n * 10) / 10;

export function clampQty(q: unknown): number {
  const n = typeof q === "number" && Number.isFinite(q) ? q : 0;
  return Math.max(0, Math.min(6, Math.round(n * 2) / 2));
}

/** Nutrients in a number of portions of one food. */
export function portionNutrients(food: Food, qty = 1) {
  const g = (food.grams * qty) / 100;
  return { protein: food.protein * g, fibre: food.fibre * g };
}

export function plateTotals(items: PlateItem[]): PlateTotals {
  const lines: FoodLine[] = [];
  for (const it of items) {
    const food = Object.hasOwn(FOOD_BY_ID, it.id) ? FOOD_BY_ID[it.id] : undefined;
    const qty = clampQty(it.qty);
    if (!food || qty === 0) continue;
    const n = portionNutrients(food, qty);
    lines.push({ food, qty, protein: r1(n.protein), fibre: r1(n.fibre) });
  }
  const protein = lines.reduce((s, l) => s + l.protein, 0);
  const fibre = lines.reduce((s, l) => s + l.fibre, 0);
  const cereal = lines.filter((l) => l.food.group === "grain").reduce((s, l) => s + l.protein, 0);
  return { lines, protein: r1(protein), fibre: r1(fibre), cerealShare: protein > 0 ? Math.round((cereal / protein) * 100) / 100 : 0 };
}

/** Daily protein target in grams for a body weight (kg). Weight is clamped to 30–150 kg. */
export function proteinTarget(weightKg: number, cerealHeavy = false): number {
  const w = Math.max(30, Math.min(150, Number.isFinite(weightKg) ? weightKg : 60));
  return r1(w * (cerealHeavy ? PROTEIN_CEREAL_DIET_PER_KG : PROTEIN_RDA_PER_KG));
}

export function fitsDiet(f: Food, diet: Diet): boolean {
  if (diet === "vegan") return !f.nonVeg && !f.dairy;
  if (diet === "veg") return !f.nonVeg;
  if (diet === "egg") return !f.nonVeg || f.id === "egg";
  return true;
}

export interface Suggestion {
  food: Food;
  /** Portions to add (whole or half). */
  qty: number;
  adds: number;
}

/**
 * Up to `n` everyday foods that close a gap, richest per portion first, one per food group so the
 * answer reads like a plate rather than three kinds of dal. Returns [] when there is no real gap.
 */
export function closeGap(nutrient: "protein" | "fibre", gap: number, diet: Diet, n = 3): Suggestion[] {
  if (gap <= 0.5) return [];
  const ranked = FOODS.filter((f) => fitsDiet(f, diet))
    .map((food) => ({ food, per: portionNutrients(food)[nutrient] }))
    .filter((x) => x.per >= (nutrient === "protein" ? 2.5 : 1.5))
    .sort((a, b) => b.per - a.per);
  const out: Suggestion[] = [];
  const groups = new Set<string>();
  let left = gap;
  for (const { food, per } of ranked) {
    if (out.length >= n || left <= 0.5) break;
    if (groups.has(food.group)) continue;
    groups.add(food.group);
    const qty = Math.min(2, Math.max(1, Math.ceil((left / per) * 2) / 2));
    out.push({ food, qty, adds: r1(per * qty) });
    left -= per * qty;
  }
  return out;
}

export interface FoodVerdict {
  protein: { have: number; target: number; gap: number; pct: number };
  fibre: { have: number; target: number; gap: number; pct: number };
  notes: string[];
}

export function verdict(items: PlateItem[], weightKg: number, cerealHeavy = false): FoodVerdict {
  const t = plateTotals(items);
  const pt = proteinTarget(weightKg, cerealHeavy);
  const pct = (have: number, target: number) => Math.min(100, Math.round((have / target) * 100));
  const notes: string[] = [];
  if (t.protein > 0 && t.cerealShare > 0.45)
    notes.push(`About ${Math.round(t.cerealShare * 100)}% of this protein comes from roti, rice and millets. NIN suggests roughly three parts cereal to one part dal, which improves protein quality.`);
  if (t.lines.length && !t.lines.some((l) => l.food.group === "veg" || l.food.group === "fruit"))
    notes.push("No vegetables or fruit yet. NIN suggests at least 400 g of vegetables a day.");
  return {
    protein: { have: t.protein, target: pt, gap: r1(Math.max(0, pt - t.protein)), pct: pct(t.protein, pt) },
    fibre: { have: t.fibre, target: FIBRE_REFERENCE_G, gap: r1(Math.max(0, FIBRE_REFERENCE_G - t.fibre)), pct: pct(t.fibre, FIBRE_REFERENCE_G) },
    notes,
  };
}

/** A typical day used as the starting plate, so the page shows an answer before anyone types. */
export const SAMPLE_DAY: PlateItem[] = [
  { id: "poha", qty: 1 },
  { id: "cow-milk", qty: 1 },
  { id: "roti", qty: 3 },
  { id: "toor-dal", qty: 1 },
  { id: "rice", qty: 1 },
  { id: "bhindi", qty: 1 },
  { id: "banana", qty: 1 },
];
