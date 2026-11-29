import type { Metadata } from "next";
import { pageMeta } from "@/lib/site";
import { JsonLd, faqLd } from "@/lib/jsonld";
import { CompareTable } from "@/features/range/CompareTable";
import { RangeFaq } from "@/features/range/RangeFaq";
import { RANGE_FAQ } from "@/features/range/faq";
import { PageHeader } from "@/components/sb/PageHeader";

export const metadata: Metadata = pageMeta({
  title: "The Range",
  description: "Every Superbeing formula side by side: format, serve, actives, veg mark and price. Plus answers to common questions.",
  path: "/the-range",
});

export default function RangePage() {
  return (
    <>
      <JsonLd data={faqLd(RANGE_FAQ.flatMap((g) => g.items))} />
      <PageHeader
        titleAs="p"
        crumbs={[{ href: "/", label: "Home" }, { label: "The Range" }]}
        title="The Range"
        lead="Every Superbeing formula side by side: format, serve, actives, veg mark and price. Plus answers to common questions."
      />
      <CompareTable />
      <RangeFaq />
    </>
  );
}
