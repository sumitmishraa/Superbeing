/**
 * Interface copy for Food check. Linted by src/engines/v9.test.ts. Food first: no product claims and no
 * product push live here.
 */

export const FOOD_HERO = {
  title: "Protein and fibre check",
  lead: "Add what you eat on a normal day. See how your protein and fibre measure up, and which everyday foods fill the gap.",
  meta: ["About a minute", "Indian foods", "Nothing to buy"],
  cta: "See my day",
  imageAlt: "An overhead view of a home thali with dal, paneer bhurji, curd, rice, sprouts salad and rotis",
} as const;

export const FOOD_DAY = {
  title: "Your day on a plate",
  privacy: "Nothing you enter leaves this device. Your last result is saved here so My space can show it.",
  exampleLabel: "Example day",
  sample: "Sample data",
  exampleNote: "A typical day, so you can see how it works.",
  start: "Start my own day",
  ownLabel: "Your day",
  clear: "Clear my day",
  empty: "Your plate is empty. Pick a food below.",
  listLabel: "Foods in your day",
  more: (n: string) => `More ${n}`,
  less: (n: string) => `Less ${n}`,
  portionsOf: (n: string) => `Portions of ${n}`,
  remove: (n: string) => `Remove ${n}`,
} as const;

export const FOOD_PICK = {
  title: "Add a food",
  label: "Search foods",
  placeholder: "Try dal, roti or paneer",
  all: "All",
  groupsLabel: "Food groups",
  none: "No food by that name. Try another word or a group.",
  already: "In your day",
  more: (n: number) => `${n} more. Type to narrow them down.`,
  addHint: "Press Enter to add.",
  results: (n: number) => (n === 1 ? "1 food found" : `${n} foods found`),
  added: (n: string) => `${n} added to your day`,
  add: (n: string) => `Add ${n}`,
} as const;

export const FOOD_ABOUT = {
  summary: "Adjust for me",
  weight: "Body weight (kg)",
  diet: "How you eat",
  dietOptions: { veg: "Vegetarian", egg: "Vegetarian with egg", "non-veg": "Non-vegetarian", vegan: "Vegan" },
  cereal: "Most of my protein comes from roti and rice",
  cerealNote: "ICMR-NIN suggests 1 g per kg instead of 0.83 g for cereal-based diets.",
} as const;

export const FOOD_RESULT = {
  title: "Where you land",
  protein: "Protein",
  fibre: "Fibre",
  unit: "g",
  met: "On target",
  short: (g: number) => `${g} g to go`,
  line: {
    empty: "Add a food to see your protein and fibre.",
    both: "Protein and fibre are both on target for the day.",
    proteinOnly: (p: number) => `Fibre is on target. About ${p} g of protein to go.`,
    fibreOnly: (f: number) => `Protein is on target. About ${f} g of fibre to go.`,
    neither: (p: number, f: number) => `About ${p} g of protein and ${f} g of fibre to go.`,
  },
  notesSummary: "A closer look at this day",
} as const;

export const FOOD_GAP = {
  title: "Close the gap with food",
  lead: "Everyday foods that fit how you eat. Tap one to add it to your day.",
  forProtein: "For protein",
  forFibre: "For fibre",
  add: "Add to my day",
  unit: (k: string) => `g ${k}`,
  adds: (g: number, k: string) => `About ${g} g ${k}`,
  times: (q: number) => (q === 1 ? "1 portion" : `${q} portions`),
  addLabel: (q: number, n: string) => `Add ${q} ${q === 1 ? "portion" : "portions"} of ${n} to my day`,
} as const;

export const FOOD_SOURCES = {
  summary: "How we work this out",
  protein: "Protein target: 0.83 g per kg of body weight a day, or 1 g per kg on cereal-based diets, from",
  fibre: "Fibre reference: 32.7 g a day, from",
  fibreNote: "ICMR-NIN does not publish one single fibre number for adults.",
  values: "Protein and fibre per 100 g (raw foods):",
  estimate: "The raw weight behind each portion, for example 30 g of dry dal for one katori, is our own estimate. Your katori may be bigger or smaller.",
  guidelines: "Diet advice:",
  caution: "This page is general information, not a diagnosis. If you have a health condition, are pregnant or take medicine, ask your doctor.",
} as const;

export const FOOD_LINK = {
  href: "/get-me-sorted",
  label: "Want a plan for the month? Get me sorted",
} as const;

export const FOOD_NEXT = {
  title: "Try a week of small food wins",
  text: "Super Play is a 7-day challenge. One small food step a day, and badges to collect.",
  cta: "Start the 7-day challenge",
  secondary: "More food ideas by goal",
  imageAlt: "Friends playing a food memory-card game at a table",
} as const;
