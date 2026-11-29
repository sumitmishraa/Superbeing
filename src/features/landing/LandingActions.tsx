"use client";

import { useEffect, useState } from "react";
import { ROUTINE_BY_ID } from "@/data/routines";
import type { LandingCta } from "@/data/landing";
import { track } from "@/lib/analytics";
import { useStore } from "@/lib/store";
import { useAddRoutine } from "@/features/routines/useAddRoutine";

/**
 * Buy buttons for a landing page. `cta="routine"` adds both products of the routine (whichever are
 * not in the cart yet); `cta="product"` adds the one product. Every tap is tracked as lp_cta with the
 * landing slug, the offer and where on the page it was tapped, so Admin can compare revenue per visitor.
 */
export function LpButton({
  lp,
  product,
  routineId,
  cta,
  placement,
  className = "",
  children,
}: {
  lp: string;
  product: string;
  routineId?: string;
  cta: LandingCta;
  placement: "hook" | "rail" | "sticky" | "offer";
  className?: string;
  children: React.ReactNode;
}) {
  const addToCart = useStore((s) => s.addToCart);
  const addRoutine = useAddRoutine();
  return (
    <button
      type="button"
      className={`btn ${className}`}
      onClick={() => {
        const routine = routineId && Object.hasOwn(ROUTINE_BY_ID, routineId) ? ROUTINE_BY_ID[routineId] : undefined;
        if (cta === "routine" && routine) addRoutine(routine);
        else addToCart(product, { qty: 1, option: "standard", subscribe: false, open: true });
        track("lp_cta", { slug: lp, cta, placement, product, routine: cta === "routine" ? routineId : undefined });
      }}
    >
      {children}
    </button>
  );
}

/**
 * Phone-only bar pinned above the tab bar once the hook's buy buttons have scrolled away, hidden
 * again while the offer block at the end is on screen. Publishes --sticky-bar so floating buttons
 * move up out of its way, like the product page's sticky bar.
 */
export function LpStickyBar({ title, price, children }: { title: string; price: string; children: React.ReactNode }) {
  const [hookGone, setHookGone] = useState(false);
  const [offerOn, setOfferOn] = useState(false);
  const visible = hookGone && !offerOn;

  useEffect(() => {
    const hook = document.querySelector("[data-lp-hook-cta]");
    const offer = document.querySelector("[data-lp-offer]");
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === hook) setHookGone(!e.isIntersecting && e.boundingClientRect.top < 0);
        if (e.target === offer) setOfferOn(e.isIntersecting);
      }
    });
    if (hook) io.observe(hook);
    if (offer) io.observe(offer);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const phone = window.matchMedia("(max-width: 1023px)").matches;
    root.style.setProperty("--sticky-bar", visible && phone ? "4.5rem" : "0px");
    return () => {
      root.style.removeProperty("--sticky-bar");
    };
  }, [visible]);

  return (
    <div
      className={`fixed inset-x-0 bottom-[var(--bottom-bar)] z-30 border-t border-line bg-snow shadow-[0_-10px_30px_-20px_rgba(0,0,0,.3)] transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] lg:hidden ${
        visible ? "translate-y-0" : "pointer-events-none translate-y-[calc(100%+var(--bottom-bar)+8px)]"
      }`}
      aria-hidden={!visible}
      inert={!visible}
    >
      <div className="wrap flex items-center gap-3 py-2.5">
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[0.875rem] font-medium text-charcoal">{title}</span>
          <span className="tnum block text-[0.8125rem] text-graphite">{price}</span>
        </span>
        {children}
      </div>
    </div>
  );
}
