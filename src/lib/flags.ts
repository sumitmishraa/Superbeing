/**
 * Feature flags. Anything blocked by the compliance check stays built but switched off here, so
 * turning it on is a reviewed one-line change once counsel clears it.
 */
export const FLAGS = {
  /** GLP Arc™ world, goal and SKUs (U16–U18). Blocked: GLP-linked naming pending regulatory opinion. */
  glpArc: false,
  /** Verified-purchase reviews. On, but the list starts empty: no seeded or invented reviews. */
  verifiedReviews: true,
  /** Creator content on product pages. Off until creator disclosures are wired to ASCI rules. */
  creatorContent: false,
  /** P1 previews (Today, worlds, generative UI) are shown with a "preview" marker. */
  p1Previews: true,
  /** v9 evidence library (/evidence): ingredient research summaries. Off until the science team and counsel approve the wording. */
  evidenceLibrary: false,
} as const;

export type FlagName = keyof typeof FLAGS;
