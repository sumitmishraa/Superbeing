/**
 * Shared v10 copy. Every string exported from a file in src/data/copy is run through the compliance
 * linter by src/engines/v9.test.ts, so new interface copy lives here, not inline in components.
 * Each statement must be true today: these four are backed by the Rights page, pricing.ts and the
 * monthly-delivery terms on the product page.
 */

import { FREE_SHIPPING_AT, formatINR } from "@/data/products";
import { COD_FEE, DELIVERY_FEE } from "@/lib/pricing";

export const TRUST = {
  title: "Plain promises",
  items: [
    { title: "Every dose on the label", text: "Each active and its amount is printed on the pack and on this site.", link: "See a full label", href: "/look-closer" },
    { title: "7-day returns", text: "Unopened packs within 7 days of delivery. Anything else, write to us.", link: "Your rights here", href: "/consumer-rights" },
    { title: "Pay the way you like", text: `UPI, card, or cash on delivery (+${formatINR(COD_FEE)}). Delivery is free from ${formatINR(FREE_SHIPPING_AT)}, ${formatINR(DELIVERY_FEE)} below it, shown before you pay.`, link: "What changed, and when", href: "/what-changed" },
    { title: "Monthly on your terms", text: "Skip, pause or cancel monthly delivery with one WhatsApp reply.", link: "How monthly works", href: "/subscribe" },
  ],
} as const;
