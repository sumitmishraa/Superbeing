"use client";

import { useEffect } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { ProductHero } from "./ProductHero";
import { TrustRow } from "./Manifesto";
import { InsideCapsule } from "./InsideCapsule";
import { ProblemStrip } from "./ProblemStrip";
import { ShopByNeed, HowItWorks, HomeFAQ, FinalCTA } from "./StorySections";
import { Discover } from "./Discover";
import { Featured } from "./Featured";
import { WaysToBuy } from "@/features/subscribe/SubscribeView";
import { SuperheroBand } from "@/features/superhero/SuperheroView";
import { RoutinesBand } from "@/features/routines/RoutinesBand";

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
      <ProductHero />
      <TrustRow />
      <ProblemStrip />
      <ShopByNeed />
      <Featured />
      <InsideCapsule />
      <HowItWorks />
      <RoutinesBand />
      <Discover />
      <WaysToBuy />
      <SuperheroBand />
      <HomeFAQ />
      <FinalCTA />
    </>
  );
}
