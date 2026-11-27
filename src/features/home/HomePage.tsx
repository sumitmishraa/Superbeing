"use client";

import { useEffect } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { PackHero } from "./PackHero";
import { TrustRow, Manifesto } from "./Manifesto";
import { LabelXray } from "./LabelXray";
import { NeedWorlds } from "./NeedWorlds";
import { Discover } from "./Discover";
import { IngredientStrip } from "./IngredientStrip";
import { Featured } from "./Featured";
import { LabelBanner } from "./LabelBanner";
import { Counters } from "./Counters";
import { CompareBanner } from "./CompareBanner";
import { RealDays } from "./RealDays";

/**
 * The home page as one conversion story:
 * hook (pack turns, every dose) → reassure (delivery, UPI/COD, label, trial) → choose a need
 * (colour worlds) → browse → why us → help me choose → proof → compare → real days.
 */
export function HomePage() {
  // Images above load late and shift the page; re-measure scroll-triggered animations once they have.
  useEffect(() => {
    const t = window.setTimeout(() => ScrollTrigger.refresh(), 600);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <>
      <PackHero />
      <TrustRow />
      <NeedWorlds />
      <Featured />
      <Manifesto />
      <Discover />
      <LabelXray />
      <IngredientStrip />
      <LabelBanner />
      <Counters />
      <CompareBanner />
      <RealDays />
    </>
  );
}
