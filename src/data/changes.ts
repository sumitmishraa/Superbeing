/**
 * "What changed?" (Truth world, v9). A public, dated record of changes to the range, prices and store
 * policies, taken from the repository history (git log), including changes that are worse for the
 * shopper. Add an entry in the same commit as any change to products, prices, delivery or returns.
 *
 * Price rule (Consumer Protection (E-Commerce) Amendment Rules 2026, in force 1 Jan 2027): if a price
 * is ever cut, the "before" price shown must be the lowest price charged in the preceding 30 days.
 * No capsule price has changed since the range launched, so no "was" price appears anywhere.
 */

export type ChangeKind = "range" | "price" | "delivery" | "policy" | "label" | "site";

export interface Change {
  date: string;
  kind: ChangeKind;
  title: string;
  detail: string;
  /** Better for the shopper (true), worse (false), or neutral (undefined). Shown honestly either way. */
  better?: boolean;
}

export const KIND_LABEL: Record<ChangeKind, string> = {
  range: "Range",
  price: "Price",
  delivery: "Delivery",
  policy: "Policy",
  label: "Label",
  site: "Site",
};

export const CHANGES: Change[] = [
  {
    date: "2026-12-18",
    kind: "site",
    title: "Helper tools are back, grouped into five worlds",
    detail: "Food checks, stack check, label scan, daily flow and stock check return under /universe. The shop, product pages and checkout work exactly as before.",
    better: true,
  },
  {
    date: "2026-12-04",
    kind: "site",
    title: "Checkout moved to Shopify",
    detail: "Payment now runs on Shopify's secure checkout. Prices, offers and delivery charges did not change.",
  },
  {
    date: "2026-12-02",
    kind: "price",
    title: "Multi-bottle savings added",
    detail: "Two bottles of the same formula save 5%; three or more save 10%. Shelf prices did not change.",
    better: true,
  },
  {
    date: "2026-12-02",
    kind: "site",
    title: "Fewer steps from product to payment",
    detail: "Nine 'help me choose' tools were hidden to keep the buying path short. They are back today in the universe.",
  },
  {
    date: "2026-11-29",
    kind: "delivery",
    title: "Free delivery now starts at ₹2,999 (was ₹999)",
    detail: "Delivery is ₹79 below ₹2,999. Any two bottles, or a routine, cross the line. One bottle on its own now pays delivery.",
    better: false,
  },
  {
    date: "2026-11-29",
    kind: "price",
    title: "Routines: 10% off two formulas that belong together",
    detail: "Applied automatically in the cart when both are bought one-time. Monthly delivery already saves 15%, so the two never stack.",
    better: true,
  },
  {
    date: "2026-11-28",
    kind: "range",
    title: "New range: six two-capsule formulas",
    detail: "Super Men ClearTone ₹2,199, MassBuild ₹2,099, StressCalm Nutrition ₹1,999, Indian Vegetarian Complete ₹1,799, Hair Root 2.0 ₹1,899 and Women Monthly Nutrition ₹2,099. Sixty capsules, thirty days. Earlier sachet and carton products were withdrawn.",
  },
  {
    date: "2026-11-27",
    kind: "policy",
    title: "Cash on delivery fee set at ₹49",
    detail: "Charged only when the whole order is paid on delivery, shown on the product page, the cart and every payment option.",
  },
  {
    date: "2026-11-09",
    kind: "site",
    title: "Store opened",
    detail: "First version of the Superbeing Nutrition store.",
  },
];
