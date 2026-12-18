"use client";

import Image from "next/image";
import { useEffect } from "react";
import { formatINR, type Product } from "@/data/products";
import { plinthSrc } from "@/lib/media";
import { perDayLabel } from "@/lib/pricing";
import type { PackOption } from "@/lib/store";
import { AddToCart, BuyNow } from "@/components/ui";
import { PDP } from "@/data/copy/pdp";

/**
 * Bar pinned to the bottom of the screen (above the phone tab bar) once the main buy button has
 * scrolled away. Shows the name, price per day, the current choice and Add to cart. Slides out of view
 * and becomes inert while hidden. While it shows, it publishes its height as --sticky-bar so floating
 * buttons (SuperGuide) sit above it instead of on it.
 */
export function StickyBuyBar({ p, option, subscribe, qty = 1, price, days, visible }: { p: Product; option: PackOption; subscribe: boolean; qty?: number; price: number; days: number; visible: boolean }) {
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--sticky-bar", visible ? "5rem" : "0px");
    return () => {
      root.style.removeProperty("--sticky-bar");
    };
  }, [visible]);
  const choice = subscribe ? PDP.sticky.monthly : PDP.sticky.once(qty);
  return (
    <div
      className={`care c-raised c-float fixed inset-x-2 bottom-[calc(3.5rem+0.5rem+env(safe-area-inset-bottom))] z-30 transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] lg:inset-x-auto lg:right-6 lg:bottom-6 lg:w-[34rem] ${
        visible ? "translate-y-0" : "translate-y-[calc(100%+80px)]"
      }`}
      aria-hidden={!visible}
      inert={!visible}
    >
      <div className="flex items-center gap-3 p-2.5 pl-3">
        <span className="c-media relative hidden size-12 shrink-0 sm:block">
          <Image src={plinthSrc(p)} alt="" fill sizes="48px" className="object-cover" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[0.9375rem] font-semibold text-[var(--c-ink)]">{p.name}</span>
          <span className="c-num block truncate text-[0.875rem] text-[var(--c-soft)]">
            {formatINR(price)} · <span data-perday>{perDayLabel(price / days)}</span> · {choice}
          </span>
        </span>
        <AddToCart exact product={p} qty={qty} option={option} subscribe={subscribe} withPrice={price} compact className="flex-none !px-5" />
        <BuyNow exact product={p} qty={qty} option={option} subscribe={subscribe} className="hidden flex-none !px-4 sm:inline-flex" />
      </div>
    </div>
  );
}
