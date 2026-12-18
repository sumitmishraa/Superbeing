"use client";

/**
 * Experience modes, client side: the current mode as a hook, and the setter the mode picker calls.
 * The mode list and the pre-paint script are in src/lib/modes.ts (no React), which the root layout imports.
 */

import { useSyncExternalStore } from "react";
import { setTier } from "@/lib/quality";
import { MODE_BY_ID, MODE_IDS, MODE_KEY, type ModeId } from "@/lib/modes";

export { MODES, MODE_BY_ID, MODE_ROADMAP, MODE_SCRIPT, type Mode, type ModeId } from "@/lib/modes";

const KEY = MODE_KEY;
const ids: readonly ModeId[] = MODE_IDS;
const listeners = new Set<() => void>();

const isMode = (v: unknown): v is ModeId => typeof v === "string" && (ids as string[]).includes(v);

function read(): ModeId | null {
  if (typeof document === "undefined") return null;
  const v = document.documentElement.dataset.mode;
  return isMode(v) ? v : null;
}

/** Choose a mode (null = back to the standard site). Applies at once and is remembered on this device. */
export function setMode(id: ModeId | null) {
  const el = document.documentElement;
  const previous = read();
  if (id) el.dataset.mode = id;
  else delete el.dataset.mode;
  try {
    if (id) localStorage.setItem(KEY, id);
    else localStorage.removeItem(KEY);
  } catch {
    /* storage blocked: the choice lasts for this page only */
  }
  const tier = id ? MODE_BY_ID[id].tier : undefined;
  if (tier) setTier(tier);
  else if (previous && MODE_BY_ID[previous].tier) setTier(null);
  listeners.forEach((l) => l());
}

export function useMode(): ModeId | null {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => null,
  );
}

/** True when the current mode asks for no animation. Read by reduceMotion(). */
export function motionOff(): boolean {
  const m = read();
  return !!m && MODE_BY_ID[m].still;
}

