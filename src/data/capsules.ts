/**
 * The v6 launch range: six hybrid-fill capsules, from the CM handoff documents (FINAL v2.1 / v2.2, 23 Nov 2026).
 *
 * Every product is a size-000 clear HPMC (vegetarian) capsule holding a fast-dissolving powder plus two or three
 * colour-coded bead groups, each coated for a different release profile. Two capsules a day, 60 per bottle.
 *
 * Compliance notes for anyone editing:
 * - Release-timing claims ("multi-release", hours) are NOT allowed until three consecutive batches meet the
 *   dissolution targets (CM handoff section 9). Bead roles below are design descriptions, never promises.
 * - ClearTone copy never says tone, fair, lighten or brighten (ASCI). It is an antioxidant and skin-support formula.
 * - MRPs come from the price sheet the team sent on 28 Nov 2026.
 * - Women Monthly Nutrition has no CM document yet, so it keeps its earlier formula and has no bead design.
 */

import type { Product } from "./products";

export type BeadRole = "protected" | "steady" | "extended" | "second-wave";

export interface Bead {
  name: string;
  /** Bead colour coat, as it looks in the capsule. */
  colour: string;
  /** The natural colour used for the coat. */
  colourSource: string;
  pantone?: string;
  role: BeadRole;
  actives: string[];
}

export interface CapsuleDesign {
  /** Actives in the fast-dissolving powder. */
  powder: string[];
  beads: Bead[];
}

export const BEAD_ROLE: Record<BeadRole, { label: string; note: string }> = {
  protected: { label: "Protected bead", note: "A barrier coat keeps these apart from the rest of the fill." },
  steady: { label: "Steady-release bead", note: "A porous coat lets these out gradually." },
  extended: { label: "Extended bead", note: "A thicker coat for the slowest part of the fill." },
  "second-wave": { label: "Second-wave bead", note: "A swelling core and a membrane that opens later." },
};

export const POWDER = { label: "Fast-dissolving powder", colour: "#F1ECE1", pantone: "11-0602 TCX" };

/** Bead coat colours, matched to the CM spec and the Pantone chips in the technology brief. */
export const BEAD_COLOUR = {
  amber: "#E0A94A",
  orange: "#D9702C",
  yellow: "#E8C547",
  beige: "#E4C9A1",
  white: "#F7F5F0",
} as const;

const IRON_BOX =
  "Accidental overdose of iron-containing products is a leading cause of fatal poisoning in children under 6. Keep out of reach of children. Child-resistant closure.";
const ASHWA_LIVER =
  "Contains ashwagandha. Stop use and consult a doctor if you notice signs of liver discomfort (yellowing of skin or eyes, dark urine).";
const PIPERINE = "Contains piperine, which can change how some medicines are absorbed. Consult your doctor if you take regular medication.";
const MEDS =
  "Consult your doctor before use if you take medicines for blood pressure, blood sugar, thyroid, sleep, mood or blood thinning, or have an autoimmune, liver or kidney condition.";
const PREGNANCY = "Not for pregnant or breastfeeding women.";
const IMMUNO = "If you are immunocompromised, consult your doctor before use (contains live cultures).";
const STANDARD = [
  "Health Supplement. Not for medicinal use.",
  "Not to exceed the recommended daily usage.",
  "This is not a substitute for a varied diet.",
];

const CAPSULE = "Vegetarian HPMC capsule, clear shell, no titanium dioxide";
const BOTTLE = { shape: "bottle" as const, serve: "Two capsules a day", packCount: "60 capsules", days: 30 };

type CapsuleProduct = Product & { capsule?: CapsuleDesign };

export const CAPSULE_RANGE: CapsuleProduct[] = [
  {
    code: "M01",
    slug: "super-men-cleartone",
    name: "Super Men ClearTone™",
    line: "men",
    need: "skin",
    status: "live",
    tagline: "Antioxidant support for men's skin, from the inside.",
    forWho: "For men whose skin feels dry, tired or sun-stressed, who want antioxidants at doses printed on the front.",
    claims: [
      "Provides antioxidant support",
      "Contains Setria® L-Glutathione and Pycnogenol®",
      "Supports skin hydration",
    ],
    format: CAPSULE,
    ...BOTTLE,
    howToTake: "One capsule with breakfast and one with dinner, with food.",
    price: 2199,
    diet: "veg",
    allergens: [],
    safety: [
      ...STANDARD,
      "Contains licorice extract and alpha lipoic acid, which may lower blood sugar. Consult your doctor if you take medicine for blood sugar.",
      PIPERINE,
      MEDS,
      IMMUNO,
    ],
    difference:
      "Setria® glutathione and Pycnogenol® with liposomal vitamin C, lycopene and astaxanthin, plus two coated bead groups that keep cysteine and alpha lipoic acid apart from the fast powder.",
    keyIngredients: ["Setria® Glutathione", "Pycnogenol®", "Astaxanthin", "Alpha lipoic acid"],
    formula: [
      {
        group: "Antioxidants",
        items: [
          { name: "Setria® L-Glutathione (reduced)", dose: "300mg" },
          { name: "Pycnogenol® pine bark (≥95% procyanidins)", dose: "75mg" },
          { name: "Alpha lipoic acid", dose: "300mg" },
          { name: "L-Cysteine", dose: "100mg" },
        ],
      },
      {
        group: "Carotenoids",
        items: [
          { name: "Lycopene", dose: "15mg" },
          { name: "Astaxanthin (Haematococcus)", dose: "6mg" },
        ],
      },
      {
        group: "Vitamins and minerals",
        items: [
          { name: "Vitamin C (liposomal)", dose: "160mg" },
          { name: "Niacinamide (vitamin B3)", dose: "18mg" },
          { name: "Zinc bisglycinate (elemental)", dose: "11mg" },
        ],
      },
      {
        group: "Also",
        items: [
          { name: "Licorice extract (≥40% glabridin)", dose: "25mg" },
          { name: "Bacillus subtilis DE111®", dose: "1B CFU" },
          { name: "Piperine", dose: "5mg" },
          { name: "Superbeing Premix SB-01", dose: "50mg" },
        ],
      },
    ],
    capsule: {
      powder: ["Setria® L-Glutathione", "Pycnogenol®", "Vitamin C (liposomal)", "Lycopene", "Astaxanthin", "Zinc", "Niacinamide", "Licorice", "DE111®"],
      beads: [
        { name: "Antioxidant-shield bead", colour: BEAD_COLOUR.amber, colourSource: "Beta-carotene", role: "protected", actives: ["L-Cysteine", "Alpha lipoic acid"] },
        { name: "Night-repair bead", colour: BEAD_COLOUR.orange, colourSource: "Annatto", pantone: "16-1144 TCX", role: "extended", actives: ["Alpha lipoic acid"] },
      ],
    },
  },
  {
    code: "M02",
    slug: "massbuild",
    name: "MassBuild™",
    line: "men",
    need: "muscle",
    status: "live",
    tagline: "Supports muscle strength and overnight recovery.",
    forWho: "For men training hard who want recovery support from tested, standardised extracts, taken before sleep.",
    claims: ["Supports muscle strength and recovery", "Contains KSM-66® Ashwagandha and PrimaVie® Shilajit"],
    format: CAPSULE,
    ...BOTTLE,
    howToTake: "Two capsules together before sleep, after your evening meal.",
    price: 2099,
    diet: "veg",
    allergens: [],
    safety: [...STANDARD, ASHWA_LIVER, PIPERINE, MEDS, IMMUNO],
    difference:
      "KSM-66® ashwagandha and PrimaVie® shilajit, heavy-metal tested lot by lot, with magnesium split across two coated bead groups so it keeps working through the night.",
    keyIngredients: ["KSM-66® Ashwagandha", "PrimaVie® Shilajit", "Magnesium bisglycinate", "Boswellia"],
    formula: [
      {
        group: "Branded core",
        items: [
          { name: "KSM-66® ashwagandha (≥5% withanolides)", dose: "600mg" },
          { name: "PrimaVie® purified shilajit", dose: "500mg" },
          { name: "Boswellia (≥30% AKBA)", dose: "100mg" },
        ],
      },
      {
        group: "Minerals and D3",
        items: [
          { name: "Magnesium bisglycinate (elemental)", dose: "57mg" },
          { name: "Zinc bisglycinate (elemental)", dose: "12mg" },
          { name: "Vitamin D3 (vegan, lichen)", dose: "2,000IU" },
        ],
      },
      {
        group: "Also",
        items: [
          { name: "LactoSpore® B. coagulans", dose: "4B CFU" },
          { name: "Piperine", dose: "5mg" },
          { name: "Superbeing Premix SB-01", dose: "50mg" },
        ],
      },
    ],
    capsule: {
      powder: ["KSM-66® Ashwagandha", "PrimaVie® Shilajit", "Boswellia", "Zinc", "Vitamin D3", "LactoSpore®"],
      beads: [
        { name: "Overnight-recovery bead", colour: BEAD_COLOUR.amber, colourSource: "Beta-carotene", role: "steady", actives: ["Magnesium bisglycinate"] },
        { name: "Late-night bead", colour: BEAD_COLOUR.orange, colourSource: "Annatto", pantone: "16-1144 TCX", role: "extended", actives: ["Magnesium bisglycinate"] },
      ],
    },
  },
  {
    code: "U06",
    slug: "stresscalm-nutrition",
    name: "StressCalm Nutrition™",
    line: "everyone",
    need: "stress",
    status: "live",
    tagline: "Supports stress resilience, calm and restful sleep.",
    forWho: "For days that start wired and stay that way into the evening.",
    claims: [
      "Supports stress resilience and calm",
      "Contains KSM-66® Ashwagandha and affron® Saffron",
      "Contains Suntheanine® L-Theanine",
    ],
    format: CAPSULE,
    ...BOTTLE,
    howToTake: "One capsule with breakfast and one with dinner.",
    price: 1999,
    diet: "veg",
    allergens: [],
    safety: [
      ...STANDARD,
      "May cause drowsiness. Check how you respond before driving or operating machinery.",
      "Contains saffron extract (affron®). If you take antidepressant medication, consult your doctor before use.",
      PREGNANCY,
      ASHWA_LIVER,
      MEDS,
      IMMUNO,
    ],
    difference:
      "KSM-66® and affron® with Suntheanine®, a psychobiotic pair and magnesium. Half the theanine sits in a second-wave bead, so one capsule covers more of the day.",
    keyIngredients: ["KSM-66® Ashwagandha", "affron® Saffron", "Suntheanine®", "Rosell®-52"],
    formula: [
      {
        group: "Adaptogen and mood",
        items: [
          { name: "KSM-66® ashwagandha", dose: "600mg" },
          { name: "affron® saffron (≥3.5% lepticrosalides)", dose: "28mg" },
          { name: "Suntheanine® L-Theanine", dose: "200mg" },
        ],
      },
      {
        group: "Cofactors",
        items: [
          { name: "Magnesium bisglycinate (elemental)", dose: "50mg" },
          { name: "Vitamin C", dose: "130mg" },
          { name: "B-complex (liposomal)", dose: "100mg" },
        ],
      },
      {
        group: "Psychobiotic pair",
        items: [
          { name: "Rosell®-52 L. helveticus", dose: "6B CFU" },
          { name: "Rosell®-175 B. longum", dose: "2B CFU" },
        ],
      },
      { group: "Also", items: [{ name: "Superbeing Premix SB-01", dose: "50mg" }] },
    ],
    capsule: {
      powder: ["KSM-66® Ashwagandha", "affron® Saffron", "Suntheanine® L-Theanine", "B-complex", "Magnesium bisglycinate", "Rosell®-52", "Rosell®-175"],
      beads: [
        { name: "Second-wave bead", colour: BEAD_COLOUR.yellow, colourSource: "Curcumin", role: "second-wave", actives: ["Suntheanine® L-Theanine"] },
        { name: "Steady-calm bead", colour: BEAD_COLOUR.amber, colourSource: "Beta-carotene", role: "steady", actives: ["Vitamin C", "Magnesium bisglycinate"] },
      ],
    },
  },
  {
    code: "U08",
    slug: "indian-vegetarian-complete",
    name: "Indian Vegetarian Complete™",
    line: "everyone",
    need: "foundational",
    status: "live",
    tagline: "Supports nutritional gaps in Indian vegetarian diets.",
    forWho: "For vegetarians who want iron, B12, D3, DHA and zinc covered, with the iron kept away from everything it clashes with.",
    claims: [
      "Supports nutritional gaps in Indian vegetarian diets",
      "Contains Ferrochel® Iron Bisglycinate",
      "Contains life'sDHA® algal DHA, a vegetarian omega-3",
    ],
    format: CAPSULE,
    ...BOTTLE,
    howToTake: "One capsule with breakfast and one with dinner. Keep it two hours apart from chai or coffee.",
    price: 1799,
    diet: "veg",
    allergens: [],
    safety: [
      ...STANDARD,
      IRON_BOX,
      "Suitable for vegetarians: HPMC capsule, algal DHA, vegan D3.",
      MEDS,
      IMMUNO,
    ],
    difference:
      "Iron, B12 and B6 sit in their own protected bead and zinc in a second, so the minerals don't compete in your gut. Algal DHA, vegan D3 and vitamin C complete the plate.",
    keyIngredients: ["Ferrochel® Iron", "life'sDHA®", "Methylcobalamin", "B. longum 1714™"],
    formula: [
      {
        group: "Iron and B-vitamins",
        items: [
          { name: "Ferrochel® iron bisglycinate (elemental)", dose: "18mg" },
          { name: "Methylcobalamin (B12)", dose: "250mcg" },
          { name: "Vitamin B6", dose: "2.5mg" },
        ],
      },
      {
        group: "Omega-3, D3 and C",
        items: [
          { name: "life'sDHA® algal DHA", dose: "175mg" },
          { name: "Vitamin D3 (vegan)", dose: "1,000IU" },
          { name: "Vitamin C (calcium ascorbate)", dose: "80mg" },
        ],
      },
      { group: "Zinc", items: [{ name: "Zinc bisglycinate (elemental)", dose: "10mg" }] },
      {
        group: "Also",
        items: [
          { name: "B. longum 1714™", dose: "5B CFU" },
          { name: "Superbeing Premix SB-01", dose: "25mg" },
        ],
      },
    ],
    capsule: {
      powder: ["life'sDHA® algal DHA", "Vitamin D3", "B. longum 1714™", "Vitamin C"],
      beads: [
        { name: "Iron-B12 bead", colour: BEAD_COLOUR.beige, colourSource: "Light beta-carotene", pantone: "7500 C", role: "protected", actives: ["Ferrochel® iron", "Methylcobalamin (B12)", "Vitamin B6"] },
        { name: "Zinc bead", colour: BEAD_COLOUR.white, colourSource: "Calcium carbonate", role: "second-wave", actives: ["Zinc bisglycinate"] },
        { name: "B12 steady bead", colour: BEAD_COLOUR.orange, colourSource: "Annatto", pantone: "16-1144 TCX", role: "steady", actives: ["Methylcobalamin (B12)"] },
      ],
    },
  },
  {
    code: "W01",
    slug: "hair-root",
    name: "Hair Root 2.0™",
    line: "women",
    need: "hair",
    status: "live",
    tagline: "Supports healthy hair growth and helps reduce hair shedding.",
    forWho: "For women noticing more hair in the brush, especially around stressful months or low iron.",
    claims: [
      "Supports healthy hair growth",
      "Helps reduce hair shedding",
      "Contains KSM-66® Ashwagandha and Ferrochel® Iron",
    ],
    format: CAPSULE,
    ...BOTTLE,
    howToTake: "One capsule with breakfast and one with dinner.",
    price: 1899,
    diet: "veg",
    allergens: [],
    safety: [
      ...STANDARD,
      IRON_BOX,
      "Contains biotin, which can interfere with some lab tests (including thyroid and troponin). Tell your doctor you take it before a blood test.",
      "Contains copper. If you have a copper or iron storage condition, consult your doctor before use.",
      PREGNANCY,
      ASHWA_LIVER,
      MEDS,
      IMMUNO,
    ],
    difference:
      "Works on two common drivers of shedding, stress and iron, with KSM-66® and Ferrochel®. Iron and copper sit in a protected bead, away from the pumpkin seed oil they would otherwise oxidise.",
    keyIngredients: ["KSM-66® Ashwagandha", "Ferrochel® Iron", "Pumpkin seed oil", "Biotin"],
    formula: [
      {
        group: "Stress and iron",
        items: [
          { name: "KSM-66® ashwagandha", dose: "600mg" },
          { name: "Ferrochel® iron bisglycinate (elemental)", dose: "18mg" },
          { name: "Copper bisglycinate (elemental)", dose: "1.5mg" },
        ],
      },
      {
        group: "Hair structure",
        items: [
          { name: "Pumpkin seed oil", dose: "400mg" },
          { name: "Bamboo extract (≥70% silica)", dose: "150mg" },
          { name: "L-Cystine", dose: "100mg" },
          { name: "Zinc bisglycinate (elemental)", dose: "15mg" },
          { name: "Biotin", dose: "5,000mcg" },
        ],
      },
      {
        group: "Also",
        items: [
          { name: "L. plantarum DR7", dose: "10B CFU" },
          { name: "Superbeing Premix SB-01", dose: "50mg" },
        ],
      },
    ],
    capsule: {
      powder: ["KSM-66® Ashwagandha", "Pumpkin seed oil", "Bamboo extract", "L-Cystine", "L. plantarum DR7"],
      beads: [
        { name: "Iron-copper bead", colour: BEAD_COLOUR.beige, colourSource: "Light beta-carotene", pantone: "7500 C", role: "protected", actives: ["Ferrochel® iron", "Copper bisglycinate"] },
        { name: "Keratin bead", colour: BEAD_COLOUR.amber, colourSource: "Beta-carotene", role: "steady", actives: ["Zinc bisglycinate", "Biotin"] },
        { name: "All-day biotin bead", colour: BEAD_COLOUR.orange, colourSource: "Annatto", pantone: "16-1144 TCX", role: "extended", actives: ["Biotin"] },
      ],
    },
  },
  {
    code: "W03",
    slug: "women-monthly-nutrition",
    name: "Women Monthly Nutrition™",
    line: "women",
    need: "womens",
    status: "live",
    tagline: "Supports iron levels and cycle nutrition.",
    forWho: "For women who want iron, magnesium and B6 at doses that mean something, across the whole month.",
    claims: ["Supports iron levels and cycle nutrition"],
    format: CAPSULE,
    ...BOTTLE,
    howToTake: "One capsule with breakfast and one with dinner.",
    price: 2099,
    diet: "veg",
    allergens: [],
    safety: [...STANDARD, IRON_BOX, MEDS, IMMUNO],
    difference:
      "Higher iron, magnesium and active B6 in chelated and active forms, with branded Shatavari and a psychobiotic pair. Cycle nutrition, not a generic women's multi.",
    keyIngredients: ["Ferrochel® Iron", "Shatavari SRI-81®", "Cerebiome®", "Vitamin D3 + K2"],
    formula: [
      { group: "Iron", items: [{ name: "Ferrochel® iron bisglycinate (elemental)", dose: "30mg" }] },
      {
        group: "Cycle nutrients",
        items: [
          { name: "Magnesium bisglycinate (elemental)", dose: "200mg" },
          { name: "Vitamin B6 (P-5-P)", dose: "50mg" },
          { name: "(6S)-5-MTHF folate", dose: "400mcg" },
          { name: "Vitamin C", dose: "80mg" },
        ],
      },
      {
        group: "Bone",
        items: [
          { name: "Vitamin D3", dose: "2,000IU" },
          { name: "Vitamin K2 (MK-7)", dose: "45mcg" },
        ],
      },
      { group: "Botanical", items: [{ name: "Shatavari SRI-81®", dose: "300mg" }] },
      {
        group: "Gut",
        items: [
          { name: "Cerebiome® (Rosell®-52 + 175)", dose: "~3B CFU" },
          { name: "L. reuteri", dose: "100M CFU" },
          { name: "Chicory inulin", dose: "250mg" },
          { name: "Superbeing Premix SB-01", dose: "50mg" },
        ],
      },
    ],
  },
];

export const CAPSULE_SLUGS = new Set(CAPSULE_RANGE.map((p) => p.slug));

/* ---------------- groups for the capsule diagram ---------------- */

const norm = (s: string) =>
  s
    .replace(/[®™]/g, "")
    .replace(/\([^)]*\)/g, " ")
    .toLowerCase();

const tokens = (s: string) => norm(s).split(/[^a-z0-9.-]+/).filter(Boolean);

/** The label dose for an active named in a bead group: every token of the name must be a whole token of the label line. */
export function capsuleDose(p: Product, active: string): string | null {
  const want = tokens(active);
  if (!want.length) return null;
  for (const g of p.formula)
    for (const it of g.items) {
      const have = new Set(tokens(it.name));
      if (want.every((w) => have.has(w))) return it.dose;
    }
  return null;
}

export interface CapsuleGroup {
  key: string;
  name: string;
  /** Short label under the cluster in the diagram. */
  short: string;
  colour: string;
  pantone?: string;
  roleLabel: string;
  note: string;
  colourSource?: string;
  kind: "powder" | "bead";
  actives: { name: string; dose: string | null; shared: boolean }[];
}

/** Powder first, then each bead group, with the label dose next to every active. */
export function capsuleGroups(p: Product & { capsule?: CapsuleDesign }): CapsuleGroup[] {
  const c = p.capsule;
  if (!c) return [];
  const seen = new Map<string, number>();
  for (const a of [...c.powder, ...c.beads.flatMap((b) => b.actives)]) seen.set(norm(a).trim(), (seen.get(norm(a).trim()) ?? 0) + 1);
  const act = (a: string) => ({ name: a, dose: capsuleDose(p, a), shared: (seen.get(norm(a).trim()) ?? 0) > 1 });
  return [
    {
      key: "powder",
      name: POWDER.label,
      short: "Powder",
      colour: POWDER.colour,
      pantone: POWDER.pantone,
      roleLabel: "Dissolves first",
      note: "The bulk of the formula, ready to dissolve as soon as the capsule opens.",
      kind: "powder",
      actives: c.powder.map(act),
    },
    ...c.beads.map((b, i) => ({
      key: `bead-${i}`,
      name: b.name,
      short: BEAD_ROLE[b.role].label.replace(" bead", ""),
      colour: b.colour,
      pantone: b.pantone,
      roleLabel: BEAD_ROLE[b.role].label,
      note: BEAD_ROLE[b.role].note,
      colourSource: b.colourSource,
      kind: "bead" as const,
      actives: b.actives.map(act),
    })),
  ];
}
