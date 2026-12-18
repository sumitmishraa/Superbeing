/**
 * Interface copy for What changed?, Your rights here, the research page and the experience modes.
 * Linted by src/engines/v9.test.ts. No product claims live here. Change-log entries and the
 * evidence findings come verbatim from src/data/changes.ts and src/data/evidence.ts.
 */

/* ───────── What changed? ───────── */

export const CHANGED_HERO = {
  title: "What changed?",
  lead: "Every change to our range, prices, delivery and policies, with the date. Including the ones that are worse for you.",
  imageAlt: "A woman receiving a parcel at her front door",
  ctaLabel: "Read your rights here",
  ctaHref: "/consumer-rights",
} as const;

export const CHANGED_PROMISES = [
  { title: "Every change is dated", text: "You see the day it happened, not just that it did." },
  { title: "Worse ones are here too", text: "If a change is worse for you, it says so in plain words." },
  { title: "Capsule prices", text: "No capsule price has changed since the range launched." },
  { title: "No crossed-out prices", text: "You will not see a crossed-out price anywhere on this site." },
] as const;

export const CHANGED_LIST = {
  title: "The full list, newest first",
  filterLabel: "Show changes that are",
  empty: "Nothing in this group yet.",
  showing: (n: number) => (n === 1 ? "Showing 1 change" : `Showing ${n} changes`),
  better: "Better for you",
  worse: "Worse for you",
} as const;

export const CHANGED_FILTERS = [
  { id: "all", label: "All" },
  { id: "better", label: "Better" },
  { id: "worse", label: "Worse" },
  { id: "price", label: "Price" },
  { id: "range", label: "Range" },
] as const;

export const CHANGED_PRICE_RULE =
  "If we ever lower a price, the earlier price we show will be the lowest we charged in the 30 days before, as the e-commerce rules require from 1 January 2027.";

export const CHANGED_NEXT = {
  title: "Ready when you are",
  text: "Prices are the ones on this list. Delivery and any cash-on-delivery fee show before you pay.",
  cta: "Shop with confidence",
  href: "/shop",
  secondary: { href: "/consumer-rights", label: "Read your rights here" },
} as const;

/* ───────── Your rights here ───────── */

export const RIGHTS_HERO = {
  title: "Your rights here",
  lead: "How to complain, what you can return, and the rules we follow so this shop has no tricks in it.",
  meta: ["Plain words", "Nothing to sign up for", "Free to use"],
  cta: "Contact us",
  ctaHref: "/contact",
  imageAlt: "A woman receiving a parcel at her front door",
} as const;

export const RIGHTS_PROMISES = [
  { title: "Seven days to return", text: "Unopened packs within 7 days of delivery. For anything else, write to us and we will sort it out." },
  { title: "No surprise at payment", text: "Prices include GST. Delivery and any cash-on-delivery fee are shown before you pay." },
  { title: "Price history in the open", text: "Every price change is dated on What changed?, including the ones that are worse for you." },
] as const;

export const RIGHTS_STEPS = {
  title: "If something is wrong",
  lead: "Three steps, in this order.",
  tell: {
    title: "Tell us first",
    before: "Use",
    contact: "contact us",
    mid: "or write to",
    after: "From 1 January 2027 the e-commerce rules require every shop to acknowledge a complaint within 48 hours and resolve it within one month.",
  },
  officer: {
    title: "Our grievance officer",
    pending: "Being appointed. Until their details appear here, write to the address above and mark it \u201CGrievance\u201D.",
    landline: "landline",
    mobile: "mobile",
  },
  escalate: {
    title: "If you are not satisfied",
    before: "Call the National Consumer Helpline on 1915 or 1800-11-4000, or use",
    mid: "You can also file with a consumer commission on",
  },
} as const;

export const RIGHTS_BUY = {
  summary: "Seller details and best before",
  seller: "Seller",
  bestBefore: "Best before",
  bestBeforeText: "Printed on every pack.",
} as const;

export const RIGHTS_NEVER = {
  title: "Thirteen tricks we never use",
  lead: "The Central Consumer Protection Authority lists 13 tricks online shops must not use. Here is the rule we follow for each. Our first yearly self-audit is due before 1 January 2027.",
} as const;

/** The 13 dark patterns named in the CCPA Guidelines for Prevention and Regulation of Dark Patterns, 2023. */
export const DARK_PATTERNS: readonly (readonly [string, string])[] = [
  ["False urgency", "No countdown timers, no \"only 2 left\" messages, no limited-time pressure."],
  ["Basket sneaking", "Nothing goes in your bag unless you put it there. Get me sorted prepares a cart; you add it yourself."],
  ["Confirm shaming", "Saying no is a plain button, with no guilt-trip wording."],
  ["Forced action", "You can shop without creating an account."],
  ["Subscription trap", "Monthly delivery can be skipped, paused or cancelled in one tap from My pantry, with no fee and no minimum."],
  ["Interface interference", "A one-time purchase is offered as plainly as monthly delivery."],
  ["Bait and switch", "The product and price you click are the product and price in your bag."],
  ["Drip pricing", "Delivery is shown in your bag, and the cash-on-delivery fee next to that option, before you pay."],
  ["Disguised advertisement", "No paid posts presented as reviews or news."],
  ["Nagging", "No repeated pop-ups asking you to sign up or turn on notifications."],
  ["Trick question", "Consent boxes are never pre-ticked and never worded as double negatives."],
  ["SaaS billing", "No free trial that turns into a paid plan without you choosing it."],
  ["Rogue malware", "Nothing to download or install."],
];

export const RIGHTS_NEVER_MORE = {
  first: 5,
  summary: (n: number) => `See all ${n}`,
} as const;

export const RIGHTS_NEXT = {
  title: "Shop knowing the rules",
  text: "Every rule on this page applies to every order. If you have a question first, we are one message away.",
  cta: "Shop with confidence",
  href: "/shop",
  secondary: { href: "/contact", label: "Contact us" },
} as const;

/* ───────── What the research says ───────── */

export const RESEARCH_HERO = {
  title: "What the research says",
  lead: "What published studies found about some of the ingredients we use, how sure the research is, and where it falls short. These are findings about ingredients, not about our products.",
  howSure: "How sure",
  limits: "Limits",
  sources: "Sources",
} as const;

export const RESEARCH_NEXT = {
  title: "See what we changed and when",
  text: "The same honesty applies to our range, prices and policies.",
  cta: "What changed?",
  href: "/what-changed",
  secondary: { href: "/shop", label: "Go to the shop" },
} as const;

/* ───────── Experience modes ───────── */

export const MODE_PICKER = {
  title: "What\u2019s your mode?",
  lead: "The same shop, set up the way you like to use it. Change it any time. It stays on this device only.",
  legend: "Choose how the site behaves",
  on: "On",
  standardLabel: "Standard",
  standardDoes: "Everything as designed, with motion matched to your device.",
  toastOn: (label: string) => `${label} is on.`,
  toastStandard: "Standard is on.",
  back: "Back to where you were",
  close: "Dismiss",
  roadmap: (list: string) => `Planned next: ${list} modes. Not built yet.`,
} as const;

/** Plainer lines where the built-in one needs help. Everything else uses the line from the mode itself. */
export const MODE_DOES: Record<string, string> = {
  energy: "Everything moves and 3D runs live, as far as your device can handle.",
  explore: "Live 3D plus the Universe link kept in the header, so the helper tools are one tap away.",
};
