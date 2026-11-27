import type { Metadata } from "next";
import { Suspense } from "react";
import { RefLanding } from "@/features/refer/ReferView";

export const metadata: Metadata = { title: "15% off your first order", robots: { index: false } };

export function generateStaticParams() {
  return [{ code: "preview" }];
}

export default function Page() {
  return (
    <Suspense>
      <RefLanding />
    </Suspense>
  );
}
