import type { Metadata } from "next";
import { privateMeta } from "@/lib/site";
import { CheckoutView } from "@/features/checkout/CheckoutView";
import { ShopifyHandoff } from "@/features/checkout/ShopifyHandoff";
import { shopifyEnabled } from "@/server/shopify";

export const metadata: Metadata = privateMeta("Checkout", "/checkout");

export default function CheckoutPage() {
  return (
    <>
      {/* The form renders only in the browser (it reads the saved cart), so the h1 lives here to be in the server HTML. */}
      <h1 className="sr-only">Checkout</h1>
      {/* With the Shopify keys set, checkout happens on Shopify (see src/server/shopify.ts); without them, the site's own flow. */}
      {shopifyEnabled() ? <ShopifyHandoff /> : <CheckoutView />}
    </>
  );
}
