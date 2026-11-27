import type { Metadata } from "next";
import { Suspense } from "react";
import { TogetherView } from "@/features/stack/TogetherView";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({ title: "Can I take these together?", description: "A label check of shared nutrients, daily totals and the warnings that apply. Not a medical interaction check.", path: "/together" });

export default function Page() {
  return (
    <Suspense>
      <TogetherView />
    </Suspense>
  );
}
