import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackRoute } from "@/features/orders/TrackView";
import { privateMeta } from "@/lib/site";

export const metadata: Metadata = privateMeta("Track order", "/track");

export function generateStaticParams() {
  return [{ id: "preview" }];
}

export default function Page() {
  return (
    <Suspense>
      <TrackRoute />
    </Suspense>
  );
}
