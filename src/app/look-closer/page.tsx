import { Suspense } from "react";
import { LookCloserView } from "@/features/product/LookCloserView";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta({
  title: "Look closer",
  description: "Every Superbeing pack from five angles: front, back, inside, taken apart, and in use.",
  path: "/look-closer",
});

/** Reads ?p=<slug>&angle=<id> on the client inside Suspense (Next 16, cacheComponents). */
export default function Page() {
  return (
    <Suspense>
      <LookCloserView />
    </Suspense>
  );
}
