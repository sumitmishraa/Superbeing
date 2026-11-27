/**
 * Nutrient keys: what an ingredient line *is*, independent of brand or wording.
 *
 * Two lines with the same key are the same nutrient (Ferrochel® iron and "iron 18mg" on another
 * brand's label are both `iron`). The overlap engine, Scan My Stack and "Can I take these together?"
 * all compare on these keys, never on raw names.
 *
 * `purpose` is plain-language education about the nutrient's role in the formula. It is NOT a
 * product claim: product claims only ever come verbatim from `product.claims` (see products.ts).
 */

export type NutrientKey =
  | "iron" | "magnesium" | "zinc" | "calcium" | "copper" | "chromium"
  | "sodium" | "potassium" | "chloride" | "citrate"
  | "vitamin-d" | "vitamin-k2" | "vitamin-c" | "b6" | "b12" | "b5" | "folate" | "biotin"
  | "omega-3" | "ashwagandha" | "saffron" | "theanine" | "mucuna" | "5-htp"
  | "glycine" | "taurine" | "betaine" | "probiotic" | "fibre" | "collagen" | "astaxanthin"
  | "hyaluronic-acid" | "bacopa" | "citicoline" | "lions-mane" | "phosphatidylserine"
  | "enzymes" | "ginger" | "peppermint" | "tart-cherry" | "piperine" | "shilajit" | "shatavari"
  | "green-coffee" | "gymnema" | "electrolyte-carb" | "premix" | "other";

export type NutrientCategory = "mineral" | "electrolyte" | "vitamin" | "botanical" | "amino" | "fatty-acid" | "probiotic" | "fibre" | "protein" | "enzyme" | "base";

export interface NutrientInfo {
  key: NutrientKey;
  label: string;
  category: NutrientCategory;
  /** Plain-language role in a formula (education, never a product claim). */
  purpose: string;
  /** Where this kind of ingredient usually comes from. */
  source: string;
  /** Unit used when summing across products. */
  unit: "mg" | "mcg" | "IU" | "CFU" | null;
  /** Food sources for the Food First layer. */
  foods?: string[];
  /** Overlap here always routes to "talk to a professional" rather than a plain duplicate note. */
  reviewOnOverlap?: boolean;
}

export const NUTRIENTS: Record<NutrientKey, NutrientInfo> = {
  iron: { key: "iron", label: "Iron", category: "mineral", purpose: "A mineral the body uses to make haemoglobin, which carries oxygen in the blood.", source: "Mineral, here as a chelate bound to glycine", unit: "mg", foods: ["Rajma, chana and other legumes", "Spinach and other greens with a squeeze of lemon", "Jaggery, dates and dried figs", "Ragi and bajra"], reviewOnOverlap: true },
  magnesium: { key: "magnesium", label: "Magnesium", category: "mineral", purpose: "A mineral involved in muscle and nerve function and energy metabolism.", source: "Mineral, usually as a chelate", unit: "mg", foods: ["Pumpkin and sunflower seeds", "Almonds and cashews", "Whole grains", "Leafy greens"] },
  zinc: { key: "zinc", label: "Zinc", category: "mineral", purpose: "A trace mineral used by hundreds of enzymes, including those for skin, hair and immunity.", source: "Mineral, usually as a chelate", unit: "mg", foods: ["Pumpkin seeds", "Chickpeas and lentils", "Dairy", "Whole grains"] },
  calcium: { key: "calcium", label: "Calcium", category: "mineral", purpose: "A mineral that builds and maintains bones and teeth.", source: "Mineral", unit: "mg", foods: ["Curd, paneer and milk", "Ragi", "Sesame seeds", "Leafy greens"] },
  copper: { key: "copper", label: "Copper", category: "mineral", purpose: "A trace mineral that works with iron in the body.", source: "Mineral", unit: "mg", foods: ["Nuts and seeds", "Whole grains", "Legumes"] },
  chromium: { key: "chromium", label: "Chromium", category: "mineral", purpose: "A trace mineral involved in how the body handles carbohydrates.", source: "Mineral, as picolinate", unit: "mcg", foods: ["Whole grains", "Broccoli", "Green beans"] },
  sodium: { key: "sodium", label: "Sodium", category: "electrolyte", purpose: "The main electrolyte lost in sweat.", source: "Salt", unit: "mg", foods: ["Nimbu paani with a pinch of salt", "Buttermilk (chaas) with salt", "Salted lassi"], reviewOnOverlap: true },
  potassium: { key: "potassium", label: "Potassium", category: "electrolyte", purpose: "An electrolyte that works with sodium to balance fluids.", source: "Mineral salt", unit: "mg", foods: ["Coconut water", "Bananas", "Potatoes", "Dal"] },
  chloride: { key: "chloride", label: "Chloride", category: "electrolyte", purpose: "An electrolyte that comes with sodium in salt.", source: "Salt", unit: "mg" },
  citrate: { key: "citrate", label: "Citrate", category: "electrolyte", purpose: "A carrier for minerals in electrolyte mixes.", source: "Citric acid salts", unit: "mg" },
  "vitamin-d": { key: "vitamin-d", label: "Vitamin D3", category: "vitamin", purpose: "A vitamin the body uses with calcium for bones; many people indoors all day get little sun.", source: "Usually lichen or lanolin derived", unit: "IU", foods: ["Sunlight on skin, 15–20 minutes", "Fortified milk", "Mushrooms left in the sun", "Eggs"], reviewOnOverlap: true },
  "vitamin-k2": { key: "vitamin-k2", label: "Vitamin K2", category: "vitamin", purpose: "A vitamin that works alongside vitamin D and calcium.", source: "Fermentation (MK-7)", unit: "mcg", foods: ["Fermented foods", "Cheese"] },
  "vitamin-c": { key: "vitamin-c", label: "Vitamin C", category: "vitamin", purpose: "A vitamin used to make collagen; it also helps the body absorb plant iron.", source: "Ascorbic acid", unit: "mg", foods: ["Amla", "Guava", "Citrus fruit", "Capsicum"] },
  b6: { key: "b6", label: "Vitamin B6", category: "vitamin", purpose: "A B-vitamin used in protein metabolism and nerve function.", source: "Active form P-5-P", unit: "mg", foods: ["Chickpeas", "Bananas", "Potatoes"], reviewOnOverlap: true },
  b12: { key: "b12", label: "Vitamin B12", category: "vitamin", purpose: "A B-vitamin mostly found in animal foods, so vegetarian diets often run low.", source: "Active form methylcobalamin", unit: "mcg", foods: ["Dairy", "Eggs", "Fortified foods"] },
  b5: { key: "b5", label: "Vitamin B5", category: "vitamin", purpose: "A B-vitamin used in energy metabolism.", source: "Pantothenate", unit: "mg" },
  folate: { key: "folate", label: "Folate", category: "vitamin", purpose: "A B-vitamin used in making new cells.", source: "Active form (6S)-5-MTHF", unit: "mcg", foods: ["Leafy greens", "Lentils", "Peanuts"] },
  biotin: { key: "biotin", label: "Biotin", category: "vitamin", purpose: "A B-vitamin used in keratin, the protein hair is made of. High doses can interfere with some lab tests.", source: "Vitamin B7", unit: "mcg", foods: ["Eggs", "Peanuts", "Sweet potato"], reviewOnOverlap: true },
  "omega-3": { key: "omega-3", label: "Omega-3 (EPA/DHA)", category: "fatty-acid", purpose: "Long-chain fats found in fish and algae.", source: "Fish oil or algae", unit: "mg", foods: ["Walnuts and flaxseed (plant omega-3)", "Fatty fish such as mackerel or sardines"] },
  ashwagandha: { key: "ashwagandha", label: "Ashwagandha", category: "botanical", purpose: "An Ayurvedic root extract, here in standardised branded form.", source: "Withania somnifera root", unit: "mg", reviewOnOverlap: true },
  saffron: { key: "saffron", label: "Saffron extract", category: "botanical", purpose: "A standardised extract of saffron stigma.", source: "Crocus sativus", unit: "mg", reviewOnOverlap: true },
  theanine: { key: "theanine", label: "L-Theanine", category: "amino", purpose: "An amino acid found in tea leaves.", source: "Fermentation or tea", unit: "mg", foods: ["Green and black tea"] },
  mucuna: { key: "mucuna", label: "Mucuna (natural L-DOPA)", category: "botanical", purpose: "A bean extract that naturally contains L-DOPA.", source: "Mucuna pruriens seed", unit: "mg", reviewOnOverlap: true },
  "5-htp": { key: "5-htp", label: "5-HTP", category: "amino", purpose: "An amino acid derivative from a seed extract.", source: "Griffonia seed", unit: "mg", reviewOnOverlap: true },
  glycine: { key: "glycine", label: "Glycine", category: "amino", purpose: "A small amino acid often used in evening formulas.", source: "Amino acid", unit: "mg" },
  taurine: { key: "taurine", label: "Taurine", category: "amino", purpose: "An amino acid commonly added to hydration mixes.", source: "Amino acid", unit: "mg" },
  betaine: { key: "betaine", label: "Betaine", category: "amino", purpose: "A compound found in beetroot.", source: "Beet", unit: "mg", foods: ["Beetroot", "Spinach"] },
  probiotic: { key: "probiotic", label: "Live cultures", category: "probiotic", purpose: "Named bacterial strains, counted in CFU.", source: "Fermentation", unit: "CFU", foods: ["Dahi and curd", "Buttermilk", "Idli and dosa batter", "Kanji"] },
  fibre: { key: "fibre", label: "Fibre", category: "fibre", purpose: "Soluble fibres that feed gut bacteria or form a gel in water.", source: "Plant fibre", unit: "mg", foods: ["Dal, rajma and chana", "Oats and whole grains", "Guava, apples and pears with skin", "Vegetables at every meal"] },
  collagen: { key: "collagen", label: "Collagen peptides", category: "protein", purpose: "Protein fragments from collagen.", source: "Bovine (animal-derived)", unit: "mg" },
  astaxanthin: { key: "astaxanthin", label: "Astaxanthin", category: "botanical", purpose: "A red pigment from microalgae.", source: "Haematococcus algae", unit: "mg" },
  "hyaluronic-acid": { key: "hyaluronic-acid", label: "Hyaluronic acid", category: "base", purpose: "A molecule that holds water.", source: "Fermentation", unit: "mg" },
  bacopa: { key: "bacopa", label: "Bacopa (Brahmi)", category: "botanical", purpose: "A standardised Ayurvedic herb extract.", source: "Bacopa monnieri", unit: "mg" },
  citicoline: { key: "citicoline", label: "Citicoline", category: "amino", purpose: "A source of choline.", source: "Fermentation", unit: "mg", foods: ["Eggs", "Soybeans"] },
  "lions-mane": { key: "lions-mane", label: "Lion's Mane", category: "botanical", purpose: "A mushroom extract.", source: "Hericium erinaceus", unit: "mg" },
  phosphatidylserine: { key: "phosphatidylserine", label: "Phosphatidylserine", category: "base", purpose: "A phospholipid.", source: "Sunflower or soy", unit: "mg" },
  enzymes: { key: "enzymes", label: "Digestive enzymes", category: "enzyme", purpose: "Enzymes declared in activity units.", source: "Fermentation", unit: null },
  ginger: { key: "ginger", label: "Ginger", category: "botanical", purpose: "A standardised root extract.", source: "Zingiber officinale", unit: "mg", foods: ["Fresh ginger in chai or food"] },
  peppermint: { key: "peppermint", label: "Peppermint oil", category: "botanical", purpose: "An enteric-coated oil released past the stomach.", source: "Mentha piperita", unit: "mg", foods: ["Pudina in chutney or chaas"] },
  "tart-cherry": { key: "tart-cherry", label: "Tart cherry", category: "botanical", purpose: "A fruit extract.", source: "Montmorency cherry", unit: "mg" },
  piperine: { key: "piperine", label: "Piperine", category: "botanical", purpose: "A black pepper extract used as an absorption aid.", source: "Black pepper", unit: "mg", foods: ["Black pepper"] },
  shilajit: { key: "shilajit", label: "Shilajit", category: "botanical", purpose: "A purified mineral resin, tested for heavy metals.", source: "Himalayan resin", unit: "mg" },
  shatavari: { key: "shatavari", label: "Shatavari", category: "botanical", purpose: "A standardised Ayurvedic root extract.", source: "Asparagus racemosus", unit: "mg" },
  "green-coffee": { key: "green-coffee", label: "Decaf green coffee", category: "botanical", purpose: "A decaffeinated green coffee bean extract.", source: "Coffea", unit: "mg" },
  gymnema: { key: "gymnema", label: "Gymnema", category: "botanical", purpose: "An Ayurvedic leaf extract.", source: "Gymnema sylvestre", unit: "mg" },
  "electrolyte-carb": { key: "electrolyte-carb", label: "Dextrose", category: "base", purpose: "A simple sugar used as a carrier in hydration mixes.", source: "Corn or wheat starch", unit: "mg" },
  premix: { key: "premix", label: "Superbeing Premix", category: "base", purpose: "Our base premix, declared on the label.", source: "Blend", unit: "mg" },
  other: { key: "other", label: "Other", category: "base", purpose: "", source: "", unit: null },
};

/** Ordered: the first match wins, so specific patterns go before general ones. */
const RULES: [RegExp, NutrientKey][] = [
  [/premix/i, "premix"],
  [/sodium butyrate|sodium bicarbonate/i, "other"],
  [/\bcfu\b/i, "probiotic"],
  [/ferrochel|\biron\b/i, "iron"],
  [/magnesium/i, "magnesium"],
  [/zinc/i, "zinc"],
  [/calcium(?! hmb)/i, "calcium"],
  [/copper/i, "copper"],
  [/chromium/i, "chromium"],
  [/sodium/i, "sodium"],
  [/potassium/i, "potassium"],
  [/chloride/i, "chloride"],
  [/citrate/i, "citrate"],
  [/vitamin d3|\bd3\b/i, "vitamin-d"],
  [/k2|mk-7/i, "vitamin-k2"],
  [/vitamin c\b/i, "vitamin-c"],
  [/b6|p-5-p/i, "b6"],
  [/b12|methylcobalamin|cobalamin/i, "b12"],
  [/vitamin b5|pantothen/i, "b5"],
  [/folate|mthf/i, "folate"],
  [/biotin/i, "biotin"],
  [/\bepa\b|\bdha\b|omega|fish oil|meg-3/i, "omega-3"],
  [/ksm-66|ashwagandha|sensoril/i, "ashwagandha"],
  [/affron|saffron|satiereal/i, "saffron"],
  [/theanine/i, "theanine"],
  [/mucuna/i, "mucuna"],
  [/5-htp/i, "5-htp"],
  [/glycine/i, "glycine"],
  [/taurine/i, "taurine"],
  [/betaine/i, "betaine"],
  [/phgg|sunfiber|glucomannan|arabinogalactan|inulin|galactomannan|pgx/i, "fibre"],
  [/collagen|verisol/i, "collagen"],
  [/astaxanthin|astareal/i, "astaxanthin"],
  [/hyaluronic/i, "hyaluronic-acid"],
  [/bacopa|bacognize/i, "bacopa"],
  [/citicoline|cognizin/i, "citicoline"],
  [/lion's mane/i, "lions-mane"],
  [/phosphatidylserine/i, "phosphatidylserine"],
  [/protease|amylase|lipase|lactase|cellulase/i, "enzymes"],
  [/ginger/i, "ginger"],
  [/peppermint/i, "peppermint"],
  [/tart cherry/i, "tart-cherry"],
  [/piperine/i, "piperine"],
  [/shilajit/i, "shilajit"],
  [/shatavari/i, "shatavari"],
  [/svetol|green coffee/i, "green-coffee"],
  [/gymnema/i, "gymnema"],
  [/dextrose/i, "electrolyte-carb"],
];

export function nutrientKeyFor(name: string, dose = ""): NutrientKey {
  const text = `${name} ${dose}`;
  for (const [re, key] of RULES) if (re.test(text)) return key;
  return "other";
}

export interface ParsedDose {
  /** Amount in the nutrient's summing unit, or null when not a summable quantity. */
  amount: number | null;
  unit: string | null;
  /** True when the label states an approximate ("~") or ranged amount. */
  approx: boolean;
  disclosed: boolean;
}

/** "6,000mg" → 6000 mg · "10B CFU" → 1e10 CFU · "~10mg" approx · "1,100–1,300mg" → 1100 approx · "Not disclosed". */
export function parseDose(dose: string): ParsedDose {
  const raw = dose.trim();
  if (!raw || /not disclosed/i.test(raw)) return { amount: null, unit: null, approx: false, disclosed: false };
  const approx = /~|–|→/.test(raw);
  // The last figure in an arrow range ("1,500 → 3,000mg") is the steady-state dose.
  const segment = raw.includes("→") ? raw.split("→").pop()! : raw.split("–")[0];
  const m = segment.replace(/,/g, "").match(/([\d.]+)/);
  const unitMatch = raw.match(/(mcg|mg|IU|CFU|HUT|DU|FIP|ALU|CU|g)\b/i);
  if (!m) return { amount: null, unit: null, approx, disclosed: true };
  let amount = parseFloat(m[1]);
  let unit = (unitMatch?.[1] ?? "").toString();
  // Billions / millions only ever appear on culture counts: "10B CFU", "100M CFU" (case-sensitive).
  const mult = raw.match(/\d\s*([BM])\s*CFU/);
  if (mult?.[1] === "B") amount *= 1e9;
  if (mult?.[1] === "M") amount *= 1e6;
  if (/^g$/i.test(unit)) {
    amount *= 1000;
    unit = "mg";
  }
  if (/^(HUT|DU|FIP|ALU|CU)$/i.test(unit)) return { amount, unit: unit.toUpperCase(), approx, disclosed: true };
  const norm = !unit ? null : /^iu$/i.test(unit) ? "IU" : /^cfu$/i.test(unit) ? "CFU" : unit.toLowerCase();
  return { amount: Number.isFinite(amount) ? amount : null, unit: norm, approx, disclosed: true };
}

export function formatAmount(amount: number, unit: string | null): string {
  if (unit === "CFU") return amount >= 1e9 ? `${+(amount / 1e9).toFixed(1)}B CFU` : `${+(amount / 1e6).toFixed(0)}M CFU`;
  return `${amount.toLocaleString("en-IN", { maximumFractionDigits: 1 })}${unit ?? ""}`;
}

/** Colour per category for ingredient visuals (3D orbit and its 2D list). */
export const CATEGORY_COLOUR: Record<NutrientCategory, string> = {
  mineral: "#b9a37a",
  electrolyte: "#86c3ca",
  vitamin: "#e2be57",
  botanical: "#a7bc8e",
  amino: "#d9946a",
  "fatty-acid": "#e0a23b",
  probiotic: "#e9a9b8",
  fibre: "#cdb994",
  protein: "#b5677f",
  enzyme: "#8f9cc6",
  base: "#c9c4c7",
};

