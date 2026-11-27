/**
 * Information depths for every product page (Module 9): 3 Things to Know, a 15-second summary,
 * 60-second science and full science. Generated from the catalogue so nothing new is claimed:
 * the "what is it" line is always a permitted claim or the tagline (itself a permitted claim).
 */

import { NUTRIENTS } from "./nutrients";
import { TRUTH_BY_SLUG, FLAG_LABEL, REVIEW_FLAGS } from "./graph";

export interface ScienceLayers {
  three: { what: string; how: string; know: string };
  s15: string;
  s60: string[];
  full: { group: string; lines: { name: string; dose: string; purpose: string }[] }[];
  evidenceNote: string;
}

export function scienceFor(slug: string): ScienceLayers | null {
  const n = TRUTH_BY_SLUG[slug];
  if (!n || n.product.status !== "live") return null;
  const p = n.product;
  const review = n.flags.find((f) => REVIEW_FLAGS.includes(f));
  const know = p.frontOfPackNote
    ? `${p.frontOfPackNote}.`
    : review
      ? `${FLAG_LABEL[review]}.`
      : p.allergens.length
        ? `Contains ${p.allergens.join(", ").toLowerCase()}.`
        : n.flags.includes("immunocompromised")
          ? FLAG_LABEL.immunocompromised + "."
          : "Every dose is printed on the label.";
  const lead = n.actives.filter((l) => l.amount != null).slice(0, 2);
  const groups = p.formula.filter((g) => !/^also$/i.test(g.group)).map((g) => g.group.toLowerCase());
  return {
    three: { what: p.claims[0] ?? p.tagline, how: `${p.serve}. ${p.howToTake}`, know },
    s15: `${p.tagline} Built around ${p.keyIngredients.slice(0, 2).join(" and ")}${lead.length ? `, with ${lead.map((l) => `${l.dose} ${l.name.split(/[,(]/)[0].trim()}`).join(" and ")} per day` : ""}.`,
    s60: [
      p.forWho,
      `Inside: ${groups.join(", ")}. ${n.actives.filter((l) => l.disclosed).length} actives, each with its dose on the label.`,
      p.difference,
      `How to take it: ${p.howToTake}`,
      `Good to know: ${know}`,
    ],
    full: p.formula.map((g) => ({
      group: g.group,
      lines: g.items.map((it) => {
        const line = n.lines.find((l) => l.name === it.name);
        return { name: it.name, dose: it.dose, purpose: line ? NUTRIENTS[line.nutrient].purpose : "" };
      }),
    })),
    evidenceNote: n.evidence.note,
  };
}
