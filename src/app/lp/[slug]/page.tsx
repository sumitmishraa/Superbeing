import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { LANDINGS, landingFor } from "@/data/landing";
import { PRODUCT_BY_SLUG } from "@/data/products";
import { LandingView } from "@/features/landing/LandingView";
import { packAlt, plinthSrc } from "@/lib/media";

export function generateStaticParams() {
  return LANDINGS.map((l) => ({ slug: l.slug }));
}

/** Paid traffic only: kept out of search results (links still followed), titled with the ad's hook. */
export async function generateMetadata({ params }: PageProps<"/lp/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const lp = landingFor(slug);
  if (!lp) return { title: "Not found", robots: { index: false } };
  const p = PRODUCT_BY_SLUG[lp.product];
  return {
    title: lp.hook,
    description: lp.subhook,
    alternates: { canonical: `/lp/${lp.slug}` },
    robots: { index: false, follow: true },
    openGraph: { type: "website", locale: "en_IN", url: `/lp/${lp.slug}`, title: lp.hook, description: lp.subhook, images: [{ url: plinthSrc(p), alt: packAlt(p) }] },
  };
}

export default function Page({ params }: PageProps<"/lp/[slug]">) {
  // Params are read inside Suspense so client navigations stay instant (Cache Components).
  return (
    <Suspense>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: PageProps<"/lp/[slug]">["params"] }) {
  const { slug } = await params;
  if (!landingFor(slug)) notFound();
  return <LandingView slug={slug} />;
}
