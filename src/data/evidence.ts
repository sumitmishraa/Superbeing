/**
 * Evidence library (Truth world, v9). Behind FLAGS.evidenceLibrary, which stays OFF until the science
 * team and counsel approve the wording. Research summaries describe what studies of an INGREDIENT found;
 * they are never claims about a Superbeing product, and product benefit copy still comes only from
 * product.claims. Every finding states its certainty and its limits.
 */

export interface EvidenceItem {
  ingredient: string;
  question: string;
  finding: string;
  certainty: "low" | "low to moderate" | "moderate";
  limits: string;
  refs: { label: string; href: string }[];
}

export const EVIDENCE: EvidenceItem[] = [
  {
    ingredient: "Ashwagandha root extract",
    question: "What have trials measured on perceived stress?",
    finding: "Pooled trials (15 RCTs, 873 adults) report lower perceived-stress scores than placebo, mostly at 240–600 mg of root extract a day for 6–12 weeks.",
    certainty: "low to moderate",
    limits: "Small, short trials, many funded by extract makers. Root only: FSSAI does not permit ashwagandha leaf.",
    refs: [
      { label: "Bashour et al., 2025", href: "https://consensus.app/papers/details/w:335c014f-bdb3-4037-982a-f5ac42f899e0/" },
      { label: "Luitel et al., 2026", href: "https://consensus.app/papers/details/w:f039b09d-1186-4b59-8a03-00f26fb02fb4/" },
    ],
  },
  {
    ingredient: "Ashwagandha root extract",
    question: "What have trials measured alongside strength training?",
    finding: "Reviews report modest differences in strength measures with resistance training; 500–600 mg a day is the best-studied amount.",
    certainty: "low",
    limits: "Few, small trials in young men; results vary.",
    refs: [
      { label: "Lee et al., 2026", href: "https://consensus.app/papers/details/w:4c2d5676-5126-4762-b1ed-8fe9cbe7376f/" },
      { label: "Li et al., 2026", href: "https://consensus.app/papers/details/w:166c5d15-b2ff-4c02-977e-fc4c7d4cd017/" },
    ],
  },
  {
    ingredient: "Biotin",
    question: "Does extra biotin help hair in people who are not short of it?",
    finding: "Reviews find no clear benefit for hair unless biotin intake is low. High doses can distort some blood tests, including thyroid and heart tests.",
    certainty: "moderate",
    limits: "Tell your doctor and lab if you take biotin before a blood test.",
    refs: [
      { label: "Moltó-Balado et al., 2026", href: "https://consensus.app/papers/details/w:b086b2e0-213b-4aa5-b3a7-b35dd320b025/" },
      { label: "Yelich et al., 2024", href: "https://consensus.app/papers/details/w:dba138d2-6ace-4d68-a4de-45f853b6487b/" },
    ],
  },
  {
    ingredient: "Iron",
    question: "What do trials show for tiredness?",
    finding: "In women with low iron stores and normal haemoglobin, trials of iron reported less self-rated tiredness than placebo. Effects were not seen in people with normal iron stores.",
    certainty: "moderate",
    limits: "Trials used 80 mg a day; check iron levels with a doctor before taking iron long term.",
    refs: [
      { label: "Vaucher et al., 2012", href: "https://consensus.app/papers/details/w:319095a5-6624-4e3f-b2ec-a8a607539385/" },
      { label: "Verdon et al., 2003", href: "https://consensus.app/papers/details/w:f575c65f-aa3f-4c55-b0e8-ab18a9e4467b/" },
    ],
  },
  {
    ingredient: "Vitamin B12",
    question: "How common is low B12 in India?",
    finding: "Studies report low B12 in roughly 30% to over 60% of the groups tested, higher among vegetarians.",
    certainty: "moderate",
    limits: "Rates vary by region, diet and test method.",
    refs: [{ label: "Rawat et al., 2026", href: "https://consensus.app/papers/details/w:2c8b3899-2d1a-4800-9488-1ffc9b66dc4e/" }],
  },
  {
    ingredient: "Glutathione",
    question: "What do skin studies show?",
    finding: "Results on skin appearance are inconsistent across small trials.",
    certainty: "low",
    limits: "We make no skin-colour claims, and FSSAI and ASCI rules do not allow them.",
    refs: [
      { label: "Sarkar et al., 2024", href: "https://consensus.app/papers/details/w:df0964e6-57b0-4607-9080-9d3bb38e82a3/" },
      { label: "Dilokthornsakul et al., 2019", href: "https://consensus.app/papers/details/w:a514122f-f029-40ac-99b5-14c3f5e2b7a9/" },
    ],
  },
];
