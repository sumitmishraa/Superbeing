"use client";

/**
 * Adaptive 3D quality (Module 51). Chooses one of four tiers from the device, the connection,
 * battery-saver hints and the visitor's own accessibility choices, then lets them override it.
 *
 *   full    – live 3D with lighting, shadows and post effects, DPR up to 2
 *   lite    – live 3D, simple materials, DPR 1, no shadows
 *   motion  – pre-rendered image sequence / CSS animation, no WebGL
 *   static  – still images and the 2D SVG body map (also the screen-reader path)
 *
 * The runtime PerformanceMonitor in src/three/Stage.tsx steps full → lite → motion on slow frames.
 */

import { useSyncExternalStore } from "react";

export type Tier = "full" | "lite" | "motion" | "static";
const KEY = "sb-quality-v2"; // v2: older saved "2D" choices are reset with the new 3D explorer
const listeners = new Set<() => void>();
let override: Tier | null = null;
let degraded: Tier | null = null;
let detected: Tier | null = null;

function webgl2(): boolean {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch {
    return false;
  }
}

export function detectTier(): Tier {
  if (typeof window === "undefined") return "static";
  const q = new URLSearchParams(location.search).get("quality") as Tier | null;
  if (q && ["full", "lite", "motion", "static"].includes(q)) return q;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return "static";
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (conn?.saveData || /(^|-)2g$/.test(conn?.effectiveType ?? "")) return "motion";
  if (!webgl2()) return "motion";
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  const cores = navigator.hardwareConcurrency ?? 8;
  const coarse = matchMedia("(pointer: coarse)").matches;
  if (mem <= 2 || cores <= 2) return "motion";
  if (coarse || mem <= 4 || cores <= 4 || conn?.effectiveType === "3g") return "lite";
  return "full";
}

function read(): Tier {
  if (override) return override;
  try {
    const saved = localStorage.getItem(KEY) as Tier | null;
    if (saved) return saved;
  } catch {
    /* storage blocked */
  }
  const order: Tier[] = ["full", "lite", "motion", "static"];
  // Detect once per page load: probing WebGL creates a context, so never do it per render.
  const auto = (detected ??= detectTier());
  return degraded && order.indexOf(degraded) > order.indexOf(auto) ? degraded : auto;
}

/** Visitor's explicit choice (Accessibility: "2D mode", "reduce motion"). null returns to automatic. */
export function setTier(t: Tier | null) {
  override = t;
  try {
    if (t) localStorage.setItem(KEY, t);
    else localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}

/** Called by the runtime monitor when frames drop: steps one tier down for this visit. */
export function degrade() {
  const order: Tier[] = ["full", "lite", "motion", "static"];
  const now = read();
  degraded = order[Math.min(order.length - 1, order.indexOf(now) + 1)];
  if (!override) listeners.forEach((l) => l());
}

export function useTier(): Tier {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    read,
    () => "static",
  );
}

export const is3D = (t: Tier) => t === "full" || t === "lite";
