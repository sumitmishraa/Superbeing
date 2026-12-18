/**
 * Interface copy for Build it with us. Linted by src/engines/v9.test.ts. The ideas themselves
 * (name, pitch, who) stay in src/data/ideas.ts; evidence and confidence notes are never shown.
 */

export const IDEAS_HERO = {
  title: "Build it with us",
  lead: "Twenty-four things we could make next. Vote for the ones you would use.",
  meta: ["One vote per idea", "Free", "Change your mind any time"],
  imageAlt: "Hands arranging sticky notes and pencil sketches on a table",
  crumb: "Build it with us",
  cta: "See the ideas",
} as const;

export const IDEAS_PROGRESS = {
  count: (n: number, total: number) => `You've voted ${n} of ${total}`,
  meterLabel: "Ideas you have voted for",
  none: "Nothing yet. Pick the ones you would really use.",
  some: "Thank you. Each vote helps us decide.",
} as const;

export const IDEAS_TOP = {
  title: "Top 3 right now",
  lead: "Counted from real votes, nothing added.",
  zero: "No votes yet. Yours could be the first.",
  loading: "Counting the votes.",
  error: "Votes could not load just now. You can still read the ideas.",
  votes: (n: number) => (n === 1 ? "1 vote" : `${n} votes`),
  barLabel: (name: string, n: number) => `${name}: ${n === 1 ? "1 vote" : `${n} votes`}`,
} as const;

export const IDEAS_LIST = {
  title: "Pick what you would use",
  filterLabel: "Show",
  kinds: { all: "All", product: "Products", service: "Services", tool: "Tools" },
  kindTag: { product: "A product", service: "A service", tool: "A tool" },
  who: (w: string) => `For ${w.charAt(0).toLowerCase()}${w.slice(1)}`,
  vote: "I'd use this",
  voted: "Voted",
  voteAria: (name: string) => `I'd use this: ${name}`,
  votedAria: (name: string) => `Voted: ${name}. Press to take back your vote.`,
  noVotes: "No votes yet",
  count: (n: number) => (n === 1 ? "1 vote" : `${n} votes`),
  saveFail: "Your vote did not save. Try again.",
  resultCount: (n: number) => `${n} ${n === 1 ? "idea" : "ideas"} shown`,
} as const;

export const IDEAS_NOTE = {
  text: "Votes guide us, not a promise. Anything we make still passes our safety, labelling and claims checks.",
  link: "What we changed, and when",
  href: "/what-changed",
} as const;

export const IDEAS_NEXT = {
  title: "Need something today?",
  text: "Tell us what you need and your budget. We prepare a cart for you to check.",
  cta: "Get me sorted",
  href: "/get-me-sorted",
  imageAlt: "Two bottles, a phone and a notepad on a dining table",
} as const;
