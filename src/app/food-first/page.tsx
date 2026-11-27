import type { Metadata } from "next";
import { Suspense } from "react";
import { FoodFirstView } from "@/features/food/FoodFirstView";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({ title: "Food First", description: "Build today's plate before reaching for a product.", path: "/food-first" });

export default function Page() {
  return (
    <Suspense>
      <FoodFirstView />
    </Suspense>
  );
}
