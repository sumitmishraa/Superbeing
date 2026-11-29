/**
 * Paid-traffic landing pages, one per ad angle (/lp/<slug>). The ad and the page must match on
 * persona, offer and angle, and the page follows advertorial order: hook in the ad's own words,
 * problem, how the formula is built, objections, proof matched to the claim, risk reversal, CTA.
 *
 * Copy rules (FSSAI / ASCI), checked by landing.test.ts through lint() in lib/compliance:
 * - Benefits only ever restate the product's own `claims` or `tagline`. Persona and problem copy
 *   describe the shopper's day, never a condition, a result, a timeline or a number we can't show.
 * - Bead roles are described as design ("protected bead", "steady-release bead"), never as timing.
 * - ClearTone never mentions tone, fair, lighten or brighten.
 * - proofPoints are checkable facts only: label doses, branded ingredients, capsule, manufacturer, pack.
 * How to add an angle: docs/LANDING-PAGES.md.
 */

import type { Product } from "./products";

export type LandingCta = "routine" | "product";

export interface LandingEntry {
  /** URL segment: /lp/<slug>. */
  slug: string;
  /** Product slug from src/data/capsules.ts. */
  product: string;
  /** The ad angle this page answers, for the team (not shown). */
  angle: string;
  /** Who the ad targets, for the team (not shown). */
  persona: string;
  /** H1, in the ad's exact words. */
  hook: string;
  subhook: string;
  /** Two or three short paragraphs about the shopper's day. */
  problem: string[];
  /** How the formula is built, from the product data. */
  mechanism: string;
  objections: { q: string; a: string }[];
  /** Real, checkable facts only. */
  proofPoints: string[];
  /** Exact label line names (product.formula items) whose doses back the hook. */
  keyActives: string[];
  /** Lead offer: the product's routine (two products, 10% off) or the product alone. */
  cta: LandingCta;
}

const FSSAI = "Made by an FSSAI Central-licensed manufacturer";
const HPMC = "Vegetarian HPMC capsule, clear shell, no titanium dioxide";
const PACK = "60 capsules, 30 days at two a day";
const LABEL = "Every active printed on the label with its dose per day";

export const LANDINGS: LandingEntry[] = [
  {
    slug: "hair-shedding",
    product: "hair-root",
    angle: "Hair shedding after stressful months",
    persona: "Women 25 to 40 who see more hair on the comb, in the drain and on the pillow, often after a heavy stretch at work or at home.",
    hook: "More hair on your comb than last month?",
    subhook:
      "Hair Root 2.0 supports healthy hair growth and helps reduce hair shedding, with KSM-66® ashwagandha and Ferrochel® iron. Two capsules a day, every dose printed on the label.",
    problem: [
      "It starts small. A few extra strands after your Sunday oil massage, a clump in the bathroom drain after a head bath, hair on your dupatta by evening. You start tying it up so you don't have to look.",
      "Then come the deadline weeks, a wedding in the family, months of rushed lunches at your desk. Stress and iron are two common drivers of shedding, and most of us are carrying both without noticing.",
      "Shampoos and oils work on the outside. Hair Root 2.0 is the inside half: one capsule with breakfast, one with dinner.",
    ],
    mechanism:
      "Hair Root 2.0 works on two common drivers of shedding, stress and iron, with KSM-66® ashwagandha and Ferrochel® iron bisglycinate. Iron and copper sit in their own protected bead, kept away from the pumpkin seed oil they would otherwise oxidise. Zinc and biotin sit in a steady-release bead, more biotin in an extended bead, and the rest, including bamboo silica and L-cystine, is in a fast-dissolving powder.",
    objections: [
      {
        q: "I already eat well. Do I need this?",
        a: "Maybe not. If your plate has enough iron, protein and greens every day, start there. Hair Root 2.0 is for the months when it doesn't, or when stress is running high. It is a supplement, not a substitute for a varied diet.",
      },
      {
        q: "How long should I take it?",
        a: "Each bottle lasts 30 days at two capsules a day. Hair grows slowly and everyone is different, so we don't promise a timeline. Take it daily with food, alongside a varied diet.",
      },
      {
        q: "Will it affect a blood test?",
        a: "It contains biotin, which can interfere with some lab tests, including thyroid tests. Tell your doctor you take it before a blood test. If you take regular medicines, ask your doctor before you start.",
      },
      {
        q: "Can I take it while pregnant or breastfeeding?",
        a: "No. Hair Root 2.0 contains ashwagandha and is not for pregnant or breastfeeding women.",
      },
    ],
    proofPoints: [
      "KSM-66® ashwagandha and Ferrochel® iron bisglycinate, named on the label",
      LABEL,
      "Iron and copper in their own protected bead, away from the pumpkin seed oil",
      "A fast-dissolving powder plus three colour-coded bead groups",
      HPMC,
      FSSAI,
      PACK,
    ],
    keyActives: ["KSM-66® ashwagandha", "Ferrochel® iron bisglycinate (elemental)", "Biotin", "Pumpkin seed oil", "Zinc bisglycinate (elemental)"],
    cta: "product",
  },
  {
    slug: "training-recovery",
    product: "massbuild",
    angle: "Training hard, recovering slowly",
    persona: "Men 22 to 40 who lift four or five days a week, usually after work, and still feel the last session when the next one starts.",
    hook: "Training hard and recovering slowly?",
    subhook:
      "MassBuild supports muscle strength and recovery, with KSM-66® Ashwagandha and PrimaVie® Shilajit. Two capsules before sleep, every dose printed on the label.",
    problem: [
      "You reach the gym at 7 after a full day at the office, push through the session, eat dinner late and are in bed by midnight. Next morning the metro station stairs remind you it was leg day.",
      "Protein shake, sorted. Creatine, maybe. Recovery happens overnight, and that is the part of the day most routines leave out.",
      "If you have looked at shilajit before, you have seen resin in unmarked jars with no dose anywhere. You want to know exactly what you are taking, and that it has been tested.",
    ],
    mechanism:
      "MassBuild pairs KSM-66® ashwagandha with PrimaVie® purified shilajit, heavy-metal tested lot by lot, and boswellia. Magnesium bisglycinate is split across two coated bead groups, a steady-release bead and an extended bead, so it is not all in the fast-dissolving powder. Zinc, vegan D3 and LactoSpore® complete the formula. You take both capsules together before sleep.",
    objections: [
      {
        q: "Is this a hormone product?",
        a: "No. MassBuild is a health supplement that supports muscle strength and recovery. It makes no hormone claims.",
      },
      {
        q: "Do I take it before or after the gym?",
        a: "Neither. Two capsules together before sleep, after your evening meal, whatever time you train.",
      },
      {
        q: "Is the shilajit tested?",
        a: "Yes. PrimaVie® is a purified, branded shilajit, heavy-metal tested lot by lot, and its dose is printed on the label.",
      },
      {
        q: "Can I take it with my protein and creatine?",
        a: "MassBuild has no protein or creatine in it. It contains ashwagandha and piperine, so if you take regular medicines, ask your doctor before you start.",
      },
    ],
    proofPoints: [
      "KSM-66® ashwagandha and PrimaVie® purified shilajit, named on the label",
      "Shilajit heavy-metal tested lot by lot",
      LABEL,
      "Magnesium split across a steady-release bead and an extended bead",
      HPMC,
      FSSAI,
      PACK,
    ],
    keyActives: [
      "KSM-66® ashwagandha (≥5% withanolides)",
      "PrimaVie® purified shilajit",
      "Magnesium bisglycinate (elemental)",
      "Boswellia (≥30% AKBA)",
      "Vitamin D3 (vegan, lichen)",
    ],
    cta: "routine",
  },
  {
    slug: "wired-and-tired",
    product: "stresscalm-nutrition",
    angle: "Wired all day, still switched on at night",
    persona: "Working adults 25 to 45 whose day starts with notifications before chai and who still feel switched on at 11 at night.",
    hook: "Wired all day, and still switched on at night?",
    subhook:
      "StressCalm Nutrition supports stress resilience, calm and restful sleep, with KSM-66® Ashwagandha, affron® Saffron and Suntheanine® L-Theanine. One capsule with breakfast, one with dinner.",
    problem: [
      "Your phone is the first thing you see. Standup at 9:30, back-to-back calls until lunch, a cab home crawling through traffic, and the work group still pinging while dinner goes cold.",
      "By night you are tired, but your head is still running tomorrow's list. You scroll, you watch one more episode, and the next day starts the same way.",
      "You are not looking for something to switch you off. You want a steadier day, and doses you can read on the label.",
    ],
    mechanism:
      "StressCalm Nutrition combines KSM-66® ashwagandha and affron® saffron with Suntheanine® L-theanine, magnesium bisglycinate, B-complex and a psychobiotic pair, Rosell®-52 and Rosell®-175. Half the theanine sits in a second-wave bead and vitamin C with magnesium sits in a steady-release bead, so not everything is in the fast-dissolving powder.",
    objections: [
      {
        q: "Will it make me sleepy at work?",
        a: "It may cause drowsiness in some people. Check how you respond before driving or operating machinery. The usual routine is one capsule with breakfast and one with dinner.",
      },
      {
        q: "I take medicine for sleep or mood. Can I take it?",
        a: "Ask your doctor first. It contains affron® saffron and KSM-66® ashwagandha, so if you take antidepressant medication or medicines for sleep, mood or blood pressure, your doctor should check before you start.",
      },
      {
        q: "How is this different from plain ashwagandha?",
        a: "Plain ashwagandha is one ingredient. StressCalm Nutrition adds affron® saffron, Suntheanine® L-theanine, magnesium, B-complex and two Rosell® probiotic strains, each at the dose on the label.",
      },
      {
        q: "Can I take it while pregnant?",
        a: "No. StressCalm Nutrition is not for pregnant or breastfeeding women.",
      },
    ],
    proofPoints: [
      "KSM-66®, affron® and Suntheanine®, three branded ingredients named on the label",
      "Probiotic strains named and counted in CFU",
      LABEL,
      "Half the theanine in a second-wave bead",
      HPMC,
      FSSAI,
      PACK,
    ],
    keyActives: [
      "KSM-66® ashwagandha",
      "affron® saffron (≥3.5% lepticrosalides)",
      "Suntheanine® L-Theanine",
      "Magnesium bisglycinate (elemental)",
      "Rosell®-52 L. helveticus",
    ],
    cta: "routine",
  },
  {
    slug: "vegetarian-gaps",
    product: "indian-vegetarian-complete",
    angle: "Gaps in a vegetarian plate",
    persona: "Vegetarians 22 to 45 who eat dal, roti, sabzi and curd most days and know their plate is light on B12, iron, D3 and omega-3.",
    hook: "A vegetarian plate, with gaps you can name?",
    subhook:
      "Indian Vegetarian Complete supports nutritional gaps in Indian vegetarian diets: Ferrochel® iron, B12, vegan D3, zinc and life'sDHA® algal DHA, in two capsules a day.",
    problem: [
      "Poha for breakfast, dal-chawal at lunch, roti-sabzi at night, chai in between. It is good food. It is also light on B12, which comes mostly from animal foods, and on DHA if you never eat fish.",
      "Office hours indoors mean little sun on your skin, and the chai you love often sits right next to the iron on your plate.",
      "A one-tablet multi puts every mineral in together. You want iron covered, with it kept away from what it clashes with.",
    ],
    mechanism:
      "Iron, B12 and B6 sit in their own protected bead and zinc sits in a second bead, so the minerals don't compete in your gut. A third bead holds more B12 in a steady-release coat. Algal DHA, vegan D3, vitamin C and B. longum 1714™ are in the fast-dissolving powder.",
    objections: [
      {
        q: "Is the DHA really vegetarian?",
        a: "Yes. life'sDHA® is made from algae, not fish. The D3 is vegan and the capsule shell is HPMC, a plant cellulose.",
      },
      {
        q: "Can I take it with my chai?",
        a: "Keep it two hours apart from chai or coffee. Take one capsule with breakfast and one with dinner.",
      },
      {
        q: "I eat eggs sometimes. Is it still for me?",
        a: "Yes. It is built for a mostly vegetarian Indian plate. If you eat eggs or fish often, your gaps may be smaller, so check the label against what you eat.",
      },
      {
        q: "I have kids at home. Anything to know?",
        a: "Keep it out of their reach. Accidental overdose of iron-containing products is a leading cause of fatal poisoning in children under 6, so the bottle has a child-resistant closure.",
      },
    ],
    proofPoints: [
      "Ferrochel® iron bisglycinate and life'sDHA® algal DHA, named on the label",
      "B12 as methylcobalamin, D3 from a vegan source",
      LABEL,
      "Iron in its own protected bead, zinc in another",
      HPMC,
      FSSAI,
      PACK,
    ],
    keyActives: [
      "Ferrochel® iron bisglycinate (elemental)",
      "Methylcobalamin (B12)",
      "life'sDHA® algal DHA",
      "Vitamin D3 (vegan)",
      "Zinc bisglycinate (elemental)",
    ],
    cta: "routine",
  },
  {
    slug: "men-skin",
    product: "super-men-cleartone",
    angle: "Men's skin that feels dry and sun-stressed",
    persona: "Men 25 to 40 who ride to work through dust and sun, sit in office AC all day, and whose skin feels tight and dry by evening.",
    hook: "Skin that feels dry, tired or sun-stressed?",
    subhook:
      "Super Men ClearTone provides antioxidant support and supports skin hydration, with Setria® L-Glutathione and Pycnogenol®. One capsule with breakfast, one with dinner.",
    problem: [
      "Forty minutes on the bike through traffic and dust, the whole day in office AC, then a Sunday cricket match in the afternoon sun. By evening your face feels tight and dry.",
      "Face wash and moisturiser help on the outside. Nobody told you men's skin might want anything from the inside.",
      "You want something made for men, with every dose printed on the pack, not a vague blend.",
    ],
    mechanism:
      "ClearTone combines Setria® L-glutathione and Pycnogenol® pine bark with liposomal vitamin C, lycopene and astaxanthin. L-cysteine and alpha lipoic acid sit in a protected bead and more alpha lipoic acid in an extended bead, so they are kept apart from the fast-dissolving powder.",
    objections: [
      {
        q: "What does it actually do?",
        a: "It provides antioxidant support and supports skin hydration. That is what we claim, and nothing beyond it.",
      },
      {
        q: "Glutathione is everywhere. Why Setria®?",
        a: "Setria® is a branded, reduced form of L-glutathione. The label names it and gives the dose, so you know exactly what you are taking.",
      },
      {
        q: "I take medicine for blood sugar.",
        a: "Ask your doctor first. ClearTone contains licorice extract and alpha lipoic acid, which may lower blood sugar, and piperine, which can change how some medicines are absorbed.",
      },
      {
        q: "Do I still need sunscreen?",
        a: "Yes. ClearTone is a supplement, not a sunscreen. Keep your sunscreen and moisturiser.",
      },
    ],
    proofPoints: [
      "Setria® L-Glutathione and Pycnogenol®, named on the label",
      LABEL,
      "Cysteine and alpha lipoic acid in a protected bead",
      "A fast-dissolving powder plus two colour-coded bead groups",
      HPMC,
      FSSAI,
      PACK,
    ],
    keyActives: [
      "Setria® L-Glutathione (reduced)",
      "Pycnogenol® pine bark (≥95% procyanidins)",
      "Vitamin C (liposomal)",
      "Astaxanthin (Haematococcus)",
      "Lycopene",
    ],
    cta: "product",
  },
  {
    slug: "monthly-iron",
    product: "women-monthly-nutrition",
    angle: "Iron and nutrition across the cycle",
    persona: "Women 22 to 40 who try to eat for iron, find generic women's multis vague, and want doses that mean something.",
    hook: "Iron and nutrition, across your whole cycle?",
    subhook:
      "Women Monthly Nutrition supports iron levels and cycle nutrition, with Ferrochel® iron, magnesium, active B6 and folate. Two capsules a day, every dose printed on the label.",
    problem: [
      "Every month there are a few days when the office stairs feel longer and the evening walk gets skipped. You push through anyway, because the house, the job and everyone else don't stop.",
      "You know iron matters, so you try to add more greens, jaggery and dal. Between packing tiffins and late meetings, some days it just doesn't happen.",
      "A generic women's multi spreads small amounts across everything. You want iron, magnesium and B6 at doses that mean something, across the whole month.",
    ],
    mechanism:
      "Women Monthly Nutrition carries higher iron, magnesium and active B6 in chelated and active forms: Ferrochel® iron bisglycinate, magnesium bisglycinate and P-5-P. Shatavari SRI-81®, vitamin D3 with K2, folate as (6S)-5-MTHF and the Cerebiome® psychobiotic pair complete it. Cycle nutrition, not a generic women's multi.",
    objections: [
      {
        q: "Is it only for my period days?",
        a: "No. Take one capsule with breakfast and one with dinner every day. One bottle lasts 30 days.",
      },
      {
        q: "How much iron is in it?",
        a: "The label lists it as elemental iron from Ferrochel® iron bisglycinate. If you already take another iron supplement, or have been told to watch your iron, ask your doctor first.",
      },
      {
        q: "Can I take it with Hair Root 2.0?",
        a: "Both contain Ferrochel® iron, so taking them together adds up the iron. Check the combined amount with your doctor before taking both.",
      },
      {
        q: "Is it vegetarian?",
        a: "Yes. It comes in a vegetarian HPMC capsule.",
      },
    ],
    proofPoints: [
      "Ferrochel® iron bisglycinate, Shatavari SRI-81® and Cerebiome®, named on the label",
      "Folate as (6S)-5-MTHF and B6 as P-5-P",
      LABEL,
      HPMC,
      FSSAI,
      PACK,
    ],
    keyActives: [
      "Ferrochel® iron bisglycinate (elemental)",
      "Magnesium bisglycinate (elemental)",
      "Vitamin B6 (P-5-P)",
      "(6S)-5-MTHF folate",
      "Shatavari SRI-81®",
    ],
    cta: "product",
  },
];

export const LANDING_BY_SLUG = Object.fromEntries(LANDINGS.map((l) => [l.slug, l])) as Record<string, LandingEntry>;

export function landingFor(slug: string): LandingEntry | undefined {
  return Object.hasOwn(LANDING_BY_SLUG, slug) ? LANDING_BY_SLUG[slug] : undefined;
}

/** The label line for each key active, with its printed dose. Lines missing from the label are dropped. */
export function keyDoses(entry: LandingEntry, p: Product): { name: string; dose: string }[] {
  const lines = p.formula.flatMap((g) => g.items);
  return entry.keyActives.flatMap((name) => lines.filter((it) => it.name === name).slice(0, 1));
}

/** Every string a shopper can read on a landing page, for the compliance test. */
export function landingCopy(entry: LandingEntry): string[] {
  return [entry.hook, entry.subhook, ...entry.problem, entry.mechanism, ...entry.objections.flatMap((o) => [o.q, o.a]), ...entry.proofPoints];
}
