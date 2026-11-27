/**
 * Organic content engine seed (Modules 54–55): question pages written as
 * Answer → Food First → Helpful tool → Product only when relevant.
 * Plain nutrition education. No product claims beyond the approved ones, no disease language.
 */

export interface LearnPage {
  slug: string;
  question: string;
  short: string;
  answer: string[];
  food: string[];
  tool: { href: string; label: string };
  goal?: string;
}

export const LEARN: LearnPage[] = [
  {
    slug: "how-much-fibre-do-i-need",
    question: "How much fibre do I need in a day?",
    short: "Most adults are advised around 25–30g a day; many Indian diets fall short when meals lean on refined grains.",
    answer: ["Dietary guidelines for adults commonly suggest roughly 25–30g of fibre a day. A day built on white rice, maida and few vegetables can land well below that.", "Fibre comes in two broad kinds: soluble (in dal, oats, fruit) and insoluble (in whole grains and vegetable skins). Both matter.", "Increase fibre gradually and drink more water as you do, or you may feel bloated for a while."],
    food: ["A bowl of dal, rajma or chana daily", "Whole fruit with skin instead of juice", "Millets or brown rice for some meals", "Vegetables at two meals a day"],
    tool: { href: "/food-first?goal=more-fibre", label: "Check today's plate" },
    goal: "more-fibre",
  },
  {
    slug: "electrolytes-vs-plain-water",
    question: "Do I need electrolytes, or is water enough?",
    short: "For most desk days, water is enough. Long heat exposure or heavy sweat is when sodium matters.",
    answer: ["Plain water covers most everyday needs. Sweat carries sodium out of the body, so long hours in heat or heavy training can call for more than water alone.", "Simple kitchen options work: nimbu paani with a pinch of salt, salted chaas or coconut water.", "Electrolyte mixes differ a lot in sodium and sugar. Check the label against the kind of day you're having."],
    food: ["Nimbu paani with a pinch of salt", "Salted chaas", "Coconut water", "Watermelon and cucumber"],
    tool: { href: "/worlds/hydra", label: "What kind of day is it?" },
    goal: "hydrate",
  },
  {
    slug: "vegetarian-b12-iron",
    question: "What nutrients do vegetarians most often run short of?",
    short: "Vitamin B12, iron, vitamin D, omega-3 (DHA) and sometimes zinc are the usual gaps in vegetarian diets.",
    answer: ["B12 is found mostly in animal foods, so vegetarians who eat little dairy often run low. Vegans almost always need a fortified source.", "Plant iron is absorbed less readily than iron from meat. Pairing it with vitamin C (lemon, amla) helps, and tea or coffee with meals reduces it.", "Many people indoors all day get little vitamin D from the sun."],
    food: ["Dairy or fortified foods for B12", "Dal and greens with a squeeze of lemon", "Keep chai away from iron-rich meals", "Walnuts and flax for plant omega-3"],
    tool: { href: "/scan", label: "Check what you already take" },
    goal: "daily-basics",
  },
  {
    slug: "magnesium-forms",
    question: "Why do magnesium supplements list different forms?",
    short: "Magnesium is always bound to something (oxide, citrate, glycinate). The label should give the elemental amount.",
    answer: ["Magnesium on a label is attached to a carrier: oxide, citrate, bisglycinate and others. Forms differ in how much magnesium they carry by weight and how they sit on the stomach.", "The useful number is elemental magnesium, the amount of magnesium itself. Our labels list that number.", "If you take more than one product, add up the elemental amounts. Scan My Stack does that for you."],
    food: ["Pumpkin and sunflower seeds", "Almonds and cashews", "Leafy greens", "Whole grains"],
    tool: { href: "/together", label: "Add up magnesium across products" },
    goal: "wind-down",
  },
  {
    slug: "ashwagandha-in-two-products",
    question: "Is it a problem if two of my supplements both contain ashwagandha?",
    short: "Doubling up is common and easy to miss. Add up the amounts and check with a professional if you take medication or are pregnant.",
    answer: ["Ashwagandha now appears in many stress, sleep, hair and men's formulas, so stacks often contain it twice without people noticing.", "Labels should state the extract and its amount. Add these up across everything you take.", "Products containing ashwagandha carry a 'not for use in pregnancy' warning. If you take any prescription medicine, check with your doctor."],
    food: ["Regular meals and sleep routine before any adaptogen"],
    tool: { href: "/together", label: "Check two products together" },
    goal: "calm",
  },
  {
    slug: "sachet-vs-tablet",
    question: "Sachet, stick, tablet or mouth melt: which format suits me?",
    short: "Choose the format you will actually take every day: drinks suit evening rituals, sticks travel, tablets are quickest.",
    answer: ["Powder sachets can carry larger amounts (like fibre) that won't fit in a tablet, and they make a ritual out of a glass of water.", "Stick sachets are portable for commutes, gyms and travel.", "Tablets and softgels are fastest. Mouth melts need no water."],
    food: [],
    tool: { href: "/find", label: "Find my fit in 3 taps" },
  },
  {
    slug: "caffeine-and-sleep",
    question: "When should I stop caffeine if I want to wind down at night?",
    short: "Many people do better with no coffee or strong chai in the 8 hours before bed.",
    answer: ["Caffeine lingers for hours. A 4pm coffee can still be active at bedtime for many people.", "Try moving your last coffee or strong chai to early afternoon for two weeks and see how evenings feel.", "Pair it with a regular bedtime and a screen-free last half hour."],
    food: ["Herbal, caffeine-free drinks in the evening", "Light, early dinner"],
    tool: { href: "/worlds/sleep", label: "See the 24-hour clock" },
    goal: "wind-down",
  },
  {
    slug: "do-i-need-a-supplement",
    question: "How do I know if I need a supplement at all?",
    short: "Start with food and habits; check what you already take; use a supplement for a specific, known gap.",
    answer: ["Supplements fill specific gaps. They don't replace food, sleep or movement.", "If you already take something, check for overlap before adding more. Doubling up on the same nutrient is common.", "For any health condition, pregnancy or medication, speak to your doctor first."],
    food: ["Half your plate vegetables", "Protein at every meal", "Water through the day"],
    tool: { href: "/scan", label: "Scan My Stack" },
  },
];

export const LEARN_BY_SLUG = Object.fromEntries(LEARN.map((l) => [l.slug, l])) as Record<string, LearnPage>;
