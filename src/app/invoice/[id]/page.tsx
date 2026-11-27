import type { Metadata } from "next";
import { Suspense } from "react";
import { InvoiceRoute } from "@/features/orders/TrackView";
import { privateMeta } from "@/lib/site";

export const metadata: Metadata = privateMeta("Invoice", "/invoice");

export function generateStaticParams() {
  return [{ id: "preview" }];
}

export default function Page() {
  return (
    <Suspense>
      <InvoiceRoute />
    </Suspense>
  );
}
