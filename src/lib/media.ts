/** Picture paths and alt text: pack renders, turntable frames, ingredient pictures and lifestyle scenes. */

import type { Product } from "@/data/products";

/** Pack renders made by tools/pack-studio. Coming-soon products only ever get an unbranded pack. */
export type PackView = "front" | "duo" | "back" | "macro";
export const TURN_FRAMES = 36;

const BLANK: Record<Product["shape"], string> = { carton: "carton", stick: "stick", melt: "melt", bottle: "bottle", tub: "bottle" };
const SACHET_SHAPES: Product["shape"][] = ["carton", "stick", "melt"];

export function packSrc(p: Product, view: PackView = "front") {
  if (p.status !== "live") return `/packs/_blank/${BLANK[p.shape]}.webp`;
  if (view === "duo" && !SACHET_SHAPES.includes(p.shape)) view = "front";
  return `/packs/${p.slug}/${view}.webp`;
}
export const hasDuo = (p: Product) => p.status === "live" && SACHET_SHAPES.includes(p.shape);
export const turnSrc = (p: Product, i: number) =>
  `/packs/${p.slug}/turn/${String(((i % TURN_FRAMES) + TURN_FRAMES) % TURN_FRAMES).padStart(2, "0")}.webp`;

function packKind(p: Product) {
  if (p.capsule || /capsule/i.test(p.format)) return "capsule bottle";
  return p.shape === "bottle" ? "tablet bottle" : p.shape === "tub" ? "softgel jar" : p.shape === "stick" ? "stick sachet" : p.shape === "melt" ? "mouth-melt sachet" : "sachet";
}
export function packAlt(p: Product, view: PackView = "front") {
  if (p.status !== "live") return `${p.name}: pack design in review`;
  const kind = packKind(p);
  if (view === "duo") return p.shape === "carton" ? `${p.name} carton with a single sachet` : `Three ${p.name} ${kind}s`;
  if (view === "back") return `Back of the ${p.name} ${kind}, listing every dose`;
  if (view === "macro") return `Close-up of the ${p.name} label`;
  return `${p.name} ${kind}`;
}

/** Key ingredient → picture. Plants are public-domain botanical plates; the rest are studio renders. */
const INGREDIENT_IMAGE: [RegExp, string][] = [
  [/peppermint/i, "plant-peppermint"],
  [/saffron|affron/i, "plant-saffron"],
  [/theanine/i, "plant-tea"],
  [/svetol/i, "plant-coffee"],
  [/larch/i, "plant-larch"],
  [/betaine/i, "plant-beet"],
  [/boswellia/i, "plant-boswellia"],
  [/cranberry/i, "plant-cranberry"],
  [/shilajit/i, "resin-dark"],
  [/pink salt/i, "salt-pink"],
  [/fish oil|life'sdha|algal dha|pumpkin seed oil|vitamin d3/i, "softgel-amber"],
  [/astaxanthin|astareal/i, "softgel-red"],
  [/iron|ferrochel/i, "powder-rust"],
  [/methylcobalamin/i, "powder-red"],
  [/ashwagandha|ksm-66|sensoril|shatavari|safed musli|gymnema|bacopa|bacognize|astragin|lion's mane/i, "powder-beige"],
  [/glucomannan|phgg|sunfiber/i, "powder-cream"],
  [/b\. |biogaia|lactospore|rosell|cerebiome|b-3|1714/i, "powder-pink"],
];
export function ingredientImage(name: string) {
  const hit = INGREDIENT_IMAGE.find(([re]) => re.test(name));
  return `/ingredients/${hit ? hit[1] : "powder-white"}.webp`;
}

/** The dose printed on the label for a key ingredient, matched by its first distinctive word. */
export function doseFor(p: Product, ingredient: string) {
  const words = ingredient
    .replace(/[®™]/g, "")
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 2);
  for (const key of words)
    for (const g of p.formula)
      for (const it of g.items)
        if (it.name.toLowerCase().replace(/[®™]/g, "").includes(key) && it.dose !== "Not disclosed") return it.dose;
  return null;
}

/** Product shot on a white plinth (cards, gallery). Coming-soon packs use an unbranded plinth shot. */
export function plinthSrc(p: Product, back = false) {
  if (p.status !== "live") return `/packs/_blank/${BLANK[p.shape]}-plinth.webp`;
  return `/packs/${p.slug}/${back ? "plinth-back" : "plinth"}.webp`;
}

/** "₹799 to ₹1,499" when a trial pack exists, else the single price. */
export function priceRange(p: Product, fmt: (n: number) => string) {
  return p.trialPack ? `${fmt(p.trialPack.price)} – ${fmt(p.price)}` : fmt(p.price);
}

/** Lifestyle scenes. `ai` ones are AI-generated scenes built from our pack renders; the rest are studio renders. */
export const SCENES = {
  heroGut: { src: "/media/gen/hero-gut.webp", alt: "Bloat + Gut Reset carton and sachet on a sunlit kitchen counter", ai: true },
  heroSleep: { src: "/media/gen/hero-sleep.webp", alt: "Night Recovery Magnesium carton and sachet on a white podium", ai: false },
  heroHydration: { src: "/media/gen/hero-hydration.webp", alt: "Hydra Move and Hydra Zero stick sachets on white podiums", ai: false },
  feature: { src: "/media/gen/feature-new.webp", alt: "Collagen Glow Matrix carton and sachet on a podium", ai: false },
  popup: { src: "/media/v5/need-gut.webp", alt: "A woman stirring a glass of water in a sunlit kitchen", ai: true },
  collection: { src: "/media/gen/collection-hero.webp", alt: "Five Superbeing products on podiums", ai: false },
  labelBanner: { src: "/media/gen/label-banner.webp", alt: "Four Superbeing products on podiums", ai: false },
} as const;
/** One photograph per need (v6 range), made in Higgsfield with no product in frame. */
export const NEED_TILE: Partial<Record<Product["need"], { src: string; alt: string }>> = {
  skin: { src: "/media/v6/need-skin.webp", alt: "A man splashing water on his face at a bathroom sink in morning light" },
  muscle: { src: "/media/v6/need-muscle.webp", alt: "A man resting between sets in a quiet gym" },
  stress: { src: "/media/v6/need-stress.webp", alt: "A woman pausing with a cup of tea by a window after work" },
  foundational: { src: "/media/v6/need-foundational.webp", alt: "A home-cooked vegetarian thali with dal, greens and rice" },
  hair: { src: "/media/v6/need-hair.webp", alt: "A woman running her fingers through her hair" },
  womens: { src: "/media/v6/need-womens.webp", alt: "A woman stretching on a yoga mat in her living room" },
};

/**
 * v7 trust photography (Higgsfield, from our own pack renders as references): a real person holding each
 * capsule bottle. Models, not customers or experts, so no image is captioned as a testimonial or endorsement.
 */
const HELD: Partial<Record<string, string>> = {
  "super-men-cleartone": "A man holding a bottle of Super Men ClearTone by a bathroom window",
  massbuild: "A man on a gym bench holding a bottle of MassBuild",
  "stresscalm-nutrition": "A woman at her desk in the evening holding a bottle of StressCalm Nutrition",
  "indian-vegetarian-complete": "A woman in her kitchen holding a bottle of Indian Vegetarian Complete",
  "hair-root": "A woman with long hair holding a bottle of Hair Root 2.0 by a window",
  "women-monthly-nutrition": "A woman in her living room holding a bottle of Women Monthly Nutrition",
};
export function heldPhoto(p: Product) {
  const alt = HELD[p.slug];
  return p.status === "live" && alt ? { src: `/media/v7/held/${p.slug}.webp`, alt } : null;
}

/** v7 comparison, quality and scene photographs (Higgsfield). */
export const TRUST_MEDIA = {
  oneHer: { src: "/media/v7/capsule/one-her.webp", alt: "A single Superbeing capsule held between two fingers, beads visible through the clear shell" },
  oneHim: { src: "/media/v7/capsule/one-him.webp", alt: "A man holding one clear capsule filled with powder and coloured beads" },
  two: { src: "/media/v7/capsule/two.webp", alt: "An open palm holding two clear capsules, the day's full dose" },
  pillsPalm: { src: "/media/v7/pills/palm.webp", alt: "A palm full of mixed tablets, softgels and capsules from separate bottles" },
  pillsHands: { src: "/media/v7/pills/hands.webp", alt: "Two cupped hands overflowing with assorted supplement pills" },
  inspect: { src: "/media/v7/quality/inspect.webp", alt: "A gloved hand holding up one capsule from a tray during inspection" },
  seal: { src: "/media/v7/quality/seal.webp", alt: "A gloved hand pressing a foil seal onto a MassBuild bottle before capping" },
  weigh: { src: "/media/v7/quality/weigh.webp", alt: "A capsule on a precision balance beside a batch record" },
  couple: { src: "/media/v7/scene/couple.webp", alt: "A couple at the breakfast table, one handing the other a bottle of StressCalm Nutrition" },
  gym: { src: "/media/v7/scene/gym.webp", alt: "One man handing a friend a bottle of MassBuild after a workout" },
} as const;

/** Flat silhouettes for the benefit ring, used as CSS masks so their colour follows the theme. */
export const RING_FIGURE: Record<Product["line"], string> = {
  men: "/media/v7/ring/him.png",
  women: "/media/v7/ring/her.png",
  everyone: "/media/v7/ring/her.png",
};

/** Public-domain plates used for ingredient pictures (credited in the footer). */
export const PLATE_CREDITS = [
  { label: "Köhler's Medizinal-Pflanzen (1887–1890)", href: "https://commons.wikimedia.org/wiki/Category:K%C3%B6hler%27s_Medizinal-Pflanzen" },
  { label: "Wild Flowers of New York, plate 158-A (1918)", href: "https://commons.wikimedia.org/wiki/File:Vaccinium_macrocarpon_WFNY-158A.jpg" },
];

/** Estimated delivery date (today + 4 days), for display only. */
export function etaLabel() {
  return new Date(Date.now() + 4 * 864e5).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "long" });
}
