/**
 * Routines: two capsules that belong together, 10% off when both are bought one-time (user decision,
 * 29 Nov 2026). The saving applies automatically in the cart whenever both are present, so a shopper
 * who adds the second bottle by hand gets the same price as one who taps "Upgrade to the routine".
 * Monthly lines already save 15% and are left out, so savings never stack.
 * Each product belongs to exactly one routine.
 * Pairs are checked against combined daily amounts: Hair Root 2.0 + Women Monthly Nutrition would give
 * 48mg elemental iron a day (above the ~45mg adult upper limit), so they are deliberately NOT paired.
 */

import { PRODUCT_BY_SLUG, type Line, type Product } from "./products";

export const ROUTINE_OFF = 0.1;

export interface Routine {
  id: string;
  name: string;
  /** What the pair is for, in one line. Restates the two products' permitted claims. */
  tagline: string;
  line: Line;
  slugs: [string, string];
}

export const ROUTINES: Routine[] = [
  {
    id: "his-routine",
    name: "His routine",
    tagline: "Strength and overnight recovery, plus antioxidant support for skin.",
    line: "men",
    slugs: ["massbuild", "super-men-cleartone"],
  },
  {
    id: "her-monthly",
    name: "Her monthly routine",
    tagline: "Iron and cycle nutrition across the month, with support for stress resilience and calm.",
    line: "women",
    slugs: ["women-monthly-nutrition", "stresscalm-nutrition"],
  },
  {
    id: "hair-basics",
    name: "Hair + Basics",
    tagline: "Support for healthy hair growth, plus the gaps a vegetarian plate leaves.",
    line: "women",
    slugs: ["hair-root", "indian-vegetarian-complete"],
  },
];

export const ROUTINE_BY_ID = Object.fromEntries(ROUTINES.map((r) => [r.id, r])) as Record<string, Routine>;

/** The routine a product belongs to, if any. */
export function routineFor(slug: string): Routine | undefined {
  return ROUTINES.find((r) => r.slugs.includes(slug));
}

/** The other product in this product's routine. */
export function partnerOf(slug: string): Product | undefined {
  const r = routineFor(slug);
  const other = r?.slugs.find((s) => s !== slug);
  return other ? PRODUCT_BY_SLUG[other] : undefined;
}

export function routineProducts(r: Routine): Product[] {
  return r.slugs.map((s) => PRODUCT_BY_SLUG[s]).filter(Boolean);
}

/** MRP of the pair, the routine price, and the saving in rupees. */
export function routinePrice(r: Routine): { mrp: number; price: number; saves: number } {
  const mrp = routineProducts(r).reduce((n, p) => n + p.price, 0);
  const saves = Math.round(mrp * ROUTINE_OFF);
  return { mrp, price: mrp - saves, saves };
}
