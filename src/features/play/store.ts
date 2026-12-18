"use client";

/**
 * Super Play storage: badges (sb-play-badges), the 7-day ticks (sb-play-week) and an optional start date
 * (sb-play-week-start, ISO date; old data without it still works). Everything stays in this browser.
 * Also the #hash that says which game is open, so a game is linkable and the back button works.
 */

import { useSyncExternalStore } from "react";
import { type BadgeId } from "@/data/play";
import { track } from "@/lib/analytics";

export const BADGE_KEY = "sb-play-badges";
export const WEEK_KEY = "sb-play-week";
export const WEEK_START_KEY = "sb-play-week-start";

const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};
const notify = () => listeners.forEach((l) => l());

const rawOf = (k: string, fallback: string) => {
  try {
    return localStorage.getItem(k) ?? fallback;
  } catch {
    return fallback;
  }
};

export const readList = (k: string): string[] => {
  try {
    const v = JSON.parse(rawOf(k, "[]"));
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
};

const writeRaw = (k: string, v: string | null) => {
  try {
    if (v == null) localStorage.removeItem(k);
    else localStorage.setItem(k, v);
  } catch {
    /* private mode */
  }
  notify();
};

export const writeList = (k: string, v: string[]) => writeRaw(k, JSON.stringify(v));

/** A string list kept in localStorage; empty on the server and until mounted. */
export function useList(k: string): string[] {
  const raw = useSyncExternalStore(subscribe, () => rawOf(k, "[]"), () => "[]");
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function useStartDate(): string | null {
  const raw = useSyncExternalStore(subscribe, () => rawOf(WEEK_START_KEY, ""), () => "");
  return /^\d{4}-\d{2}-\d{2}/.test(raw) ? raw : null;
}

export const setStartDate = (iso: string | null) => writeRaw(WEEK_START_KEY, iso);

export const earn = (id: BadgeId) => {
  const have = readList(BADGE_KEY);
  if (!have.includes(id)) {
    writeList(BADGE_KEY, [...have, id]);
    track("play_badge", { badge: id });
  }
};

/* ───────────── Which game is open (the #hash) ───────────── */

const hashSub = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  window.addEventListener("popstate", cb);
  listeners.add(cb);
  return () => {
    window.removeEventListener("hashchange", cb);
    window.removeEventListener("popstate", cb);
    listeners.delete(cb);
  };
};

export function useGameHash(): string {
  return useSyncExternalStore(hashSub, () => window.location.hash.replace(/^#/, ""), () => "");
}

/** Open a game (or go back to the hub with null). Adds a history entry so the back button returns. */
export function goGame(id: string | null) {
  const url = id ? `#${id}` : `${window.location.pathname}${window.location.search}`;
  window.history.pushState(null, "", url);
  notify();
  window.scrollTo({ top: 0 });
}

/** Local calendar date as YYYY-MM-DD. */
export const todayISO = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

/** Whole days from an ISO date to today (0 on the same day). */
export const daysSince = (iso: string) => {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  const start = new Date(y, m - 1, d).getTime();
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  return Math.round((today - start) / 86400000);
};
