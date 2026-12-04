"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useHydrated, useStore } from "@/lib/store";
import { api, attribution } from "@/lib/api";
import { track } from "@/lib/analytics";
import { rememberShopifyCart } from "./shopify-cart";

/**
 * /checkout when Shopify is switched on: sends the cart to Shopify and moves the shopper to Shopify's
 * secure checkout. location.replace keeps /checkout out of history, so Back from Shopify's page
 * returns to the cart instead of bouncing straight back to checkout.
 */
export function ShopifyHandoff() {
  const hydrated = useHydrated();
  const empty = useStore((s) => s.cart.length === 0);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const started = useRef(-1);

  useEffect(() => {
    if (!hydrated || empty || started.current === attempt) return;
    started.current = attempt;
    const { cart, coupon } = useStore.getState();
    track("checkout_start", { via: "shopify" });
    api<{ checkoutUrl: string; cartId: string }>("/api/shopify/checkout", { body: { lines: cart, coupon, attribution: attribution() } })
      .then((r) => {
        rememberShopifyCart(r.cartId);
        window.location.replace(r.checkoutUrl);
      })
      .catch((e: Error) => setError(e.message));
  }, [hydrated, empty, attempt]);

  if (!hydrated) return <div className="wrap min-h-[70svh] py-16" aria-busy="true" />;

  if (empty) {
    return (
      <div className="wrap min-h-[60svh] pt-16 pb-24">
        <p className="h-display" aria-hidden="true">
          Checkout
        </p>
        <p className="mt-6 text-[1.0625rem]">Your cart is empty, so there is nothing to check out yet.</p>
        <Link href="/shop" className="btn mt-8">
          Shop all products
        </Link>
      </div>
    );
  }

  return (
    <div className="wrap min-h-[60svh] pt-16 pb-24">
      <p className="h-display" aria-hidden="true">
        Checkout
      </p>
      {error ? (
        <div className="mt-6 max-w-xl">
          <p className="rounded-xl bg-accent-soft p-3 text-[0.9375rem] text-accent" role="alert">
            {error}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              className="btn"
              onClick={() => {
                setError(null);
                setAttempt((n) => n + 1);
              }}
            >
              Try again
            </button>
            <Link href="/cart" className="btn btn-outline">
              Back to cart
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-6 flex items-center gap-3" role="status" aria-live="polite">
          <span aria-hidden className="size-5 animate-spin rounded-full border-2 border-line border-t-accent" />
          <p className="text-[1.0625rem]">Taking you to secure checkout…</p>
        </div>
      )}
      <p className="mt-6 max-w-xl text-[0.875rem] text-graphite">UPI, card or cash on delivery. Your payment and order confirmation are handled by Shopify&apos;s secure checkout.</p>
    </div>
  );
}
