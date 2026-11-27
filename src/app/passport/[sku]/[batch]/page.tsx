import type { Metadata } from "next";
import { Suspense } from "react";
import { BATCHES } from "@/data/truth/operations";
import { PassportView } from "@/features/passport/PassportView";

export const metadata: Metadata = { title: "Product passport", robots: { index: false } };

export function generateStaticParams() {
  return BATCHES.map((b) => ({ sku: b.sku, batch: b.batch }));
}

export default function Page({ params }: PageProps<"/passport/[sku]/[batch]">) {
  // Params are read inside Suspense so client navigations stay instant (Cache Components).
  return (
    <Suspense>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: PageProps<"/passport/[sku]/[batch]">["params"] }) {
  const { sku, batch } = await params;
  return <PassportView sku={sku} batch={batch} />;
}
