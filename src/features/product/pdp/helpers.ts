import { FREE_SHIPPING_AT, type Product } from "@/data/products";
import { capsuleGroups, type CapsuleGroup } from "@/data/capsules";
import { DELIVERY_FEE, packDays, packPrice } from "@/lib/pricing";
import type { PackOption } from "@/lib/store";

/** Words that describe release timing. While release claims are unvalidated they never reach the page. */
const TIMING =
  /night|overnight|release|all-day|\b\d+-hour|second-wave|steady|\blater\b|extended|more of the (day|night)/i;

/**
 * The "what makes it different" sentence, made safe. MassBuild's sentence ends "...so it keeps working
 * through the night": the timing clause is cut at the last comma before the match, and a sentence that
 * is nothing but timing is dropped.
 */
export function safeDifference(p: Product): string | null {
  const text = p.difference?.trim();
  if (!text) return null;
  const m = TIMING.exec(text);
  if (!m) return text;
  const head = text.slice(0, m.index);
  const cut = head.lastIndexOf(",");
  if (cut < 30) return null;
  const clean = head.slice(0, cut).trim();
  const withoutWith = clean.replace(/,?\s+with\s+\S[^,]*$/i, "").trim();
  return `${withoutWith.length > 30 ? withoutWith : clean}.`;
}

/**
 * The lead sentence under the product name. The shelf tagline can carry timing words (MassBuild's says
 * "overnight"), so when it does, the first printed claim is used instead.
 */
export function safeTagline(p: Product): string {
  const t = p.tagline?.trim() ?? "";
  if (t && !TIMING.test(t)) return t;
  return p.claims[0] ? `${p.claims[0].replace(/\.$/, "")}.` : "";
}

/**
 * Capsule groups for the page. Bead names, roles and notes can describe release timing, so every bead is
 * shown as a plain numbered bead group, whatever the source calls it.
 */
export function safeGroups(p: Product): CapsuleGroup[] {
  let bead = 0;
  return capsuleGroups(p).map((g) => {
    if (g.kind !== "bead") return g;
    bead += 1;
    return {
      ...g,
      name: `Bead group ${bead}`,
      short: `Bead ${bead}`,
      roleLabel: "Bead",
      note: "Kept apart from the powder.",
      pantone: undefined,
    };
  });
}

const fmtDay = (d: Date) =>
  d.toLocaleDateString("en-IN", { day: "numeric", month: "long" });

export function dayLabel(offsetDays: number) {
  return fmtDay(new Date(Date.now() + offsetDays * 864e5));
}

export interface Choice {
  option: PackOption;
  subscribe: boolean;
  qty: number;
}

/** Everything the live slip shows for the current choice. Delivery follows pricing.ts: free from FREE_SHIPPING_AT. */
export function slipFor(p: Product, c: Choice, price: number) {
  const bottles = c.subscribe ? 1 : c.qty;
  const list = packPrice(p, c.option) * bottles;
  const save = Math.max(0, list - price);
  const delivery = price >= FREE_SHIPPING_AT ? 0 : DELIVERY_FEE;
  const days = packDays(p, c.option) * bottles;
  return {
    bottles,
    list,
    save,
    delivery,
    total: price + delivery,
    days,
    perDay: price / days,
  };
}

/** Same sentence-case claims, first three only, verbatim. */
export const topClaims = (p: Product) => p.claims.slice(0, 3);

/** The formula group an ingredient sits in (matched by its first distinctive word, as doseFor does). */
export function groupFor(p: Product, ingredient: string): string | null {
  const words = ingredient
    .replace(/[®™]/g, "")
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 2);
  for (const key of words)
    for (const g of p.formula)
      for (const it of g.items)
        if (it.name.toLowerCase().replace(/[®™]/g, "").includes(key))
          return g.group;
  return null;
}
