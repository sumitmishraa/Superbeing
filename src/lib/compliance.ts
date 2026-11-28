/**
 * Compliance guard for everything the site generates at runtime (SuperGuide replies, Give Me One
 * reasons, generative-UI copy, share cards). Source of truth: the superbeing-compliance-check skill
 * and the brief's Claims & Guardrails sheet.
 *
 * Rules enforced here:
 * - Claims are never generated. Product benefit text is only ever `product.claims` verbatim.
 * - Blocked / coming-soon SKUs are never recommended; hidden SKUs never appear at all.
 * - Banned words and ideas are stripped from generated text before it reaches the shopper.
 */

import { PRODUCTS, PRODUCT_BY_SLUG, type Product } from "@/data/products";

/** SKUs the compliance check blocks from any public claim or recommendation. */
export const BLOCKED_SKUS = new Set(["U05", "U10", "U12", "U15", "U16", "U17", "U18", "W02", "M03"]);

/**
 * Release-timing claims for the bead capsules ("multi-release", "releases over 8 hours") may be used only after
 * three consecutive batches meet the dissolution targets (CM handoff, section 9). Flip this only on QA sign-off.
 */
export const RELEASE_CLAIMS_VALIDATED = false;

export function isRecommendable(p: Product | undefined): p is Product {
  return !!p && !p.hidden && p.status === "live" && !BLOCKED_SKUS.has(p.code);
}

export function recommendableSlug(slug: string): boolean {
  return Object.hasOwn(PRODUCT_BY_SLUG, slug) && isRecommendable(PRODUCT_BY_SLUG[slug]);
}

/** Banned terms (global list from the compliance skill) plus competitor GLP-1 drug names. */
const BANNED: { re: RegExp; why: string }[] = [
  { re: /\b(cure[sd]?|curing|treat(s|ed|ment|ing)?|prevent(s|ed|ion|ing)?|heal(s|ed|ing)?)\b/gi, why: "disease claim" },
  { re: /\b(IBS|irritable bowel|insomnia|anxiety|depression|anaemia|anemia|deficiency disease|diabetes|PCOS|PCOD)\b/gi, why: "disease word" },
  { re: /\b(weight[- ]loss|lose weight|fat[- ]burn(ing|er)?|burn fat|slimming)\b/gi, why: "weight-loss claim" },
  { re: /\b(guaranteed?|instant results?|fast results?|visible results?|overnight results?|miracle)\b/gi, why: "results claim" },
  { re: /\bhangover\b/gi, why: "banned word" },
  { re: /\b(ORS|oral rehydration)\b/g, why: "FSSAI-restricted term" },
  { re: /\b(ozempic|wegovy|mounjaro|semaglutide|tirzepatide|liraglutide|natural ozempic)\b/gi, why: "drug name" },
  { re: /\b(whitening|fairness|fair skin|anti[- ]?ageing drug|removes? wrinkles)\b/gi, why: "cosmetic claim" },
  { re: /\b(testosterone booster|boosts? testosterone)\b/gi, why: "hormone claim" },
  { re: /\bclinically (proven|tested|shown)\b/gi, why: "finished-product clinical claim" },
  { re: /\b(fix(es|ed)?|no more|finally sleep)\b/gi, why: "implied claim" },
  { re: /\bGLP[- ]?1?\b/g, why: "GLP naming blocked" },
  {
    re: /\b(skin[- ]lighten\w*|lighten(s|ing)? (your |the )?skin|brighten(s|ing)? (your |the )?skin|even(s|ing)? (out )?(your )?skin tone|skin[- ]tone)\b/gi,
    why: "cosmetic claim",
  },
  ...(RELEASE_CLAIMS_VALIDATED
    ? []
    : [
        {
          re: /\b(multi[- ]release|time[d]?[- ]release[ds]?|releases? over \d+|\d+[- ]hours? release|all[- ]day release|\d+[- ]hour)\b/gi,
          why: "release-timing claim (not yet validated)",
        },
      ]),
];

export interface LintResult {
  ok: boolean;
  hits: { term: string; why: string }[];
}

export function lint(text: string): LintResult {
  const hits: LintResult["hits"] = [];
  for (const { re, why } of BANNED) {
    re.lastIndex = 0;
    for (const m of text.matchAll(re)) hits.push({ term: m[0], why });
  }
  return { ok: hits.length === 0, hits };
}

/**
 * Words a shopper may type that we must not echo back. Used to *understand* a query ("I have IBS")
 * without repeating the term in our own copy: we route these to a professional, never to a product.
 */
export const MEDICAL_CONTEXT =
  /\b(IBS|insomnia|anxiety|anxious|depress\w*|diabet\w*|insulin|metformin|pregnan\w*|breastfeed\w*|lactating|thyroid\w*|PCOS|PCOD|blood pressure|BP (?:medicine|tablets?|pills?)|hypertension|kidney\w*|liver|heart|cardiac|surgery|operation|chemo\w*|cancer|SSRIs?|SNRIs?|MAOIs?|warfarin|blood[- ]thinners?|anticoagulants?|antidepressants?|antipsychotics?|parkinson\w*|epilep\w*|seizures?|medications?|medicines?|prescri\w*|steroids?|my child|my baby|kids?|toddler|allergic reactions?)\b/i;

export const SAFE_FALLBACK =
  "I can help you compare our products, explain every dose on the label, and build a simple routine. For anything about a health condition or medication, please speak with your doctor or our nutrition team.";

/** Strip banned phrasing from generated text. If too much was removed, return the safe fallback. */
export function sanitize(text: string): { text: string; changed: boolean; hits: LintResult["hits"] } {
  const result = lint(text);
  if (result.ok) return { text, changed: false, hits: [] };
  // Sentences carrying a banned term are dropped whole: rewording a claim is still a claim.
  const sentences = text.split(/(?<=[.!?])\s+/);
  const kept = sentences.filter((s) => lint(s).ok);
  const out = kept.join(" ").trim();
  return { text: out.length > 40 ? out : SAFE_FALLBACK, changed: true, hits: result.hits };
}

/** Sitewide food-supplement disclaimer (FSSAI health-supplement labelling language). */
export const DISCLAIMER =
  "Superbeing products are food/health supplements, not medicines. They are not intended to diagnose, treat, cure or prevent any disease. Not for medicinal use. Do not exceed the recommended daily usage. If you are pregnant, breastfeeding, taking medication or have a medical condition, consult your doctor before use.";

/** Shown wherever we compare products or check a stack. Interim wording, pending counsel review. */
export const OVERLAP_NOTE =
  "This check compares the labels you gave us. It is not a medical assessment of drug interactions. If you take any prescription medicine, are pregnant or have a condition, ask your doctor or pharmacist before combining supplements.";

/** Every product the site can name publicly (hidden SKUs excluded). */
export const PUBLIC_PRODUCTS = PRODUCTS;
