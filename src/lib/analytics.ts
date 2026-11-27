"use client";

/**
 * First-party analytics (Module 66). Events batch in memory and flush to /api/events every few
 * seconds and on page hide. The server drops them if the visitor turned analytics off.
 */

type Event = { name: string; path: string; props?: Record<string, unknown>; sessionId: string };

const queue: Event[] = [];
let timer: number | null = null;

function sessionId() {
  try {
    let id = sessionStorage.getItem("sb-sid");
    if (!id) {
      id = Math.random().toString(36).slice(2, 12);
      sessionStorage.setItem("sb-sid", id);
    }
    return id;
  } catch {
    return "anon";
  }
}

function flush() {
  if (!queue.length) return;
  const events = queue.splice(0, 20);
  const body = JSON.stringify({ events });
  if (navigator.sendBeacon) navigator.sendBeacon("/api/events", new Blob([body], { type: "application/json" }));
  else void fetch("/api/events", { method: "POST", body, headers: { "content-type": "application/json" }, keepalive: true });
}

export function track(name: string, props?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  queue.push({ name, path: location.pathname, props, sessionId: sessionId() });
  if (timer == null) {
    timer = window.setTimeout(() => {
      timer = null;
      flush();
    }, 3000);
    addEventListener("pagehide", flush, { once: true });
  }
}
