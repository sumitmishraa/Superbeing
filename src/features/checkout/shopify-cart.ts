"use client";

/**
 * Remembers the Shopify cart a shopper was sent to checkout with. When they come back to the site and
 * that cart no longer exists on Shopify, their checkout became an order, so the site's cart is emptied.
 */

import { useEffect } from "react";
import { api } from "@/lib/api";
import { track } from "@/lib/analytics";
import { useStore } from "@/lib/store";

const KEY = "sb-shopify-cart";
/** Matches CART_TRUST_MS in src/server/shopify.ts: after this a missing cart may just have expired. */
const TRUST_MS = 9 * 24 * 60 * 60 * 1000;

export function rememberShopifyCart(id: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ id, at: Date.now() }));
  } catch {
    /* storage blocked: the cart simply isn't cleared automatically */
  }
}

function saved(): { id: string; at: number } | null {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (typeof v === "object" && v !== null && typeof (v as { id?: unknown }).id === "string" && typeof (v as { at?: unknown }).at === "number") return v as { id: string; at: number };
  } catch {
    /* ignore */
  }
  return null;
}

function forget() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

/** Runs once per page load (the shopper returns from Shopify's checkout with a full page load). */
export function useShopifyOrderCheck() {
  useEffect(() => {
    const s = saved();
    if (!s) return;
    if (Date.now() - s.at > TRUST_MS) return forget();
    let live = true;
    api<{ open: boolean }>("/api/shopify/checkout?cart=" + encodeURIComponent(s.id))
      .then((r) => {
        if (!live || r.open) return;
        forget();
        useStore.setState({ cart: [], coupon: null, couponAuto: true });
        track("order_placed", { via: "shopify" });
      })
      .catch(() => {
        /* Shopify switched off or unreachable: leave the cart alone */
      });
    return () => {
      live = false;
    };
  }, []);
}
