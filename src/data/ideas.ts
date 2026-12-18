/**
 * "Build it with us": the 24 white-space ideas from the head's master spec (Part 5, categories 17–40),
 * turned into things shoppers can vote on, one vote per person (see /api/votes). Votes are demand
 * signals, not orders: nothing here is promised, priced or claimed.
 *
 * `pitch` and `who` are public and must pass lint() (no disease, weight-loss or results language).
 * `evidence` / `confidence` / `source` are internal (shown in /admin and the head's report, never to
 * shoppers): what public research says about the demand, as of December 2026.
 *  - strong: large or repeated public data points to the need
 *  - some: one credible source, or indirect evidence
 *  - thin: a small or non-random study, or only adjacent evidence
 *  - none-found: we looked and found no public evidence yet; the vote is the first measurement
 */

export type Confidence = "strong" | "some" | "thin" | "none-found";
export type IdeaKind = "product" | "service" | "tool";

export interface Idea {
  id: string;
  /** Spec category number (17–40). */
  n: number;
  name: string;
  kind: IdeaKind;
  pitch: string;
  who: string;
  evidence: string;
  confidence: Confidence;
  source?: { label: string; href: string };
  /** Needs a regulatory or legal view before anything is built. */
  needsReview?: string;
}

export const IDEAS: Idea[] = [
  {
    id: "heat-commute", n: 17, name: "Super Heat & Commute", kind: "product",
    pitch: "Hydration and electrolytes for long, hot commutes and outdoor days.", who: "Commuters, riders, outdoor workers",
    evidence: "A 2024 union survey of 166 Hyderabad gig workers reported heat exhaustion in 51.8% and dehydration in 27%. Small, non-random sample. Gig workforce projected to grow from 7.7m to 23.5m by 2029–30.",
    confidence: "some", source: { label: "TGPWU heat survey, 2024", href: "https://www.thehindu.com/news/cities/Hyderabad/" },
    needsReview: "Never call it ORS or oral rehydration (FSSAI-restricted).",
  },
  {
    id: "shift", n: 18, name: "Super Shift", kind: "product",
    pitch: "Meal timing and nutrition for people who work nights or rotating shifts.", who: "Night-shift and rotating-shift workers",
    evidence: "No India-specific public data found on shift-worker nutrition buying. Treat the vote as the first signal.", confidence: "none-found",
  },
  {
    id: "workday", n: 19, name: "Super Workday", kind: "product",
    pitch: "Easy daytime nutrition for field and outdoor jobs.", who: "Field sales, delivery, site workers",
    evidence: "Same heat and gig-work data as Heat & Commute; no separate demand study found.", confidence: "thin",
  },
  {
    id: "veg", n: 20, name: "Super Veg", kind: "product",
    pitch: "Protein and the nutrients a vegetarian plate often runs short on, from food first.", who: "Vegetarian and vegan households",
    evidence: "CEEW (Dec 2025): protein averages 55.6 g a day, nearly half from cereals versus 32% recommended; pulses 11% versus 19%. B12 shortfall reported in 30–60%+ of Indians in several studies.",
    confidence: "strong", source: { label: "CEEW, 2025", href: "https://www.ceew.in/node/4796" },
  },
  {
    id: "breakfast", n: 21, name: "Super Breakfast", kind: "product",
    pitch: "A quick Indian breakfast that adds protein and fibre.", who: "People who skip or rush breakfast",
    evidence: "Indirect: CEEW reports 42% of households below 90% of fibre need. No breakfast-specific study found.", confidence: "thin",
    source: { label: "CEEW, 2025", href: "https://www.ceew.in/node/4796" },
  },
  {
    id: "moments", n: 22, name: "Super Moments", kind: "product",
    pitch: "Small packs for exam weeks, festivals and travel days.", who: "Students, families, travellers",
    evidence: "No public data found.", confidence: "none-found",
  },
  {
    id: "travel", n: 23, name: "Super Travel", kind: "product",
    pitch: "Travel-size packs and a simple routine away from home.", who: "Frequent travellers",
    evidence: "No India-specific public data found.", confidence: "none-found",
  },
  {
    id: "student", n: 24, name: "Super Student", kind: "product",
    pitch: "Budget meals and basics for hostel and PG life.", who: "Adult students (18+)",
    evidence: "No direct study found. Adults only: data rules restrict profiling of under-18s.", confidence: "thin",
    needsReview: "Adults only. No marketing to children (DPDP Rules).",
  },
  {
    id: "family-pantry", n: 25, name: "Super Family Pantry", kind: "service",
    pitch: "One shared stock list and refill plan for the whole home.", who: "Parents, caregivers",
    evidence: "LocalCircles (Dec 2026, 90,000+ responses): 73% of respondents take supplements regularly. Household-level buying not measured.",
    confidence: "some", source: { label: "LocalCircles, Dec 2026", href: "https://yourstory.com/2026/12/localcircles-survey" },
    needsReview: "Adult profiles only until parental-consent rules are built (DPDP Rules).",
  },
  {
    id: "stack-scan", n: 26, name: "Super Stack Scan", kind: "tool",
    pitch: "Photograph everything you take and see overlaps and totals.", who: "Anyone taking more than one supplement",
    evidence: "LocalCircles (Dec 2026): 61% take some or all supplements without a prescription; 24% reported a side effect in the past year.",
    confidence: "strong", source: { label: "LocalCircles, Dec 2026", href: "https://yourstory.com/2026/12/localcircles-survey" },
  },
  {
    id: "budget", n: 27, name: "Super Budget", kind: "tool",
    pitch: "The most nutrition for a set monthly amount.", who: "Price-conscious shoppers",
    evidence: "Indirect: Indian D2C surveys show price sensitivity and COD preference; no direct study.", confidence: "thin",
  },
  {
    id: "sensory", n: 28, name: "Super Sensory", kind: "service",
    pitch: "Size, smell and taste notes before you buy.", who: "People who find capsules hard to swallow or taste strongly",
    evidence: "No public data found.", confidence: "none-found",
  },
  {
    id: "taste-lab", n: 29, name: "Super Taste Lab", kind: "service",
    pitch: "Try a small pack before the full bottle.", who: "First-time buyers",
    evidence: "Repeat purchase is the main lever in D2C economics: surveyed founders report 10–30% repeat. Trial reduces first-order risk.",
    confidence: "some", source: { label: "Entrepreneur India founder survey, Dec 2025", href: "https://www.entrepreneur.com/en-in/" },
  },
  {
    id: "regional", n: 30, name: "Super Regional Nutrition", kind: "tool",
    pitch: "Food guidance built around your region's everyday meals.", who: "Shoppers outside metro cities",
    evidence: "Redseer (Nov 2026): online share of the category expected to rise from 24% to 46–50% by FY31, much of it beyond metros.",
    confidence: "some", source: { label: "Redseer via Open, Nov 2026", href: "https://openthemagazine.com/" },
  },
  {
    id: "smart-pantry", n: 31, name: "Super Smart Pantry", kind: "tool",
    pitch: "Reorder reminders based on what is actually left.", who: "Regular buyers",
    evidence: "Founder survey: 55% under-invest in retention; reminders are a standard retention tool.", confidence: "some",
    source: { label: "Entrepreneur India founder survey, Dec 2025", href: "https://www.entrepreneur.com/en-in/" },
  },
  {
    id: "truth", n: 32, name: "Super Truth", kind: "service",
    pitch: "Ask a person to explain the evidence behind any ingredient.", who: "Careful shoppers",
    evidence: "ASPA-CRISIL: about 35% of urban Indians report meeting fake products. A 2024 study found 25 of 36 protein powders mislabelled. Maharashtra FDA seized ₹108 crore of supplements in Dec 2026.",
    confidence: "strong", source: { label: "LocalCircles / YourStory, Dec 2026", href: "https://yourstory.com/2026/12/localcircles-survey" },
  },
  {
    id: "scan", n: 33, name: "Super Scan", kind: "tool",
    pitch: "Scan any pack or label and see what is in it.", who: "Anyone comparing products in a shop",
    evidence: "LocalCircles: 64% buy at local stores, where a scanner helps compare. Same counterfeit evidence as Super Truth.",
    confidence: "strong", source: { label: "LocalCircles, Dec 2026", href: "https://yourstory.com/2026/12/localcircles-survey" },
  },
  {
    id: "my-flow", n: 34, name: "Super My Flow", kind: "tool",
    pitch: "Private, cycle-aware food and routine notes, kept on your phone.", who: "Women who want to plan around their cycle",
    evidence: "No India purchase data found. Sensitive data: would need on-device storage and explicit consent.", confidence: "thin",
    needsReview: "Sensitive personal data under DPDP; store on device only.",
  },
  {
    id: "life-events", n: 35, name: "Super Life Events", kind: "service",
    pitch: "Plans for big changes: a new job, a move, a new baby at home.", who: "Adults going through a change",
    evidence: "No public data found.", confidence: "none-found",
    needsReview: "No pregnancy or infant products (outside the range and needing medical advice).",
  },
  {
    id: "move", n: 36, name: "Super Move", kind: "product",
    pitch: "Simple nutrition for people starting to exercise.", who: "Beginners at the gym or on the track",
    evidence: "Redseer: protein and sports nutrition is about 19% of the category; in quick commerce, protein and sports products were 55% of supplement sales in April 2026.",
    confidence: "strong", source: { label: "Redseer via Open, Nov 2026", href: "https://openthemagazine.com/" },
    needsReview: "NIN guidelines say protein powders are unnecessary for most people; lead with food.",
  },
  {
    id: "plate", n: 37, name: "Super Plate", kind: "service",
    pitch: "Balanced meals with canteens, cafés and office kitchens.", who: "Offices, colleges, cafés",
    evidence: "No public data found; a B2B idea to test with bulk-order leads.", confidence: "none-found",
  },
  {
    id: "plus", n: 38, name: "Super Being+", kind: "service",
    pitch: "An optional membership with extra services. Safety and product information always stay free.", who: "Regular buyers",
    evidence: "HealthKart runs a paid premium membership. No data on willingness to pay for our range.", confidence: "thin",
    needsReview: "Never lock safety, product facts or consumer rights behind payment.",
  },
  {
    id: "co-lab", n: 39, name: "Super Co-Lab", kind: "service",
    pitch: "Help test and shape new formats before launch.", who: "Engaged customers",
    evidence: "This voting page is the first version; its numbers become the evidence.", confidence: "thin",
  },
  {
    id: "truth-api", n: 40, name: "Super Truth API", kind: "tool",
    pitch: "Our label and batch data, open to apps and shopping assistants.", who: "Developers, AI shopping agents",
    evidence: "Agent-led checkout pilots exist in India (payment networks, 2026). No demand data for a nutrition data API.", confidence: "thin",
  },
];

export const IDEA_BY_ID = Object.fromEntries(IDEAS.map((i) => [i.id, i])) as Record<string, Idea>;

export function isIdea(id: unknown): id is string {
  return typeof id === "string" && Object.hasOwn(IDEA_BY_ID, id);
}
