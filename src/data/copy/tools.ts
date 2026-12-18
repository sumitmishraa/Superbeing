/**
 * Copy for the tools hub, the world pages and the Tools menu (v10 Care). Linted by src/engines/v9.test.ts.
 * Tool names and one-line descriptions on the world pages come from src/data/universe.ts.
 */

/** The links in the header's Tools menu and the phone menu, in order. */
export const TOOLS_MENU = {
  label: "Tools",
  all: { href: "/universe", label: "All tools" },
  items: [
    { href: "/get-me-sorted", label: "Get me sorted" },
    { href: "/food-check", label: "Food check" },
    { href: "/my-space", label: "My space" },
    { href: "/super-play", label: "Super Play" },
    { href: "/build-it-with-us", label: "Build it with us" },
    { href: "/look-closer", label: "Look closer" },
  ],
} as const;

export const HUB = {
  title: "Free tools that do the work",
  lead: "Plan a month within your budget, check your plate and see what runs out next. Nothing here asks you to buy.",
  large: {
    "/get-me-sorted": { title: "Get me sorted", text: "Tell us what you need and your budget. We prepare a bag. You check it and pay.", cta: "Start here" },
    "/food-check": { title: "Food check", text: "See how a normal day of meals adds up for protein and fibre.", cta: "Check my day" },
    "/my-space": { title: "My space", text: "Your orders, what runs out next and what you spend in a month.", cta: "Open my space" },
  },
  medium: {
    "/super-play": { title: "Super Play", text: "Quiz, match and memory games about food. Badges only." },
    "/build-it-with-us": { title: "Build it with us", text: "Vote on what we make next." },
    "/look-closer": { title: "Look closer", text: "Every pack from the front, the back and inside." },
    "/consumer-rights": { title: "Your rights here", text: "Returns, complaints and who to write to." },
  },
  browse: {
    title: "Everything, in five groups",
    lead: "Pick a group to see every tool in it.",
    tabs: "Tool groups",
    capsule: "Or choose a bead on the capsule.",
    openWorld: (name: string) => `Open ${name}`,
  },
  next: {
    title: "Ready when you are",
    text: "Every formula lists each dose on the label, with the price and the cost per day.",
    cta: "See the shop",
    secondary: { href: "/get-me-sorted", label: "Get me sorted first" },
    image: { src: "/media/v10/pdp/hair-root.webp", alt: "A woman with a cup of chai at the kitchen counter" },
  },
} as const;

export const WORLD_PAGE = {
  toolsTitle: (name: string) => `In ${name}`,
  start: "Start here",
  othersTitle: "The other groups",
  next: {
    title: "Not sure where to start?",
    text: "Tell us what you need and your budget. We prepare a bag for you to check.",
    cta: "Get me sorted",
    secondary: { href: "/shop", label: "Go to the shop" },
  },
} as const;
