/**
 * Interface copy for Get me sorted and SuperGuide. Linted by src/engines/v9.test.ts. No product claims
 * live here: reasons come from the engine, benefits only ever from p.claims.
 */

import { FREE_SHIPPING_AT, formatINR } from "@/data/products";
import { COD_FEE, DELIVERY_FEE, MONTHLY_OFF } from "@/lib/pricing";

const OFF = Math.round(MONTHLY_OFF * 100);

export const SORTED_HERO = {
  title: "Get me sorted",
  lead: "Tell us what you need and what you can spend in a month. We put a plan together for you to check.",
  meta: ["About a minute", "Free", "You review before anything is added"],
  cta: "Start with your need",
  imageAlt: "Two supplement bottles, a phone and a notepad on a dining table",
} as const;

export const SORTED_STEPS = {
  need: {
    step: "Step 1 of 3",
    title: "What do you need help with?",
    hint: "A few words is enough. Tap an idea to fill the box, then change it as you like.",
    label: "What you need",
    placeholder: "For example: hair fall, I'm vegetarian",
    tryLabel: "Ideas to start from",
    error: "Tell us what you need first, even in a few words.",
    examples: ["Hair fall, I'm vegetarian", "Stress at work and I sleep badly", "Strength for the gym and clearer skin"],
  },
  budget: {
    step: "Step 2 of 3",
    title: "What can you spend in a month?",
    hint: "Delivery included. The plan never goes above it.",
    group: "Monthly budget",
    none: "No limit",
    custom: "Your own",
    customLabel: "Your monthly budget in rupees",
    customPlaceholder: "For example 3500",
    error: "Enter an amount in rupees, or pick one of the options.",
  },
  know: {
    step: "Step 3 of 3",
    title: "Anything we should know?",
    hint: "This only changes what we suggest. It stays on your device.",
    group: "Anything we should know",
    options: [
      { key: "none", label: "Nothing applies", why: "We choose from what you told us in step 1." },
      { key: "pregnant", label: "I'm pregnant or breastfeeding", why: "Some formulas are not meant for this time, so a person on our nutrition team helps you instead of a cart." },
      { key: "medication", label: "I take medicine regularly", why: "We take extra care over what we suggest and leave out anything that needs a professional's view." },
    ],
  },
} as const;

export const SORTED_SUMMARY = {
  title: "What you told us",
  need: "You need",
  budget: "Budget",
  know: "We know",
  empty: "Not yet",
  noLimit: "No limit",
  submit: "Show my plan",
  calm: "Nothing is added to your bag yet.",
} as const;

export const SORTED_PLAN = {
  heading: {
    ready: "Your plan",
    expert: "Please talk to a person first",
    "over-budget": "Nothing fits that budget",
    "nothing-needed": "Nothing to buy right now",
    "food-first": "Start with food",
  },
  readyLead: "Change a quantity or take one out. The total follows.",
  slipHead: "Your plan for the month",
  budgetLabel: "Spent against your budget",
  budgetOf: (spent: string, budget: string) => `${spent} of ${budget}`,
  over: "Above your budget now. Take one out or raise it.",
  itemsRow: "Items",
  saveRow: "You save",
  deliveryRow: "Delivery",
  free: "Free",
  deliveryHint: `Free from ${formatINR(FREE_SHIPPING_AT)}, otherwise ${formatINR(DELIVERY_FEE)}.`,
  codHint: `Cash on delivery adds ${formatINR(COD_FEE)} at checkout. UPI and card add nothing.`,
  total: "Total for the month",
  monthlyTitle: "Deliver this plan monthly",
  monthlyText: `${OFF}% off every pack, one delivery every 30 days. Skip, pause or cancel any time with one WhatsApp reply.`,
  monthlyDates: (first: string, next: string) => `First pack around ${first}, the next about ${next}.`,
  addOne: "Add it to my bag",
  addMany: (n: number) => `Add these ${n} to my bag`,
  added: "Added to your bag",
  review: "Review your bag",
  addNote: "This only puts it in your bag. You choose delivery and payment at checkout.",
  empty: "Your plan is empty now.",
  startAgain: "Change my answers",
  raiseBudget: "Change my budget",
  leftOut: "What we left out, and why",
  askTeam: "Ask our nutrition team about this",
  monthlyOne: "Monthly delivery is one bottle of each formula.",
  food: "Food first",
  foodLink: "Check your protein and fibre",
  expertTitle: "Talk to our nutrition team",
  expertText: "A person will read your question and help you choose. Replies come on WhatsApp.",
  expertWhatsApp: "Message us on WhatsApp",
  expertForm: "Or write to us here",
  expertPrefill: "Hi Superbeing team, I would like help choosing with your nutrition team.",
} as const;

export const SORTED_CARD = {
  quantity: (name: string) => `Quantity of ${name}`,
  fewer: "One fewer",
  more: "One more",
  remove: (name: string) => `Remove ${name}`,
  removeLabel: "Remove",
  monthly: "Monthly",
  once: "One time",
  qty: (n: number) => `Quantity ${n}`,
} as const;

export const SORTED_NEXT = {
  title: "Check your plate too",
  text: "A plan works best next to food. See how your day adds up for protein and fibre. It takes a minute and nothing leaves your device.",
  cta: "Do a food check",
  secondary: "Go to my space",
  imageAlt: "An overhead view of a home thali",
} as const;

/* ───────── SuperGuide ───────── */

export const GUIDE_PAGE = {
  title: "Ask SuperGuide",
  lead: "Products, doses, routines and labels, in any Indian language. Answers come from the label, not a sales pitch.",
} as const;

export const GUIDE_NEXT = {
  title: "Want a plan instead?",
  text: "Tell us what you need and your monthly budget. We put a plan together for you to check.",
  cta: "Get me sorted",
  secondary: { href: "/shop", label: "Browse the shop" },
  imageAlt: "Two supplement bottles, a phone and a notepad on a dining table",
} as const;

export const GUIDE_CHAT = {
  name: "SuperGuide",
  hello: "Tell me what you're trying to sort out, in any language. I can suggest one place to start, show what is on a label, or check what you already take.",
  starters: ["Something easy for a hot office commute", "I bloat after dinner", "Give me one for sleep", "Can I take StressCalm with Hair Root?", "Do I need a multivitamin as a vegetarian?"],
  budgetLabel: "Set a budget",
  budgets: [
    { label: "Up to ₹2,500", fill: "My budget is ₹2,500 a month, delivery included." },
    { label: "Up to ₹4,000", fill: "My budget is ₹4,000 a month, delivery included." },
    { label: "Up to ₹6,000", fill: "My budget is ₹6,000 a month, delivery included." },
  ],
  inputLabel: "Ask SuperGuide",
  placeholder: "Ask anything, for example: something for a hot commute",
  send: "Send",
  stop: "Stop",
  stopped: "Stopped. Nothing was added.",
  retry: "Try again",
  clear: "Clear chat",
  cleared: "Chat cleared.",
  typing: "SuperGuide is writing",
  voice: "Speak your question",
  listening: "Listening",
  voiceUnsupported: "Voice input is not supported in this browser. Try Chrome on Android or on a computer, or type your question.",
  voiceFailed: "We could not hear that. Try again or type your question.",
  failed: "Something went wrong. Please try again.",
  note: "SuperGuide explains our products and labels. It is not medical advice.",
  openLabel: "Ask SuperGuide",
  close: "Close SuperGuide",
  add: "Add to my bag",
  notify: "Coming soon",
  tryPack: (n: string, price: string) => `Try ${n} for ${price}`,
  compare: "Compare side by side",
  expertTitle: "Talk to a person",
  followTitle: "We'll follow up personally",
  whatsapp: "WhatsApp us",
  callback: "Request a call back",
  callbackSent: "Request sent",
} as const;

export const GUIDE_PREPARED = {
  title: "Prepared for you to check",
  total: (amount: string, delivery: string) => `Total ${amount}, ${delivery}`,
  deliveryIncluded: (fee: string) => `including ${fee} delivery`,
  deliveryFree: "free delivery",
  empty: "Your plan is empty now.",
  startWith: "Start with",
  leftOut: "Left out",
  check: "Check against what I have",
  expert: "Ask our nutrition team",
} as const;
