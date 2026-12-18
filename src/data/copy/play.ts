/**
 * Interface copy for Super Play. Linted by src/engines/v9.test.ts. Badges only: nothing to buy and
 * nothing left to chance. Quiz questions, match notes and challenge tasks stay in src/data/play.ts.
 */

export const PLAY_HERO = {
  title: "Super Play",
  lead: "Four short games that teach you something true about everyday Indian food. Win a badge for each.",
  meta: ["A few minutes each", "Free", "Nothing to buy"],
  imageAlt: "Friends sitting around a table playing a memory-card game with pictures of food",
  crumb: "Super Play",
  ctaFirst: "Start with the quiz",
  ctaNext: (title: string) => `Play ${title}`,
  ctaDone: "Play a game again",
} as const;

export const PLAY_PROGRESS = {
  title: "Your badges",
  count: (n: number, total: number) => `${n} of ${total} badges`,
  meterLabel: "Badges earned",
  none: "Pick any game to start. There is no order.",
  some: "Nice work. Pick up wherever you like.",
  all: "All four badges are yours.",
  device: "Badges stay on this device.",
} as const;

export const PLAY_GAMES = {
  hubTitle: "Pick a game",
  open: "Play",
  again: "Play again",
  earned: "Badge earned",
  notYet: "Badge to win",
  time: "Time",
  learn: "You learn",
  badge: "Badge",
  quiz: {
    title: "Super Quiz",
    time: "About 2 minutes",
    learn: "What ICMR-NIN suggests for protein, vegetables and salt.",
    lead: "Six questions. Each answer comes with its source.",
  },
  match: {
    title: "Match the nutrient",
    time: "About 1 minute",
    learn: "Which everyday Indian foods are rich in a nutrient.",
    lead: "Pair each nutrient with a food that is rich in it.",
  },
  memory: {
    title: "Memory match",
    time: "About 2 minutes",
    learn: "Six everyday foods, one pair at a time.",
    lead: "Turn over two cards at a time. Find all six pairs.",
  },
  week: {
    title: "7-day Food First challenge",
    time: "A minute a day",
    learn: "One small food habit a day, for a week.",
    lead: "Tick a day when you do it. Any day, any order.",
  },
} as const;

export const PLAY_SHELL = {
  back: "All games",
  backLabel: "Back to all games",
  badgeHead: "The badge",
  earnedNow: (label: string) => `${label} badge earned`,
  earnedBefore: "You already have this badge.",
  nextGame: (title: string) => `Next: ${title}`,
  allGames: "See all games",
} as const;

export const PLAY_QUIZ = {
  progress: (i: number, n: number) => `Question ${i} of ${n}`,
  right: "Right.",
  wrong: "Not quite.",
  next: "Next question",
  finish: "See my score",
  score: (s: number, n: number) => `You got ${s} of ${n} right.`,
  won: "That earns the Quiz badge.",
  notYet: "Get 5 right to win the badge. Have another go.",
  again: "Play again",
  optionsLabel: "Answers",
  meter: "Quiz progress",
} as const;

export const PLAY_MATCH = {
  hint: "Tap a nutrient, then tap a food. Tap a nutrient again to change its food.",
  nutrientsLabel: "Nutrients",
  foodsLabel: "Foods to pair",
  pickFood: "Choose a food",
  paired: (n: string, f: string) => `${n} paired with ${f}`,
  selected: (n: string) => `${n}, choosing a food`,
  unpaired: (n: string) => `${n}, no food yet`,
  foodTaken: (f: string, n: string) => `${f}, paired with ${n}`,
  check: "Check my pairs",
  checkHint: "Pair all five to check.",
  right: (note: string) => `Right. ${note}`,
  wrong: (food: string, note: string) => `It is ${food}. ${note}`,
  score: (r: number, n: number) => `${r} of ${n} right.`,
  won: "That earns the Matcher badge.",
  notYet: "Match all five to win the badge. Have another go.",
  again: "Play again",
} as const;

export const PLAY_MEMORY = {
  deal: "Deal the cards",
  hint: "Turn over two cards. Matching foods stay face up.",
  gridLabel: "Memory cards",
  faceDown: (n: number) => `Card ${n}, face down`,
  progress: (found: number, total: number, moves: number) => `${found} of ${total} pairs, ${moves} moves`,
  won: (moves: number) => `All pairs found in ${moves} moves. That earns the Memory badge.`,
  again: "Deal again",
} as const;

export const PLAY_WEEK = {
  intro: "Your week starts with your first tick. Miss a day and nothing happens. Pick up when you like.",
  todayIs: (n: number) => `Today is day ${n}.`,
  past: "Your week is up. Tick any days you have done, whenever you do them.",
  startsOnTick: "Tick a day to begin.",
  keepGoing: "Tick the days as you do them.",
  count: (n: number, total: number) => `${n} of ${total} days ticked`,
  meter: "Days ticked",
  day: (n: number) => `Day ${n}`,
  today: "Today",
  tickLabel: (n: number, task: string) => `Day ${n}: ${task}`,
  foodCheckNote: "Days 1 and 7 use the protein and fibre check.",
  done: "All seven days ticked. That earns the Food First week badge.",
  fresh: "Start a fresh week",
  freshNote: "This clears the ticks and the start date. Your badges stay.",
} as const;

export const PLAY_NEXT = {
  title: "Curious about your own day?",
  text: "Add what you eat on a normal day and see how your protein and fibre measure up. It is free, and nothing you enter leaves this device.",
  cta: "Try the protein and fibre check",
  image: "/media/v10/tools/food-check.webp",
  imageAlt: "An overhead view of a home thali with dal, paneer bhurji, curd, rice, sprouts salad and rotis",
  secondary: { href: "/universe", label: "More tools" },
} as const;

export const PLAY_LEGAL = {
  text: "Badges only. Nothing to buy and nothing left to chance. Spin-to-win, scratch cards and mystery boxes are not here on purpose: games of chance need a legal review under the Online Gaming Rules 2026 first.",
} as const;

export const PLAY_MEDAL = {
  earned: "earned",
  locked: "not yet earned",
  label: (name: string, earned: boolean) => `${name} badge, ${earned ? "earned" : "not yet earned"}`,
} as const;

/** Photo-free food art labels for the memory cards. */
export const PLAY_FOOD_ALT = {
  Dal: "A bowl of dal",
  Roti: "A roti",
  Guava: "A guava",
  Paneer: "Cubes of paneer",
  Ragi: "A head of ragi",
  Bhindi: "Two bhindi pods",
} as const;
