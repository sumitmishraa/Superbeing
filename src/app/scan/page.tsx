import type { Metadata } from "next";
import { Suspense } from "react";
import { ScanView } from "@/features/stack/ScanView";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({ title: "Scan My Stack", description: "Scan or type the supplements you already take. See overlap, duplicates and what to finish first.", path: "/scan" });

export default function Page() {
  return (
    <Suspense>
      <ScanView />
    </Suspense>
  );
}
