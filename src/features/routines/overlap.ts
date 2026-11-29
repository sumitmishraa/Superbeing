import type { Product } from "@/data/products";

/**
 * Actives printed on both labels of a pair, with the combined daily amount when the units match.
 * Shown on routine pages so nobody stacks two bottles without seeing the total (e.g. iron in Her routine).
 */

const key = (name: string) =>
  name
    .replace(/[®™]/g, "")
    .replace(/\([^)]*\)/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

const amount = (dose: string) => {
  const m = dose.replace(/,/g, "").match(/^~?\s*([\d.]+)\s*([a-zA-Z]+(?: CFU)?)$/);
  return m ? { n: Number(m[1]), unit: m[2] } : null;
};

export interface SharedActive {
  name: string;
  doses: [string, string];
  /** "48mg" when both doses use the same unit, else null. */
  total: string | null;
}

export function sharedActives(a: Product, b: Product): SharedActive[] {
  const lines = (p: Product) => p.formula.flatMap((g) => g.items);
  const out: SharedActive[] = [];
  for (const x of lines(a)) {
    const y = lines(b).find((it) => key(it.name) === key(x.name));
    if (!y) continue;
    const ax = amount(x.dose);
    const ay = amount(y.dose);
    const total = ax && ay && ax.unit === ay.unit ? `${(ax.n + ay.n).toLocaleString("en-IN")}${ax.unit}` : null;
    out.push({ name: x.name.replace(/\s*\([^)]*\)/g, ""), doses: [x.dose, y.dose], total });
  }
  return out;
}
