/**
 * Super Play content (v9, Community world). Skill and learning games only: no chance, no prizes,
 * no purchase, badges kept on this device. Chance games (spin, scratch, mystery box) wait for a
 * legal view under the Online Gaming Rules 2026. Every fact here comes from ICMR-NIN or IFCT 2017
 * (figures checked against the IFCT composition table: per 100 g edible portion, raw).
 */

export interface QuizQuestion {
  q: string;
  options: string[];
  answer: number;
  why: string;
  source: { label: string; href: string };
}

const NIN_RDA = { label: "ICMR-NIN Nutrient Requirements 2020", href: "https://www.nin.res.in/rdabook/brief_note.pdf" };
const NIN_DGI = { label: "ICMR-NIN Dietary Guidelines for Indians", href: "https://nin.res.in/downloads/DGI_Booklet_English_CMYK.pdf" };
const IFCT = { label: "Indian Food Composition Tables 2017", href: "https://github.com/nodef/ifct2017" };

export const QUIZ: QuizQuestion[] = [
  { q: "How much protein does ICMR-NIN suggest per kg of body weight a day for a healthy adult?", options: ["0.5 g", "0.83 g", "2 g", "3 g"], answer: 1, why: "0.83 g per kg is the adult recommended amount. For a 60 kg adult that is about 50 g a day.", source: NIN_RDA },
  { q: "How many grams of vegetables does ICMR-NIN suggest eating each day?", options: ["At least 100 g", "At least 200 g", "At least 400 g", "Vegetables are optional"], answer: 2, why: "At least 400 g a day, including green leafy vegetables.", source: NIN_DGI },
  { q: "What is the suggested upper amount of salt a day?", options: ["5 g", "10 g", "15 g", "No limit"], answer: 0, why: "5 g a day or less, about one level teaspoon.", source: NIN_DGI },
  { q: "Roughly how much cereal to dal does ICMR-NIN suggest, for better protein quality?", options: ["1 part cereal to 3 parts dal", "Equal amounts", "3 parts cereal to 1 part dal", "Only cereal"], answer: 2, why: "About 3 parts cereal to 1 part dal. Together they supply amino acids that each lacks alone.", source: NIN_RDA },
  { q: "Per 100 g raw, which has the most protein?", options: ["Rice", "Soya bean", "Potato", "Banana"], answer: 1, why: "Soya bean has about 36 g protein per 100 g raw. Milled rice has about 8 g.", source: IFCT },
  { q: "Does ICMR-NIN say protein powders are needed for a normal healthy life?", options: ["Yes, for everyone", "Yes, after 30", "No", "Only for children"], answer: 2, why: "The guidelines say protein powders are unnecessary for a normal healthy life. Food comes first.", source: NIN_DGI },
];

/** Match the nutrient to an everyday Indian food that is a good source of it. */
export const MATCH: { nutrient: string; food: string; note: string }[] = [
  { nutrient: "Protein", food: "Toor dal", note: "About 22 g per 100 g raw." },
  { nutrient: "Calcium", food: "Ragi", note: "About 364 mg per 100 g, high for a grain." },
  { nutrient: "Vitamin C", food: "Guava", note: "About 214 mg per 100 g, far above most fruit." },
  { nutrient: "Fibre", food: "Rajma", note: "About 17 g per 100 g raw." },
  { nutrient: "Iron", food: "Bajra", note: "About 6 mg per 100 g, high for a grain." },
];

/** Cards for Memory Match: six everyday foods, each appearing twice. */
export const MEMORY: string[] = ["Dal", "Roti", "Guava", "Paneer", "Ragi", "Bhindi"];

export const CHALLENGE: { day: number; task: string }[] = [
  { day: 1, task: "Check a normal day on the protein and fibre check." },
  { day: 2, task: "Add one katori of dal or sprouts to lunch." },
  { day: 3, task: "Eat three different vegetables today." },
  { day: 4, task: "Swap one packaged snack for a fruit." },
  { day: 5, task: "Have curd or milk with one meal." },
  { day: 6, task: "Try a millet roti: ragi, bajra or jowar." },
  { day: 7, task: "Check your day again and compare with day 1." },
];

export const BADGES = [
  { id: "quiz", label: "Quiz", earn: "Get 5 of 6 quiz answers right." },
  { id: "match", label: "Matcher", earn: "Match all five nutrients to their food." },
  { id: "memory", label: "Memory", earn: "Find all six pairs." },
  { id: "week", label: "Food First week", earn: "Tick all seven days of the challenge." },
] as const;
export type BadgeId = (typeof BADGES)[number]["id"];
