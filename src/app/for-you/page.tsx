import type { Metadata } from "next";
import { Suspense } from "react";
import { ForYouView } from "@/features/genui/ForYouView";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({ title: "Made for your moment", description: "Describe your day and get a page built around it.", path: "/for-you" });

export default function Page() {
  return (
    <Suspense>
      <ForYouView />
    </Suspense>
  );
}
