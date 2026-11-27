import type { Metadata } from "next";
import { Suspense } from "react";
import { FlowView } from "@/features/flow/FlowView";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({ title: "Build My Flow", description: "Place products into your day from wake to sleep. See moments, overlaps and cost per day.", path: "/flow" });

export default function Page() {
  return (
    <Suspense>
      <FlowView />
    </Suspense>
  );
}
