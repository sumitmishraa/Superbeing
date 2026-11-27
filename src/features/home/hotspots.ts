/**
 * Points on the 360° hero model, each tied to one live, recommendable product.
 *
 * The model turns on a turntable, so each point is placed in cylindrical terms:
 *   theta: angle around the body in degrees (0 = facing camera in frame 0, +90 = the model's left)
 *   y:     height, % from the top of the stage
 *   r:     distance from the body's centre line, % of the stage width (how far it swings when turning)
 * The hero projects every point for the current frame: x = cx + r·sin(theta + turn), and hides it
 * while cos(theta + turn) says it faces away.
 */

import { PRODUCT_BY_SLUG, type Product } from "@/data/products";
import { isRecommendable } from "@/lib/compliance";

export type Model = "her" | "him";

export interface Spot {
  id: string;
  /** Short body-area label shown on the dot and in the legend. */
  area: string;
  /** The everyday problem, in the visitor's words (questions, not claims). */
  problem: string;
  slug: string;
  /** Goal in src/data/truth/goals.ts: supplies "food first" tips and the goal page link. */
  goal: string;
  theta: number;
  y: number;
  r: number;
}

export interface ModelRig {
  frames: number;
  /** Folder under /public with 00.webp … NN.webp. */
  dir: string;
  /** Body centre line, % of stage width. */
  cx: number;
  /** -1 when the model's front swings to image-left as frames advance (both clips do), +1 otherwise. */
  sign: 1 | -1;
  /** Studio backdrop colour sampled from frame 0, so the stage card matches the photo. */
  bg: string;
  alt: string;
  spots: Spot[];
}

export const RIGS: Record<Model, ModelRig> = {
  her: {
    frames: 48,
    dir: "/media/hero/her",
    cx: 53,
    sign: -1,
    bg: "#c8dee5",
    alt: "A woman in a white tank top and navy leggings, turning slowly on the spot",
    spots: [
      { id: "hair", area: "Hair", problem: "More hair in the brush?", slug: "hair-root", goal: "hair", theta: 180, y: 7, r: 3 },
      { id: "mind", area: "Mind", problem: "Wired all day, tired at night?", slug: "stresscalm-nutrition", goal: "calm", theta: 70, y: 11, r: 3.5 },
      { id: "skin", area: "Skin", problem: "Skin feeling dry or dull?", slug: "collagen-glow-matrix", goal: "skin", theta: -28, y: 15.5, r: 3 },
      { id: "basics", area: "Daily basics", problem: "Gaps on a vegetarian plate?", slug: "indian-vegetarian-complete", goal: "daily-basics", theta: 0, y: 27, r: 5 },
      { id: "gut", area: "Gut", problem: "Bloated after meals?", slug: "bloat-gut-reset", goal: "gut-comfort", theta: -5, y: 41, r: 4 },
      { id: "cycle", area: "Monthly", problem: "Low on iron through your cycle?", slug: "women-monthly-nutrition", goal: "monthly", theta: 22, y: 48.5, r: 4 },
      { id: "hydration", area: "Hydration", problem: "Drained by the heat?", slug: "hydra-move", goal: "hydrate", theta: -90, y: 58, r: 15 },
    ],
  },
  him: {
    frames: 48,
    dir: "/media/hero/him",
    cx: 50,
    sign: -1,
    bg: "#c4ccd3",
    alt: "A man with a grey beard in a navy sleeveless top and shorts, turning slowly on the spot",
    spots: [
      { id: "focus", area: "Focus", problem: "Foggy after forty?", slug: "brain-age-40-plus", goal: "focus", theta: 50, y: 9.5, r: 3 },
      { id: "sleep", area: "Sleep", problem: "Hard to switch off at night?", slug: "night-recovery-magnesium", goal: "wind-down", theta: 180, y: 18, r: 3 },
      { id: "heart", area: "Heart & brain", problem: "Not much fish in your diet?", slug: "omega-precision", goal: "daily-basics", theta: 25, y: 25, r: 6 },
      { id: "muscle", area: "Muscle", problem: "Training hard, recovering slowly?", slug: "massbuild", goal: "strength", theta: 85, y: 28, r: 17 },
      { id: "gut", area: "Gut", problem: "Heavy after meals?", slug: "bloat-gut-reset", goal: "gut-comfort", theta: -5, y: 41, r: 4 },
      { id: "fullness", area: "Fullness", problem: "Snacking between meals?", slug: "satiety-craving-control", goal: "feel-fuller", theta: -40, y: 45, r: 7 },
      { id: "hydration", area: "Hydration", problem: "Heavy sweat, no sugar?", slug: "hydra-zero", goal: "hydrate", theta: -90, y: 52, r: 18 },
    ],
  },
};

/** Spots whose product exists, is live and passes the compliance gate. */
export function liveSpots(model: Model): (Spot & { product: Product })[] {
  return RIGS[model].spots.flatMap((s) => {
    const product = PRODUCT_BY_SLUG[s.slug];
    return isRecommendable(product) && product.status === "live" ? [{ ...s, product }] : [];
  });
}

export const frameSrc = (rig: ModelRig, i: number) => `${rig.dir}/${String(((i % rig.frames) + rig.frames) % rig.frames).padStart(2, "0")}.webp`;

/** Screen position (in % of the stage) and facing (-1 back … 1 front) of a spot at a turn angle. */
export function project(rig: ModelRig, s: Spot, turnDeg: number) {
  const a = ((s.theta + rig.sign * turnDeg) * Math.PI) / 180;
  return { x: rig.cx + s.r * Math.sin(a), y: s.y, facing: Math.cos(a) };
}

/** The turn angle (degrees, 0–360) that brings a spot round to face the camera. */
export const faceAngle = (rig: ModelRig, s: Spot) => (((-s.theta * rig.sign) % 360) + 360) % 360;
