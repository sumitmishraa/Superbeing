"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { trackPageView } from "@/lib/analytics";

/**
 * Measurement for CRO, mounted once in the root layout:
 * - a page view on every route (first-party, anonymous; feeds revenue per visitor in Admin)
 * - a consent bar with equal Accept / Decline (DPDP), never on cart or checkout
 * - Microsoft Clarity heatmaps and recordings, only after Accept, only when NEXT_PUBLIC_CLARITY_ID
 *   is set, and only after the first interaction so it never slows the first paint.
 * Declining also stops first-party analytics events (see lib/analytics.ts).
 */

const KEY = "sb-consent";
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID ?? "";

function loadClarity() {
  if (!CLARITY_ID || document.getElementById("clarity-tag")) return;
  const start = () => {
    if (document.getElementById("clarity-tag")) return;
    const w = window as unknown as { clarity?: ((...a: unknown[]) => void) & { q?: unknown[] } };
    w.clarity =
      w.clarity ||
      Object.assign((...a: unknown[]) => {
        (w.clarity!.q = w.clarity!.q || []).push(a);
      }, {});
    const s = document.createElement("script");
    s.id = "clarity-tag";
    s.async = true;
    s.src = `https://www.clarity.ms/tag/${encodeURIComponent(CLARITY_ID)}`;
    document.head.appendChild(s);
  };
  const once = () => {
    removeEventListener("pointerdown", once);
    removeEventListener("scroll", once);
    removeEventListener("keydown", once);
    start();
  };
  addEventListener("pointerdown", once, { passive: true });
  addEventListener("scroll", once, { passive: true });
  addEventListener("keydown", once);
}

export function Measure() {
  const path = usePathname();
  const [choice, setChoice] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    let c: string | null = null;
    try {
      c = localStorage.getItem(KEY);
    } catch {
      /* storage blocked: treat as undecided */
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read device storage after mount so SSR and hydration match
    setChoice(c);
    if (c === "accept") loadClarity();
  }, []);

  useEffect(() => {
    trackPageView();
  }, [path]);

  const decide = (c: "accept" | "decline") => {
    try {
      localStorage.setItem(KEY, c);
    } catch {
      /* ignore */
    }
    setChoice(c);
    if (c === "accept") loadClarity();
  };

  const hidden = choice !== null || path.startsWith("/checkout") || path.startsWith("/cart") || path.startsWith("/admin");
  if (hidden) return null;
  return (
    <div role="region" aria-label="Privacy choices" className="fixed inset-x-3 bottom-[calc(var(--bottom-bar)+var(--sticky-bar,0px)+0.75rem)] z-[45] mx-auto max-w-[44rem] rounded-2xl bg-surface p-4 shadow-[var(--shadow-lift)] ring-1 ring-line sm:flex sm:items-center sm:gap-4">
      <p className="text-[0.875rem] leading-snug text-body">
        We measure visits anonymously to make the store easier to use, and with your OK we record anonymised sessions to fix what&apos;s broken.{" "}
        <Link href="/privacy" className="link-u">
          Privacy
        </Link>
      </p>
      <div className="mt-3 flex shrink-0 gap-2 sm:mt-0">
        <button type="button" className="btn btn-sm btn-outline" onClick={() => decide("decline")}>
          Decline
        </button>
        <button type="button" className="btn btn-sm btn-dark" onClick={() => decide("accept")}>
          Accept
        </button>
      </div>
    </div>
  );
}
