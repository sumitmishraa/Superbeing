"use client";

import { useEffect } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { ProductHero } from "./ProductHero";
import { TrustRow, Manifesto } from "./Manifesto";
import { LabelXray } from "./LabelXray";
import { ProblemStrip } from "./ProblemStrip";
import { ShopByNeed, HowItWorks, HomeFAQ, FinalCTA } from "./StorySections";
import { Discover } from "./Discover";
import { IngredientStrip } from "./IngredientStrip";
import { Featured } from "./Featured";
import { RealDays } from "./RealDays";

/**
 * The home page as one conversion story (v5):
 * who / what / why (product spotlight: problem, formula, doses, price) → reassure
 * (delivery, UPI/COD, label, trial) → the problems we solve → shop by need → bestsellers → why us
 * → how it works → proof (label x-ray, ingredients, 360° body explorer, free tools) → real
 * days → FAQ → one last call to action.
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
      <Manifesto />
      <HowItWorks />
      <LabelXray />
      <IngredientStrip />
      <Discover />
      <RealDays />
      <HomeFAQ />
      <FinalCTA />
    </>
  );
}
