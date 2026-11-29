"use client";

/**
 * First-party analytics (Module 66, v6.1 CRO). Events batch in memory and flush to /api/events every
 * few seconds and on page hide. The server drops them if the visitor turned analytics off.
 *
 * Revenue per visitor (RPV) is the store's north star, so every event carries:
 *   vid  an anonymous visitor id (random, first-party, 1 year)
 *   lp   the landing page of the current session (where the visit started)
 *   src / cmp  the session's utm_source / utm_campaign
 * Sessions end after 30 minutes without activity. Nothing personal is stored.
 */

type Event = { name: string; path: string; props?: Record<string, unknown>; sessionId: string };
type Session = { id: string; last: number; lp: string; src?: string; cmp?: string };

const SESSION_MS = 30 * 60 * 1000;
const queue: Event[] = [];
let timer: number | null = null;

const rid = () => Math.random().toString(36).slice(2, 12) + Date.now().toString(36).slice(-4);

/** Anonymous visitor id, kept in localStorage and a 1-year first-party cookie. */
export function visitorId(): string {
  try {
    let id = localStorage.getItem("sb-vid") ?? document.cookie.match(/(?:^|; )sb_vid=([a-z0-9]+)/)?.[1] ?? null;
    if (!id) id = rid();
    localStorage.setItem("sb-vid", id);
    document.cookie = `sb_vid=${id}; path=/; max-age=31536000; samesite=lax`;
    return id;
  } catch {
    return "anon";
  }
}

function session(): Session {
  const now = Date.now();
  try {
    const raw = localStorage.getItem("sb-sess");
    let s = raw ? (JSON.parse(raw) as Session) : null;
    if (!s || now - s.last > SESSION_MS) {
      const q = new URLSearchParams(location.search);
      s = { id: rid(), last: now, lp: location.pathname.slice(0, 80), src: q.get("utm_source")?.slice(0, 40) || undefined, cmp: q.get("utm_campaign")?.slice(0, 60) || undefined };
    }
    s.last = now;
    localStorage.setItem("sb-sess", JSON.stringify(s));
    return s;
  } catch {
    return { id: "anon", last: now, lp: location.pathname };
  }
}

function flush() {
  if (!queue.length) return;
  const events = queue.splice(0, 20);
  const body = JSON.stringify({ events });
  if (navigator.sendBeacon) navigator.sendBeacon("/api/events", new Blob([body], { type: "application/json" }));
  else void fetch("/api/events", { method: "POST", body, headers: { "content-type": "application/json" }, keepalive: true });
  if (queue.length) flush();
}

export function track(name: string, props?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  try {
    if (localStorage.getItem("sb-consent") === "decline") return;
  } catch {
    /* storage blocked: still count, anonymously */
  }
  const s = session();
  queue.push({ name, path: location.pathname, props: { ...props, vid: visitorId(), lp: s.lp, src: s.src, cmp: s.cmp }, sessionId: s.id });
  if (timer == null) {
    timer = window.setTimeout(() => {
      timer = null;
      flush();
    }, 3000);
    addEventListener("pagehide", flush, { once: true });
  }
}

/** One page view per route, with where the visitor came from on the first page of a session. */
export function trackPageView() {
  if (typeof window === "undefined") return;
  let ref: string | undefined;
  try {
    ref = document.referrer ? new URL(document.referrer).hostname : undefined;
    if (ref === location.hostname) ref = undefined;
  } catch {
    ref = undefined;
  }
  track("page_view", ref ? { ref } : undefined);
}
