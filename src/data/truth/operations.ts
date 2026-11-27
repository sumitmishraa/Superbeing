/**
 * Operations data: pincode serviceability (Module 32), live inventory (Module 34) and the
 * manufacturer / batch / testing records behind the Product Passport (Module 37).
 *
 * EVERYTHING HERE IS DEMO DATA. The brief has no warehouse, inventory, manufacturer or batch
 * information; the shapes are final, the values are placeholders flagged `demo: true` and shown
 * with a "sample data" marker wherever they surface.
 */

import { PRODUCT_BY_SLUG, LIVE_PRODUCTS } from "@/data/products";
import { zoneForPin, type Zone } from "@/engines/economics";

/* ───────── Serviceability ───────── */

export interface Serviceability {
  pin: string;
  serviceable: boolean;
  region: string;
  zone: Zone;
  warehouse: { code: string; city: string };
  standardDays: [number, number];
  express: boolean;
  sameDay: boolean;
  quickCommerce: boolean;
  cod: boolean;
  codLimit: number;
  partialCod: boolean;
  trial: boolean;
  demo: true;
}

/** Remote areas we can't yet reach, or reach prepaid only. */
const REMOTE = /^(744|194|737|79[0-9]|18[0-5])/;

const REGION_BY_DIGIT: Record<string, string> = {
  "1": "Delhi, Haryana, Punjab, HP, J&K",
  "2": "Uttar Pradesh, Uttarakhand",
  "3": "Rajasthan, Gujarat",
  "4": "Maharashtra, Goa, MP, Chhattisgarh",
  "5": "Andhra Pradesh, Telangana, Karnataka",
  "6": "Tamil Nadu, Kerala",
  "7": "West Bengal, Odisha, North East",
  "8": "Bihar, Jharkhand",
};

export function checkPin(pin: string): Serviceability | null {
  if (!/^[1-9]\d{5}$/.test(pin)) return null;
  const zone = zoneForPin(pin);
  const remote = REMOTE.test(pin);
  const local = zone === "local";
  const days: Record<Zone, [number, number]> = { local: [1, 1], metro: [2, 3], regional: [3, 4], national: [4, 6] };
  return {
    pin,
    serviceable: !/^(744)/.test(pin),
    region: local ? "Bengaluru" : REGION_BY_DIGIT[pin[0]] ?? "India",
    zone,
    warehouse: { code: "BLR-1", city: "Bengaluru" },
    standardDays: remote ? [6, 9] : days[zone],
    express: zone === "local" || zone === "metro",
    sameDay: local,
    quickCommerce: local && /^560/.test(pin),
    cod: !remote,
    codLimit: 5000,
    partialCod: !remote,
    trial: !remote,
    demo: true,
  };
}

/* ───────── Inventory ───────── */

export type StockState = "available" | "low" | "restocking" | "preorder" | "unavailable";

export interface Stock {
  state: StockState;
  units: number;
  restockOn?: string;
  demo: true;
}

const LOW = new Set(["collagen-glow-matrix", "hydra-move"]);

export function stockFor(slug: string): Stock {
  const p = PRODUCT_BY_SLUG[slug];
  if (!p || p.status !== "live") return { state: "unavailable", units: 0, demo: true };
  if (LOW.has(slug)) return { state: "low", units: 14, demo: true };
  return { state: "available", units: 240, demo: true };
}

export type DeliveryPromise = "instant" | "same-day" | "express" | "standard" | "unavailable";

export function deliveryPromise(slug: string, pin: string | null): { promise: DeliveryPromise; label: string; stock: Stock } {
  const stock = stockFor(slug);
  if (stock.state === "unavailable") return { promise: "unavailable", label: "Coming soon", stock };
  if (!pin) return { promise: "standard", label: "Delivery in 2–6 days", stock };
  const s = checkPin(pin);
  if (!s || !s.serviceable) return { promise: "unavailable", label: "We don't deliver to this pincode yet", stock };
  if (s.quickCommerce) return { promise: "instant", label: "In under 2 hours via quick delivery (sample)", stock };
  if (s.sameDay) return { promise: "same-day", label: "Today, if ordered before 2pm", stock };
  if (s.express) return { promise: "express", label: `Express: next day · standard ${s.standardDays[0]}–${s.standardDays[1]} days`, stock };
  return { promise: "standard", label: `${s.standardDays[0]}–${s.standardDays[1]} days`, stock };
}

/* ───────── Manufacturer, batches, testing ───────── */

export interface Batch {
  sku: string;
  slug: string;
  batch: string;
  mfgDate: string;
  expiry: string;
  formulaVersion: string;
  packagingVersion: string;
  manufacturer: string;
  fssaiLicence: string;
  tests: { name: string; status: "passed" | "pending" }[];
  release: "released" | "quarantine";
  demo: true;
}

const TESTS = ["Identity of named actives", "Label-claim assay", "Heavy metals (Pb, Cd, As, Hg)", "Microbiological limits", "Moisture / stability"];

function addMonths(iso: string, months: number) {
  const d = new Date(iso);
  d.setMonth(d.getMonth() + months);
  return d.toISOString().slice(0, 10);
}

export const BATCHES: Batch[] = LIVE_PRODUCTS.flatMap((p, i) =>
  ["A", "B"].map((suffix, j) => {
    const mfg = new Date(Date.UTC(2026, 8 + j, 4 + i)).toISOString().slice(0, 10);
    return {
      sku: p.code,
      slug: p.slug,
      batch: `${p.code}-26${String(9 + j).padStart(2, "0")}${suffix}`,
      mfgDate: mfg,
      expiry: addMonths(mfg, p.shape === "tub" ? 18 : 24),
      formulaVersion: "F1.0",
      packagingVersion: "P1.0",
      manufacturer: "FSSAI-licensed contract manufacturer, Karnataka (name to be confirmed)",
      fssaiLicence: "Licence number to be printed at launch",
      tests: TESTS.map((name, k) => ({ name, status: j === 1 && k === 4 ? ("pending" as const) : ("passed" as const) })),
      release: j === 1 ? ("quarantine" as const) : ("released" as const),
      demo: true as const,
    };
  }),
);

export function batchFor(sku: string, batch: string): Batch | undefined {
  return BATCHES.find((b) => b.sku.toLowerCase() === sku.toLowerCase() && b.batch.toLowerCase() === batch.toLowerCase());
}

export function latestBatch(slug: string): Batch | undefined {
  return BATCHES.filter((b) => b.slug === slug && b.release === "released").sort((a, b) => b.mfgDate.localeCompare(a.mfgDate))[0];
}

export const STORAGE: Record<string, string> = {
  carton: "Store in a cool, dry place below 25°C. Keep sachets sealed until use.",
  stick: "Store in a cool, dry place below 25°C. Keep sticks sealed until use.",
  melt: "Store below 25°C, away from humidity. Use straight after opening.",
  bottle: "Store below 25°C with the cap tightly closed. Keep the desiccant in the bottle.",
  tub: "Store below 25°C, away from sunlight. Close the lid after use.",
};

export const RECYCLING: Record<string, string> = {
  carton: "Carton: paper recycling. Sachets: multilayer, not kerbside recyclable. Collect and drop at a plastic collection point.",
  stick: "Sticks: multilayer, not kerbside recyclable. Collect and drop at a plastic collection point.",
  melt: "Sachets: multilayer, not kerbside recyclable.",
  bottle: "Bottle: HDPE (2), recyclable. Remove the cap and desiccant.",
  tub: "Jar: PET (1), recyclable. Lid: PP (5).",
};

export const PACK_COMPONENTS: Record<string, string[]> = {
  carton: ["Outer carton", "Individual sachets", "Leaflet"],
  stick: ["Outer carton", "Stick sachets"],
  melt: ["Outer carton", "Mouth-melt sachets"],
  bottle: ["Child-resistant bottle", "Desiccant", "Induction seal"],
  tub: ["Light-protective jar", "Induction seal"],
};

/** Demo barcodes for our own packs (GS1 India prefix 890). Real GTINs are assigned at launch. */
export const OWN_BARCODES: Record<string, string> = Object.fromEntries(LIVE_PRODUCTS.map((p, i) => [`89012${String(34000 + i * 7).padStart(5, "0")}${(i * 3) % 10}`, p.slug]));
export const BARCODE_FOR: Record<string, string> = Object.fromEntries(Object.entries(OWN_BARCODES).map(([code, slug]) => [slug, code]));
