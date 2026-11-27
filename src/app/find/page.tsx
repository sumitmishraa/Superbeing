import type { Metadata } from "next";
import { Suspense } from "react";
import { FindView } from "@/features/find/FindView";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({ title: "Find my fit", description: "Three taps at most: tell us your goal and get one place to start, Food First ideas, or an honest no-product answer.", path: "/find" });

export default function Page() {
  return (
    <Suspense>
      <FindView />
    </Suspense>
  );
}
