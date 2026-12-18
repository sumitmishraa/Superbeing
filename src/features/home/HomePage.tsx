"use client";

import { useEffect } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { ProductHero } from "./ProductHero";
import { TrustRow } from "./Manifesto";
import { ShopByNeed, HowItWorks, HomeFAQ, FinalCTA } from "./StorySections";
import { Featured } from "./Featured";
import { InsideCapsule } from "./InsideCapsule";
import { HumanExplorer } from "./HumanExplorer";
import { WaysToBuy } from "@/features/subscribe/SubscribeView";
import { BenefitRing } from "./BenefitRing";
import { FactCards, OneVsMany } from "./TrustSections";
import { UniverseBand } from "@/features/universe/UniverseBand";

/**
 * The home page as one conversion story (v6, six capsules):
 * who / what / why (product spotlight) → reassure (delivery, payment, label, subscription) → the
 * problems we solve → shop by need → the range → proof (inside the capsule) → how it works →
 * the 360° explorer → ways to buy (subscribe, bulk) → Superheroes → FAQ → one last call to action.
 * Light and dark bands alternate so no two dark chapters sit together.
 */
export function HomePage() {
  // Images above load late and shift the page; re-measure scroll-triggered animations once they have.
  useEffect(() => {
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 600);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <>
      {/* v8 CRO pass: product first, eleven sections (was sixteen). ProblemStrip duplicated Shop by need;
          InsideCapsule and the routines band live on product pages; Discover and Superheroes moved off home. */}
      <ProductHero />
      <TrustRow />
      <ShopByNeed />
      <Featured />
      {/* v9: story-only sections. Express mode (src/lib/mode.ts) folds this block away; buying sections stay. */}
      <div data-optional>
        <BenefitRing />
        {/* Kept on request (2 Dec): the capsule-opening scroll story and the 360° model. */}
        <InsideCapsule />
        <FactCards />
        <OneVsMany />
        <HumanExplorer />
      </div>
      <HowItWorks />
      {/* v9 two-speed site: the one door from the store to the five worlds. Static SVG, no 3D on home. */}
      <UniverseBand />
      <WaysToBuy />
      <HomeFAQ />
      <FinalCTA />
    </>
  );
}
