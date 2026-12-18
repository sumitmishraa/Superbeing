/**
 * Interface copy for My space. Linted by src/engines/v9.test.ts. No product claims live here; product
 * names and pack sizes come from the catalogue. Everything is worked out on this device.
 */

import { FREE_SHIPPING_AT, formatINR } from "@/data/products";
import { DELIVERY_FEE, MONTHLY_OFF } from "@/lib/pricing";

const OFF = `${Math.round(MONTHLY_OFF * 100)}%`;

export const SPACE_HERO = {
  title: "My space",
  lead: "What you spend, what you saved and what runs out next.",
  meta: ["Worked out on this device", "Nothing is added to your bag until you tap", "Free"],
  cta: "See what runs out next",
  imageAlt: "A bedside table with a bottle of capsules, a wall calendar and a glass of water",
} as const;

export const SPACE_LOADING = "Getting your space ready";

export const SPACE_EMPTY = {
  title: "Nothing here yet",
  text: "Tell us what you want to feel on a normal day. We prepare a bag, you choose what goes in.",
  cta: "Get me sorted",
  secondary: { href: "/food-check", label: "Or check your food first" },
  imageAlt: "Two bottles, a phone and a notepad on a dining table",
  note: "Your spend, savings and refill dates appear here after you order on this device. Orders placed on another device stay there.",
} as const;

export const SPACE_NEXT = {
  id: "next",
  title: "Next to run out",
  out: "Probably finished",
  left: (days: number) => (days === 1 ? "About 1 day left" : `About ${days} days left`),
  around: (date: string) => `Runs out around ${date}`,
  basis: "Worked out from your order date, about 4 days for delivery and one serving a day. If you skipped days, you have more left.",
  lastTime: (pack: string, qty: number) => (qty > 1 ? `Same as last time: ${qty} x ${pack}` : `Same as last time: ${pack}`),
  monthlyRow: (pack: string) => `Monthly, ${pack}`,
  monthlyHint: `${OFF} off. Skip, pause or cancel any time with one WhatsApp reply.`,
  addRefill: "Add refill to bag",
  addMonthly: `Switch to monthly, save ${OFF}`,
  delivery: `Delivery is free from ${formatINR(FREE_SHIPPING_AT)}, ${formatINR(DELIVERY_FEE)} below it. You see the total before you pay.`,
  view: "See the product",
  others: "Also on your shelf",
  allGood: "Nothing runs out soon",
  allGoodText: "Your packs are all stocked for now. We will show the next one here.",
} as const;

export const SPACE_SPEND = {
  title: "Your month in rupees",
  chartLabel: (parts: string) => `Spend each month: ${parts}`,
  none: "No orders",
  last30: "Last 30 days",
  orders: (n: number) => (n === 1 ? "1 order" : `${n} orders`),
  average: "Average a month",
  averageNote: (months: number) => (months <= 1 ? "Since your first order" : `Over your last ${months} months`),
  saved: "Saved in 30 days",
  savedNote: "Pack, routine and delivery savings",
  savedNone: `Monthly delivery takes ${OFF} off every pack.`,
} as const;

export const SPACE_PLAY = {
  title: "Super Play badges",
  text: "Earned by playing, kept on this device.",
  earned: "Earned",
  cta: "Open Super Play",
  none: "No badges yet. Each one is a short game about everyday food.",
} as const;

export const SPACE_FOOD = {
  title: "Your last food check",
  protein: "Protein",
  fibre: "Fibre",
  of: (have: number, target: number, unit: string) => `${have} of ${target} ${unit}`,
  on: (date: string) => `Checked on ${date}`,
  again: "Check again",
  none: "You have not checked your day yet. It takes about a minute.",
  start: "Check my day",
} as const;

export const SPACE_MORE = {
  summary: "More in your space",
  items: [
    { href: "/today", label: "Today", does: "Your day's servings and reminders." },
    { href: "/pantry", label: "Pantry", does: "Everything you take, ours or not, and how much is left." },
    { href: "/subscribe", label: "Monthly delivery", does: "Skip, pause or cancel any time." },
    { href: "/privacy", label: "Privacy", does: "See and delete what we keep about you." },
  ],
} as const;

export const SPACE_NEXT_STEP = {
  food: {
    title: "See how your day measures up",
    text: "Add what you eat on a normal day. It takes about a minute and there is nothing to buy.",
    href: "/food-check",
    cta: "Check my day",
    imageAlt: "An overhead view of a home thali with dal, paneer bhurji, curd, rice, sprouts salad and rotis",
  },
  sorted: {
    title: "Want a bag that fits your day?",
    text: "Tell us in a sentence. We prepare a bag and you choose what goes in.",
    href: "/get-me-sorted",
    cta: "Get me sorted",
    imageAlt: "Two bottles, a phone and a notepad on a dining table",
  },
} as const;

export const ACCOUNT_SPACE = {
  title: "My space",
  text: "Spend, savings and what runs out next.",
  cta: "Open my space",
} as const;
