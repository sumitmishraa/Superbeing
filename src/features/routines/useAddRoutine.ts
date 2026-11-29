"use client";

import { useCallback } from "react";
import type { Routine } from "@/data/routines";
import { useStore, type CartLine } from "@/lib/store";

/**
 * The routine's products not yet in the cart as a one-time standard pack. Only those lines count
 * towards the routine saving in pricing.routineSaving(), so a monthly line still counts as missing.
 */
export function missingFromCart(r: Routine, cart: CartLine[]): string[] {
  return r.slugs.filter((slug) => !cart.some((l) => l.slug === slug && l.option === "standard" && !l.subscribe));
}

/**
 * Adds whichever products of a routine aren't in the cart yet (one-time, standard pack, qty 1), so
 * tapping twice never doubles a bottle. The cart applies the 10% by itself once both are there.
 * Returns the slugs it added; when nothing was missing it just opens the cart.
 */
export function useAddRoutine() {
  const addToCart = useStore((s) => s.addToCart);
  const setCartOpen = useStore((s) => s.setCartOpen);
  return useCallback(
    (r: Routine, open = true) => {
      const missing = missingFromCart(r, useStore.getState().cart);
      for (const slug of missing) addToCart(slug, { qty: 1, option: "standard", subscribe: false, open });
      if (!missing.length && open) setCartOpen(true);
      return missing;
    },
    [addToCart, setCartOpen],
  );
}
