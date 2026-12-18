/**
 * Product page copy (v10 Care). Linted by src/engines/v9.test.ts. Product claims are never written here:
 * they are read from p.claims. Every statement matches pricing.ts, the Rights page or the monthly terms.
 */

import { FREE_SHIPPING_AT, formatINR } from "@/data/products";
import { COD_FEE, DELIVERY_FEE, MONTHLY_OFF } from "@/lib/pricing";

export const PDP = {
  crumbHome: "Home",
  tabsLabel: "On this page",
  tabs: [
    { id: "overview", label: "Overview" },
    { id: "inside", label: "What's inside" },
    { id: "take", label: "How to take" },
    { id: "label", label: "Label & safety" },
    { id: "faq", label: "FAQ" },
  ],

  gallery: {
    label: "Pack views",
    pack: "The pack",
    scene: "In your day",
    held: "In hand",
    turn: "Turn it",
    back: "Back label",
    look: "Look closer",
    turnHint: "Drag to turn the pack",
    sceneAlt: (name: string) => `${name} on a kitchen counter in a home, set out for the day`,
  },

  buy: {
    perPack: "MRP, incl. of all taxes",
    fieldLegend: "How would you like to buy?",
    once: { title: "Buy once", note: "One payment. Nothing repeats." },
    bottlesLabel: "Number of bottles",
    bottle: (n: number) => (n === 1 ? "1 bottle" : `${n} bottles`),
    bottleDays: (days: number) => `${days} days`,
    bottleSave: (pct: number) => `Save ${pct}%`,
    monthly: {
      title: "Monthly",
      off: `${Math.round(MONTHLY_OFF * 100)}% off`,
      note: "Skip, pause or cancel any time with one WhatsApp reply.",
      next: (date: string) => `The next one comes around ${date}. We message you on WhatsApp 3 days before each dispatch.`,
      nextFallback: "We message you on WhatsApp 3 days before each dispatch.",
      onePack: "One bottle a month",
    },
    addNote: "Nothing is added until you tap.",
    firstNote: (pct: number) => `${pct}% off your first order is applied in the bag.`,
    questions: "Questions?",
    whatsapp: "Ask on WhatsApp",
    guide: "Ask SuperGuide",
    save: "Save for later",
  },

  slip: {
    head: "Your slip, as it stands",
    price: "Price",
    save: "You save",
    delivery: "Delivery",
    deliveryFree: "Free",
    deliveryHint: `Free from ${formatINR(FREE_SHIPPING_AT)}, ${formatINR(DELIVERY_FEE)} below it`,
    total: "Total",
    perDay: "Per day",
    arrives: "Arrives by",
    runsOut: "Runs out around",
    nextDelivery: "Next delivery",
    cod: `Cash on delivery adds ${formatINR(COD_FEE)}. UPI and card do not.`,
    soon: "A few days",
    first: (code: string) => `First order code ${code}`,
    monthlySave: "Monthly saving",
    packSave: "Pack saving",
    thirtyDays: (n: number) => `${n} days from today`,
  },

  trust: ["7-day returns", "Every dose on the label", "UPI, card or cash on delivery"],

  delivery: {
    row: "Delivery",
    check: "Check your PIN code",
    label: "Your PIN code",
    pin: "PIN code",
    go: "Check",
    couldnt: "Could not check that PIN code. Try again.",
    lowStock: "Low stock",
    inStock: "In stock",
    prepaidOnly: "Prepaid only for this PIN code",
    trial: "Trial pack available",
    cod: (fee: string) => `Cash on delivery (+${fee})`,
    partial: (fee: string) => `Cash on delivery (+${fee}) or ₹99 now and the rest on delivery`,
    codOnly: (fee: string) => `Cash on delivery available (+${fee})`,
    sample: "Sample logistics data",
  },

  overview: {
    title: "Made for the way you live",
    madeFor: "Made for",
    supports: "What it supports",
    different: "What makes it different",
  },
  routine: {
    title: "Complete the routine",
    lead: "Two bottles that work as a pair.",
    off: (pct: number) => `${pct}% off the pair`,
    note: `Applied in the cart when both are one-time purchases. Monthly lines save ${Math.round(MONTHLY_OFF * 100)}% instead.`,
    thisOne: "This one",
    pairsWith: "Pairs with",
    open: "See the routine",
  },

  inside: {
    title: (n: number) => `${n} actives, every dose on the label`,
    lead: "Tap an ingredient to see how much is in one serve.",
    perServe: "per serve",
    built: "See how the capsule is built",
    every: "See every dose",
    group: "Part of",
    builtLead: "Some actives sit in a powder. Others are kept apart in their own beads, so they do not get in each other's way.",
    powder: "Powder",
    bead: (n: number) => `Bead group ${n}`,
    beadsLine: (n: number) => `One capsule. A powder and ${n} bead groups.`,
    capsuleTitle: (name: string, n: number) => `Cutaway of the ${name} capsule: a powder and ${n} bead groups`,
    split: "split between groups",
  },

  take: {
    title: "How to take it",
    steps: [
      { title: "Take" },
      { title: "Every day" },
      { title: "Keep going" },
    ],
    lasts: (days: number, pack: string) => `One bottle of ${pack} lasts ${days} days.`,
    judge: "Nutrition works gradually. Take it every day as the label says, alongside good food, for about eight weeks before you judge how it fits your routine.",
  },

  label: {
    title: "Label and safety",
    lead: "Read this part. It is short, and it matters.",
    allergens: "Allergens",
    none: "No allergens listed",
    plain: "Food supplement. Not for medicinal use. Do not exceed the stated serve.",
    full: "See the full label table",
    veg: "Vegetarian",
    notes: "Safety notes",
    diet: "Diet and allergens",
    daily: "Daily use",
    badPin: "Enter all 6 digits of your PIN code.",
    allergenLine: (list: string) => `Allergens: ${list}`,
  },

  faq: {
    title: "Questions people ask",
    meds: "Can I take it with my medicines?",
    medsFallback: "If you take regular medication, show the full label to your doctor before you start.",
    notice: "When will I notice anything?",
    noticeA: "Nutrition works gradually. We suggest about eight weeks of taking it every day before you judge, as written under How to take.",
    medsA: "If you take regular medication, show the full label to your doctor before you start. The safety notes are under Label and safety.",
    check: "Can I check against what I already take?",
    returns: "What if it does not suit me?",
    returnsA: "Unopened packs can go back within 7 days of delivery. Anything else, write to us on WhatsApp and we will sort it out.",
    monthly: "How does monthly delivery work?",
    monthlyA: `It is ${Math.round(MONTHLY_OFF * 100)}% off, one bottle a month. We message you on WhatsApp 3 days before each dispatch. Reply once to skip, pause or cancel.`,
    codQ: "Can I pay on delivery?",
    codA: `Yes. Cash on delivery adds ${formatINR(COD_FEE)}. UPI and card do not.`,
  },

  before: {
    lead: "We look at what you have at home and what you have ordered. Sometimes the honest answer is not yet.",
    go: "Check for me",
    going: "Checking",
    similar: "Something similar at home",
    left: "Servings left at home",
    trial: "A trial pack",
    perDay: "Price per day",
    routine: "Fits your routine",
    simpler: "A simpler option",
    none: "Nothing similar in your pantry.",
    noneLeft: "None of this product",
    noTrial: "No trial pack for this one",
    simplest: "This is already the simplest for this goal",
    whatsapp: "Ask us on WhatsApp",
    guide: "Ask SuperGuide",
  },

  look: {
    title: "See the pack up close",
    text: "Turn it, flip it, look inside a capsule and see it taken apart.",
    cta: "Look closer",
    angles: [
      { id: "inside", label: "Inside a capsule" },
      { id: "exploded", label: "Taken apart" },
    ],
  },

  band: { title: "Look closer", text: "Turn the pack, flip it, look inside a capsule and see it taken apart.", cta: "Look closer" },

  also: { title: "Pairs well with", more: "You may also like" },

  next: {
    title: "Not sure this is the one?",
    text: "Tell us what you need and your budget. We prepare a cart for you to check. You pay only when you decide.",
    cta: "Get me sorted",
    secondary: "Compare all six formulas",
  },

  soon: {
    title: "This formula is in label review",
    text: "We will share its full label when it is ready. Leave your email and we will write once, when it is here.",
  },

  sticky: {
    add: "Add to cart",
    once: (n: number) => (n === 1 ? "Buy once, 1 bottle" : `Buy once, ${n} bottles`),
    monthly: `Monthly, ${Math.round(MONTHLY_OFF * 100)}% off`,
  },
} as const;
