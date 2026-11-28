/**
 * Discovery taxonomy: consumer goals, 3D body zones, lifestyle worlds.
 *
 * Labels are consumer language that restates a permitted claim. Where the head's brief used a
 * label the compliance skill flags as an implied claim, the compliant label is used and the
 * original is kept in `headLabel` so the rename is visible for sign-off (docs/ARCHITECTURE.md).
 * Product lists may include coming-soon SKUs: the UI shows those as "coming soon", never as picks.
 */

import { PRODUCTS, type Line, type NeedId } from "@/data/products";

export type ZoneId = "brain" | "hair" | "skin" | "gut" | "foundations" | "hydration" | "muscle" | "sleep" | "women" | "men";

export interface Goal {
  id: string;
  label: string;
  /** Label as written in the head's brief, when we had to change it. */
  headLabel?: string;
  /** Why we changed it (shown in the architecture doc, never on the site). */
  renameReason?: string;
  need: NeedId;
  question: string;
  /** Live and coming-soon slugs, best first. */
  slugs: string[];
  zone: ZoneId;
  line?: Line;
  /** Food First: things to try on the plate before (or instead of) a product. */
  food: string[];
  habits: string[];
  /** Behind a feature flag (GLP Arc™ is blocked pending counsel). */
  flag?: "glpArc";
}

const ALL_GOALS: Goal[] = [
  {
    id: "gut-comfort", label: "Gut Comfort", headLabel: "Fix My Gut", renameReason: "\"Fix\" implies a cure; the permitted claims are \"supports digestive comfort\" and \"helps reduce bloating\".",
    need: "gut", question: "Bloated or heavy after meals?", slugs: ["bloat-gut-reset", "gut-brain-nutrition", "daily-fibre-gap"], zone: "gut",
    food: ["Curd or chaas with lunch", "Jeera, ajwain or saunf after a heavy meal", "Smaller dinner, eaten two to three hours before bed", "Ginger in chai or food"],
    habits: ["Eat slowly and chew well", "A ten-minute walk after your main meal"],
  },
  {
    id: "more-fibre", label: "Get More Fibre", need: "gut", question: "Not getting enough fibre in a day?", slugs: ["daily-fibre-gap", "bloat-gut-reset"], zone: "gut",
    food: ["A bowl of dal, rajma or chana every day", "Whole fruit instead of juice (guava, apple, pear with skin)", "Swap some white rice for millets or brown rice", "Vegetables at two meals"],
    habits: ["Add fibre slowly and drink more water as you do"],
  },
  {
    id: "wind-down", label: "Wind Down & Sleep", headLabel: "Sleep Better", renameReason: "\"Sleep better\" reads as a result claim; the permitted claim is \"supports sleep quality\".",
    need: "stress", question: "Hard to wind down at night?", slugs: ["stresscalm-nutrition", "massbuild", "night-recovery-magnesium"], zone: "sleep",
    food: ["A light dinner, finished early", "Warm haldi milk or a caffeine-free herbal tea", "No coffee or strong chai after 2pm"],
    habits: ["Same bedtime every night, weekends too", "Screens off 30 minutes before bed", "A cool, dark room"],
  },
  {
    id: "calm", label: "Calm & Resilience", headLabel: "Stress Less", renameReason: "\"Stress less\" implies a reduction claim; the permitted claim is \"supports stress resilience and calm\".",
    need: "stress", question: "Days that start wired and stay that way?", slugs: ["stresscalm-nutrition", "gut-brain-nutrition"], zone: "brain",
    food: ["Regular meals so you don't run on empty", "Nuts and seeds as a desk snack", "Cut back on late-day caffeine"],
    habits: ["Five slow breaths before a meeting", "A walk outside at lunch", "Protect your sleep window"],
  },
  {
    id: "focus", label: "Focus & Memory", headLabel: "Stay Sharp", need: "stress", question: "Want support for memory and focus after forty?", slugs: ["brain-age-40-plus"], zone: "brain",
    food: ["Walnuts and seeds", "Eggs or paneer for choline", "Leafy greens", "Plenty of water: thirst feels like fog"],
    habits: ["Deep-work blocks without your phone", "Learn something new each week", "Seven to eight hours of sleep"],
  },
  {
    id: "daily-basics", label: "Daily Basics", need: "foundational", question: "A vegetarian plate with gaps you can name?", slugs: ["indian-vegetarian-complete", "omega-precision"], zone: "foundations",
    food: ["Dairy or fortified foods for B12", "Iron-rich dal and greens with a squeeze of lemon", "Morning sunlight for vitamin D", "Walnuts and flax for plant omega-3"],
    habits: ["Keep chai two hours away from iron-rich meals"],
  },
  {
    id: "feel-fuller", label: "Feel Fuller", need: "weight", question: "Want to feel fuller at meals, as part of a calorie-controlled diet?", slugs: ["satiety-craving-control"], zone: "gut",
    food: ["Protein at every meal: dal, paneer, curd, eggs", "Start meals with a salad or soup", "Whole grains over refined"],
    habits: ["Drink a glass of water before meals", "Plate your food rather than eating from the pack"],
  },
  {
    id: "fuller-stronger", label: "Fuller & Stronger", headLabel: "Healthy Weight + Strength", renameReason: "Weight-loss language is not permitted; fullness and strength are the permitted claim areas.",
    need: "weight", question: "Managing your weight while keeping strength?", slugs: ["satiety-craving-control", "massbuild", "healthy-waist-muscle"], zone: "muscle",
    food: ["Protein at every meal", "Fibre-rich vegetables to fill half the plate"],
    habits: ["Strength training two to three times a week", "Walk 7,000+ steps a day"],
  },
  {
    id: "hydrate", label: "Hydrate", headLabel: "Hydrate Fast", renameReason: "\"Fast\" implies a speed-of-result claim, which the compliance skill bans.",
    need: "hydration", question: "Indian heat, heavy sweat, or no sugar at all?", slugs: ["hydra-zero", "hydra-move", "hydra-heat", "hydra-night-out-recovery"], zone: "hydration",
    food: ["Nimbu paani with a pinch of salt", "Chaas or salted lassi", "Coconut water", "Water-rich fruit: watermelon, cucumber"],
    habits: ["Carry a bottle and sip through the day", "Drink before you feel thirsty in the heat"],
  },
  {
    id: "hair", label: "Hair Goals", need: "hair", question: "More hair in the brush than usual?", slugs: ["hair-root"], zone: "hair",
    food: ["Protein at every meal (hair is protein)", "Iron-rich foods with vitamin C", "Seeds: pumpkin, sunflower, flax"],
    habits: ["Gentle on wet hair", "Watch stressful months: shedding often follows them"],
  },
  {
    id: "skin", label: "Skin Goals", need: "skin", question: "Skin feeling dry, tired or sun-stressed?", slugs: ["super-men-cleartone", "collagen-glow-matrix"], zone: "skin", line: "men",
    food: ["Amla, guava or citrus for vitamin C", "Colourful vegetables", "Enough water through the day"],
    habits: ["Sunscreen every morning", "Sleep: skin repairs overnight"],
  },
  {
    id: "monthly", label: "Women's Monthly", need: "womens", question: "Iron and nutrition across your monthly cycle?", slugs: ["women-monthly-nutrition"], zone: "women", line: "women",
    food: ["Iron-rich foods with vitamin C", "Seeds and nuts for magnesium", "Dairy or ragi for calcium"],
    habits: ["Track your cycle so you can plan meals and rest around it"],
  },
  {
    id: "strength", label: "Strength & Recovery", headLabel: "Get Stronger", renameReason: "\"Get stronger\" reads as a guaranteed result; the permitted claim is \"supports muscle strength and recovery\".",
    need: "muscle", question: "Training hard and recovering slowly?", slugs: ["massbuild", "hydra-move"], zone: "muscle", line: "men",
    food: ["20–30g protein after training", "Carbs around workouts", "Electrolytes on heavy-sweat days"],
    habits: ["Progressive overload, two to four sessions a week", "Sleep is when muscle recovers"],
  },
  {
    id: "night-routine", label: "Night Routine", need: "muscle", question: "Want one simple evening ritual?", slugs: ["massbuild", "stresscalm-nutrition", "night-recovery-magnesium"], zone: "sleep",
    food: ["Dinner two to three hours before bed", "A warm, caffeine-free drink"],
    habits: ["Dim lights after 9pm", "Same wind-down order every night"],
  },
  {
    id: "glp-support", label: "GLP Nutrition Support", need: "glp", question: "Working through a weight programme?", slugs: [], zone: "muscle", flag: "glpArc",
    food: ["Protein first at every meal", "Fibre-rich vegetables"], habits: ["Strength training to keep muscle"],
  },
];

export interface Zone {
  id: ZoneId;
  label: string;
  /** Position on the 2D body map (0–100 viewBox units). */
  x: number;
  y: number;
  /** Height on the 3D figure (world units, feet at 0, head top ~1.8). */
  h: number;
  /** Lateral offset on the 3D figure. */
  side: number;
  goals: string[];
  blurb: string;
}

const ALL_ZONES: Zone[] = [
  { id: "brain", label: "Stress & calm", x: 50, y: 8, h: 1.68, side: 0, goals: ["calm", "wind-down"], blurb: "Stress, calm and winding down." },
  { id: "hair", label: "Hair & scalp", x: 58, y: 4, h: 1.79, side: 0.06, goals: ["hair"], blurb: "Shedding and hair nutrition." },
  { id: "skin", label: "Skin", x: 38, y: 13, h: 1.58, side: -0.09, goals: ["skin"], blurb: "Antioxidant support and hydration." },
  { id: "hydration", label: "Hydration", x: 62, y: 22, h: 1.42, side: 0.14, goals: ["hydrate"], blurb: "Heat, sweat and electrolytes." },
  { id: "foundations", label: "Whole-body basics", x: 50, y: 31, h: 1.3, side: 0, goals: ["daily-basics"], blurb: "Iron, B12, D3, DHA and zinc." },
  { id: "gut", label: "Gut", x: 50, y: 44, h: 1.05, side: 0, goals: ["gut-comfort", "more-fibre", "feel-fuller"], blurb: "Bloating, fibre and fullness." },
  { id: "muscle", label: "Muscle & strength", x: 27, y: 36, h: 1.2, side: -0.24, goals: ["strength", "fuller-stronger"], blurb: "Training and recovery." },
  { id: "sleep", label: "Sleep & recovery", x: 40, y: 6, h: 1.74, side: -0.07, goals: ["wind-down", "night-routine"], blurb: "Winding down and overnight recovery." },
  { id: "women", label: "Women's routine", x: 44, y: 52, h: 0.95, side: -0.06, goals: ["monthly", "hair"], blurb: "Monthly nutrition and hair." },
  { id: "men", label: "Men's routine", x: 56, y: 52, h: 0.95, side: 0.06, goals: ["strength", "night-routine", "skin"], blurb: "Strength, recovery and skin." },
];

export interface World {
  id: string;
  label: string;
  /** Need-moment framing: the situation the visitor declares. */
  situation: string;
  actions: string[];
  food: string[];
  slugs: string[];
  goal?: string;
  accent: string;
}

/** Lifestyle worlds (Module 4) and life moments (Module 31). Situation → action → food → product if relevant. */
const ALL_WORLDS: World[] = [
  { id: "hot-day", label: "Hot Day", situation: "It's 38°C and you're out for hours.", actions: ["Sip water every 20 minutes", "Stay in shade between 12 and 3", "Light, loose clothing"], food: ["Nimbu paani with salt", "Chaas", "Watermelon, cucumber"], slugs: ["hydra-zero", "hydra-heat"], goal: "hydrate", accent: "#86C3CA" },
  { id: "gym", label: "Gym", situation: "Training in under an hour.", actions: ["Warm up properly", "Track your lifts, not just the session"], food: ["Carbs 1–2 hours before", "Protein within two hours after"], slugs: ["hydra-move", "massbuild"], goal: "strength", accent: "#A8603F" },
  { id: "running", label: "Running", situation: "Long run or race day.", actions: ["Weigh yourself before and after to see sweat loss", "Start hydrated"], food: ["Banana before", "Salted snacks on long runs"], slugs: ["hydra-move"], goal: "hydrate", accent: "#62A7B0" },
  { id: "badminton", label: "Badminton", situation: "Two hours of doubles in an indoor court with no AC.", actions: ["Bottle at the court side", "Rest between games"], food: ["Coconut water", "Light carbs before play"], slugs: ["hydra-move", "hydra-zero"], goal: "hydrate", accent: "#86C3CA" },
  { id: "office", label: "Office", situation: "Back-to-back meetings and AC all day.", actions: ["Refill your bottle at every break", "Stand up every hour"], food: ["Nuts at the desk instead of biscuits", "Lunch with dal and vegetables"], slugs: ["hydra-zero", "stresscalm-nutrition"], goal: "calm", accent: "#D9946A" },
  { id: "study", label: "Study & Exams", situation: "Exam week, late nights, too much chai.", actions: ["45-minute focus blocks with breaks", "Keep sleep above six hours"], food: ["Regular meals", "Water over energy drinks"], slugs: ["brain-age-40-plus", "stresscalm-nutrition"], goal: "focus", accent: "#D9946A" },
  { id: "travel", label: "Travel", situation: "Flight, train or a long drive.", actions: ["Water bottle in hand luggage", "Walk the aisle every hour"], food: ["Fruit and nuts over fried snacks"], slugs: ["hydra-zero", "hydra-night-out-recovery", "bloat-gut-reset"], goal: "hydrate", accent: "#86C3CA" },
  { id: "night", label: "Night", situation: "Winding down after a long day.", actions: ["Screens off 30 minutes before bed", "Dim the lights"], food: ["Light, early dinner", "Warm caffeine-free drink"], slugs: ["night-recovery-magnesium", "massbuild"], goal: "night-routine", accent: "#8F9CC6" },
  { id: "weekend", label: "Weekend", situation: "Late brunch, a big dinner, a late night.", actions: ["Keep your wake-up time within an hour", "Get outside in daylight"], food: ["Lighter dinner after a heavy lunch", "Chaas after rich food"], slugs: ["bloat-gut-reset", "hydra-zero"], goal: "gut-comfort", accent: "#A7BC8E" },
  { id: "morning-reset", label: "Morning Reset", situation: "Starting the day well.", actions: ["Ten minutes of daylight", "Water before chai"], food: ["Protein at breakfast"], slugs: ["indian-vegetarian-complete", "women-monthly-nutrition"], goal: "daily-basics", accent: "#E2BE57" },
  { id: "fasting", label: "Fasting", situation: "A fasting day (vrat, roza or time-restricted eating).", actions: ["Plan your eating window", "Rest more on fasting days"], food: ["Hydrate well when you can eat", "Break the fast gently: fruit, curd, dates"], slugs: ["hydra-zero"], goal: "hydrate", accent: "#9FA8A2" },
  { id: "active-40", label: "Active 40+", situation: "Staying strong and sharp after forty.", actions: ["Strength training twice a week", "Balance work"], food: ["Protein at every meal", "Calcium and vitamin D"], slugs: ["brain-age-40-plus", "omega-precision", "massbuild"], goal: "focus", accent: "#B39E77" },
  { id: "healthy-ageing", label: "Healthy Ageing", situation: "Ageing well, eating well.", actions: ["Daily walk", "Social time counts too"], food: ["Varied, colourful plate", "Fermented foods"], slugs: ["omega-precision", "indian-vegetarian-complete"], goal: "daily-basics", accent: "#869C6C" },
];

/** Only what the site sells today: off-range slugs are dropped, and goals, zones and worlds left empty disappear. */
const ON_SALE = new Set(PRODUCTS.map((p) => p.slug));

export const GOALS: Goal[] = ALL_GOALS.map((g) => ({ ...g, slugs: g.slugs.filter((s) => ON_SALE.has(s)) })).filter(
  (g) => g.flag || g.slugs.length > 0,
);
const GOAL_IDS = new Set(GOALS.map((g) => g.id));

export const ZONES: Zone[] = ALL_ZONES.map((z) => ({ ...z, goals: z.goals.filter((id) => GOAL_IDS.has(id)) })).filter((z) => z.goals.length > 0);

export const WORLDS: World[] = ALL_WORLDS.map((w) => ({ ...w, slugs: w.slugs.filter((s) => ON_SALE.has(s)) })).filter(
  (w) => w.slugs.length > 0 && (!w.goal || GOAL_IDS.has(w.goal)),
);

export const GOAL_BY_ID = Object.fromEntries(GOALS.map((g) => [g.id, g])) as Record<string, Goal>;
export const ZONE_BY_ID = Object.fromEntries(ZONES.map((z) => [z.id, z])) as Record<ZoneId, Zone>;
export const WORLD_BY_ID = Object.fromEntries(WORLDS.map((w) => [w.id, w])) as Record<string, World>;
