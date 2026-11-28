import type { Metadata } from "next";
import { BulkView } from "@/features/bulk/BulkView";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Bulk and business orders",
  description: "Superbeing capsules in bulk for corporate wellness, gyms, clinics, stores and gifting. Volume pricing from 10 bottles per product, with a GST invoice.",
  path: "/bulk",
});

export default function Page() {
  return <BulkView />;
}
