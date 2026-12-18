/**
 * Experience modes: the data and the pre-paint script, with no React import, so the root layout (a server
 * component) can import MODE_SCRIPT. The hook and setters live in src/lib/mode.ts (client only).
 *
 * Head's spec, Part 2: "What's your mode?". A mode is one choice that changes how the whole site behaves,
 * using controls that already exist: the 3D quality tier (src/lib/quality.ts), the motion system
 * (src/lib/gsap.ts, Providers), CSS hooks keyed on <html data-mode>, and two small behaviours (Value sorts
 * the shop by price; Truth shows every "example data" marker).
 *
 * Built: Express, Value, Truth, Calm, Energy, Explore, Accessible, Minimal.
 * Roadmap, not shown as empty options: Creator, Family, Local (they need creator storefronts, family
 * profiles with parental consent, and regional-language content first).
 */

import type { Tier } from "@/lib/quality";

export type ModeId = "express" | "value" | "truth" | "calm" | "energy" | "explore" | "accessible" | "minimal";

export interface Mode {
  id: ModeId;
  label: string;
  /** What changes, in one plain line. */
  does: string;
  /** 3D tier forced by the mode; undefined leaves the automatic choice. */
  tier?: Tier;
  /** Turns scroll and entrance animation off. */
  still: boolean;
}

export const MODES: Mode[] = [
  { id: "express", label: "Express", does: "No 3D, no animation, story sections folded away. Fewest steps to buy.", tier: "static", still: true },
  { id: "value", label: "Value", does: "Shop sorted by price, cost per day shown first.", still: false },
  { id: "truth", label: "Truth", does: "Every 'example data' marker shown, so you can see what is not yet real.", still: false },
  { id: "calm", label: "Calm", does: "Motion off, softer page, still images instead of 3D.", tier: "motion", still: true },
  { id: "energy", label: "Energy", does: "Full motion and live 3D where your device can take it.", tier: "full", still: false },
  { id: "explore", label: "Explore", does: "Live 3D on, and the universe link stays in the header.", tier: "full", still: false },
  { id: "accessible", label: "Accessible", does: "Larger text, underlined links, strong focus rings, no motion, 2D only.", tier: "static", still: true },
  { id: "minimal", label: "Minimal", does: "Decorative images and textures hidden. Words, prices and buttons only.", tier: "static", still: true },
];

export const MODE_BY_ID = Object.fromEntries(MODES.map((m) => [m.id, m])) as Record<ModeId, Mode>;
export const MODE_ROADMAP = ["Creator", "Family", "Local"] as const;

/** localStorage key for the chosen mode. */
export const MODE_KEY = "sb-mode";
export const MODE_IDS: readonly ModeId[] = MODES.map((m) => m.id);

/**
 * Runs in <head> before first paint: applies ?mode=… (and remembers it) or the saved mode, so the page
 * never flashes the standard layout first.
 */
export const MODE_SCRIPT = `(function(){var ok=${JSON.stringify(MODE_IDS)},k=${JSON.stringify(MODE_KEY)},m=null;try{var q=new URLSearchParams(location.search).get("mode");if(ok.indexOf(q)>-1){m=q;localStorage.setItem(k,q)}else{m=localStorage.getItem(k)}}catch(e){}if(ok.indexOf(m)>-1)document.documentElement.setAttribute("data-mode",m)})();`;
