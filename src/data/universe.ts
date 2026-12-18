/**
 * The Super Being universe (v9, "two-speed" site). The fast store stays as it is; /universe is a separate
 * entrance that groups every helper tool into five worlds. Nobody has to pass through here to search,
 * compare or buy: the shop, product pages, cart and checkout never link through a world.
 *
 * Each world is drawn as one bead inside an open capsule (the brand's own bead-capsule idea), so the map
 * reads as "five parts of one formula" rather than a game board.
 *
 * Tool status: "new" = built in v9; "back" = built earlier, hidden by the v8 redirects, returned here;
 * "core" = already live in the store. Every href is a real route (checked by src/engines/v9.test.ts).
 */

export type WorldId = "body" | "life" | "truth" | "me" | "community";
export type ToolStatus = "new" | "back" | "core";

export interface Tool {
  href: string;
  label: string;
  /** One plain sentence: what you can do there. */
  does: string;
  status: ToolStatus;
  /** Head's spec label this tool answers (Part 3), when the label differs from ours. */
  spec?: string;
  /** v10: optional photo for the hub and world cards. `contain` is for pack shots that must not be cropped. */
  image?: { src: string; alt: string; contain?: boolean };
}

export interface World {
  id: WorldId;
  name: string;
  /** The question the world answers, in the head's words. */
  title: string;
  lead: string;
  colour: string;
  image: { src: string; alt: string };
  tools: Tool[];
}

export const WORLDS: World[] = [
  {
    id: "body",
    name: "Body",
    title: "Know yourself",
    lead: "Start with what you already eat. See where your protein and fibre land, explore the body by area, and read why each nutrient matters.",
    colour: "#E0A94A",
    image: { src: "/media/v6/need-foundational.webp", alt: "A home-cooked vegetarian thali with dal, greens and rice" },
    tools: [
      { href: "/food-check", label: "Protein and fibre check", does: "Add a normal day of Indian meals and see your protein and fibre against ICMR-NIN numbers.", status: "new", spec: "Protein Check, Fibre Check", image: { src: "/media/v10/tools/food-check.webp", alt: "An overhead view of a home thali" } },
      { href: "/food-first", label: "Start with food", does: "Food and habits for each goal, before any supplement.", status: "back", spec: "Start With Food" },
      { href: "/body", label: "Body explorer", does: "Tap an area of the body to see the goals and nutrients linked to it.", status: "back", spec: "3D Body Explorer" },
      { href: "/learn", label: "Know the why", does: "Short answers to common nutrition questions.", status: "core", spec: "Know the Why" },
    ],
  },
  {
    id: "life",
    name: "Life",
    title: "What's your mode?",
    lead: "Pick how you want the site to behave, plan a simple day, and let us prepare a cart within your budget for you to review.",
    colour: "#D9702C",
    image: { src: "/media/v7/scene/couple.webp", alt: "A couple at the breakfast table, one handing the other a bottle of StressCalm Nutrition" },
    tools: [
      { href: "/get-me-sorted", label: "Get me sorted", does: "Say what you need and your budget. We prepare a cart; you check it and pay yourself.", status: "new", spec: "Get Me Sorted", image: { src: "/media/v10/tools/get-me-sorted.webp", alt: "Two bottles, a phone and a notepad on a dining table" } },
      { href: "/universe/life#mode", label: "Experience modes", does: "Express, Value, Truth, Calm and more change how much the site shows and moves.", status: "new", spec: "What's Your Mode?" },
      { href: "/for-you", label: "Make this page about me", does: "Answer three questions and the page rebuilds around you.", status: "back", spec: "Make This Page About Me" },
      { href: "/flow", label: "Build my everyday", does: "Place each capsule in your day and check timing and overlaps.", status: "back", spec: "Build My Everyday" },
      { href: "/worlds", label: "Life moments", does: "Formulas grouped by life stage and routine.", status: "back" },
      { href: "/find", label: "Find my fit", does: "Two questions, one recommendation, or none if food is enough.", status: "core", spec: "Find My Fit" },
    ],
  },
  {
    id: "truth",
    name: "Truth",
    title: "Proof, not hype",
    lead: "Look at the pack from every side, check what you already take, and see what changed and when. Where a record is still an example, the page says so.",
    colour: "#2F6FD6",
    image: { src: "/media/v7/capsule/two.webp", alt: "An open palm holding two clear capsules, the day's full dose" },
    tools: [
      { href: "/look-closer", label: "Look closer", does: "Front, back, inside, taken apart and in use: five views of every pack.", status: "new", spec: "Spin It. See It.", image: { src: "/media/v7/capsule/two.webp", alt: "An open palm holding two clear capsules" } },
      { href: "/what-changed", label: "What changed?", does: "Every change to our range, prices and policies, dated.", status: "new", spec: "What Changed" },
      { href: "/together", label: "Check my stack", does: "Add what you already take and see overlaps and totals.", status: "back", spec: "Check What I Already Take" },
      { href: "/scan", label: "Super Scan", does: "Scan or type a label to see what is inside it.", status: "back", spec: "Super Scan" },
      { href: "/the-range", label: "This or that?", does: "All six formulas side by side.", status: "core", spec: "This or That?" },
      { href: "/consumer-rights", label: "Your rights", does: "Returns, complaints, who to contact and how fast we must reply.", status: "new", spec: "Consumer Rights Dashboard", image: { src: "/media/v10/tools/rights.webp", alt: "A woman receiving a parcel at the door" } },
    ],
  },
  {
    id: "me",
    name: "Me",
    title: "My super space",
    lead: "Your orders, what is left at home, your monthly nutrition spend and your data, in one place. Stored on this device unless you log in.",
    colour: "#E8C547",
    image: { src: "/media/v6/subscribe.webp", alt: "A woman in a sari opening a delivery box on a kitchen counter, a steel bottle beside it" },
    tools: [
      { href: "/my-space", label: "My super space", does: "Monthly nutrition spend, what you saved, and what runs out next.", status: "new", spec: "My Super Space, Monthly Nutrition Bill", image: { src: "/media/v10/tools/my-space.webp", alt: "A bedside table with a bottle, a calendar and a glass" } },
      { href: "/today", label: "My daily flow", does: "Tick off today's capsules, water and plate.", status: "back", spec: "My Daily Flow" },
      { href: "/pantry", label: "Stock check", does: "What you have at home and when it runs out.", status: "back", spec: "Stock Check" },
      { href: "/subscribe", label: "Refill mode", does: "Monthly delivery, 15% off. Skip, pause or cancel any time.", status: "core", spec: "Refill Mode, Life Happens" },
      { href: "/privacy", label: "My data", does: "Download or delete what we hold about you.", status: "core", spec: "Forget My Information" },
    ],
  },
  {
    id: "community",
    name: "Community",
    title: "Find your crew",
    lead: "Learn by playing, vote on what we make next, and read stories from people who use the range.",
    colour: "#5E9FF2",
    image: { src: "/media/v7/scene/gym.webp", alt: "One man handing a friend a bottle of MassBuild after a workout" },
    tools: [
      { href: "/super-play", label: "Super Play", does: "Quiz, ingredient match, memory and a seven-day food challenge. Free, badges only.", status: "new", spec: "Super Play", image: { src: "/media/v10/tools/super-play.webp", alt: "Friends playing a food memory-card game" } },
      { href: "/build-it-with-us", label: "Build it with us", does: "One vote each on the ideas we are weighing up next.", status: "new", spec: "Build It With Us", image: { src: "/media/v10/tools/build-it-with-us.webp", alt: "Hands with sticky notes and sketches" } },
      { href: "/superhero", label: "Real talk", does: "Stories from customers, checked before they go up.", status: "core", spec: "Real Talk" },
      { href: "/refer", label: "The good crew", does: "Share your code; you both save on the next order.", status: "core", spec: "The Good Crew" },
    ],
  },
];

export const WORLD_BY_ID = Object.fromEntries(WORLDS.map((w) => [w.id, w])) as Record<WorldId, World>;

/** The world a tool lives in, for the "back to world" crumb on returned tools. */
export function worldOf(href: string): World | undefined {
  return WORLDS.find((w) => w.tools.some((t) => t.href === href));
}

/** Breadcrumbs for a tool page: Universe › World › page. Falls back to Home when the tool has no world. */
export function toolCrumbs(href: string, label: string): { href?: string; label: string }[] {
  const w = worldOf(href);
  return w ? [{ href: "/universe", label: "Tools" }, { href: `/universe/${w.id}`, label: w.name }, { label }] : [{ href: "/", label: "Home" }, { label }];
}

export const TOOL_COUNT = WORLDS.reduce((n, w) => n + w.tools.length, 0);
