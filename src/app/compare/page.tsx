import type { Metadata } from "next";
import { Suspense } from "react";
import { CompareView } from "@/features/compare/CompareView";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({ title: "Compare products", description: "Compare Superbeing products side by side: format, timing, every dose and price per day.", path: "/compare" });

export default function Page() {
  return (
    <Suspense>
      <CompareView />
    </Suspense>
  );
}
