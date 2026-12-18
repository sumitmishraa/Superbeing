/**
 * Interface copy for Look closer. Linted by src/engines/v9.test.ts. Packaging and use only: no
 * product claims here (those are read from p.claims), nothing about coatings or excipients.
 */

import { FREE_SHIPPING_AT, formatINR } from "@/data/products";
import { COD_FEE, DELIVERY_FEE, MONTHLY_OFF } from "@/lib/pricing";

export const LOOK_HERO = {
  title: "Look closer",
  lead: "Turn the pack, read the back, see what is inside. Everything on one page.",
  crumb: "Look closer",
  productLabel: "Pick a pack",
  angleLabel: "Angle",
} as const;

export const LOOK_ANGLES = {
  front: { label: "Front", caption: "The front of the pack." },
  back: { label: "Back", caption: "The back lists every dose." },
  inside: { label: "Inside", caption: "What each part carries, from the formula." },
  exploded: { label: "Taken apart", caption: "Every part of the pack, laid out." },
  usage: { label: "In use", caption: "How it fits into a day." },
} as const;

export const LOOK_HINTS = {
  live3d: "Drag to turn. Pinch or scroll to zoom.",
  try3d: "Turn it in 3D",
  back2d: "Back to photos",
  still: "Live 3D is off on this device or in this mode. You are seeing photos instead.",
  noPhoto: "No photo for this angle yet. The pack still turns on the front view.",
  explodedLabel: (name: string, parts: string[]) => `${name} taken apart: ${parts.join(", ")}.`,
} as const;

/** What each in-use photo shows. Plain scene descriptions, no outcome implied. */
export const LOOK_USAGE_ALT: Record<string, string> = {
  "hair-root": "A woman with a cup of chai at the kitchen counter",
  massbuild: "A man packing a gym bag",
  "stresscalm-nutrition": "A woman at a desk under an evening lamp",
  "indian-vegetarian-complete": "A mother packing tiffins",
  "super-men-cleartone": "A man at an office desk",
  "women-monthly-nutrition": "A woman on a sofa with a planner",
};

export const LOOK_BUY = {
  title: "Take it home",
  buyOnce: "Buy once",
  perPack: "a pack",
  perDay: "Per day",
  delivery: `Delivery is free from ${formatINR(FREE_SHIPPING_AT)}, ${formatINR(DELIVERY_FEE)} below it. Cash on delivery adds ${formatINR(COD_FEE)}. You see the total before you pay.`,
  monthly: `Monthly delivery, with ${Math.round(MONTHLY_OFF * 100)}% off, is on the product page.`,
  page: (name: string) => `Open the ${name} page`,
  safety: "Safety notes, allergens and the full label are on the product page.",
} as const;

export const LOOK_DETAILS = {
  summary: "Pack details",
  take: "How to take it",
  serving: "Serving",
  inPack: "In the pack",
  storage: "Storage",
  recycling: "Recycling",
} as const;

export const LOOK_NEXT = {
  title: "Happy with what you see?",
  text: "The product page has the doses, safety notes, allergens and monthly delivery in one place.",
  cta: (name: string) => `See ${name}`,
} as const;

export const LOOK_INSIDE = {
  artLabel: (name: string, beads: number) => `Cutaway of the ${name} capsule: a powder and ${beads} bead groups.`,
  dosesNote: "Doses are per day, as on the label.",
} as const;
