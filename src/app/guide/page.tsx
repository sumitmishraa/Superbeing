import type { Metadata } from "next";
import { Suspense } from "react";
import { GuidePage } from "@/features/guide/GuideChat";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({ title: "SuperGuide", description: "Ask about our products, ingredients, doses and routines, in any Indian language.", path: "/guide" });

export default function Page() {
  return (
    <Suspense>
      <GuidePage />
    </Suspense>
  );
}
