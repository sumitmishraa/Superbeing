import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ROUTINES, ROUTINE_BY_ID, routinePrice, routineProducts } from "@/data/routines";
import { formatINR } from "@/data/products";
import { RoutineView } from "@/features/routines/RoutineView";
import { packAlt, plinthSrc } from "@/lib/media";
import { pageMeta } from "@/lib/site";

export function generateStaticParams() {
  return ROUTINES.map((r) => ({ id: r.id }));
}

export async function generateMetadata({ params }: PageProps<"/routines/[id]">): Promise<Metadata> {
  const { id } = await params;
  const r = Object.hasOwn(ROUTINE_BY_ID, id) ? ROUTINE_BY_ID[id] : undefined;
  if (!r) return { title: "Not found", robots: { index: false } };
  const [first] = routineProducts(r);
  const { price, saves } = routinePrice(r);
  return pageMeta({
    title: r.name,
    description: `${r.tagline} ${routineProducts(r)
      .map((p) => p.name)
      .join(" and ")}, ${formatINR(price)} together (save ${formatINR(saves)}).`,
    path: `/routines/${r.id}`,
    image: { url: plinthSrc(first), alt: packAlt(first) },
  });
}

export default function Page({ params }: PageProps<"/routines/[id]">) {
  // Params are read inside Suspense so client navigations stay instant (Cache Components).
  return (
    <Suspense>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: PageProps<"/routines/[id]">["params"] }) {
  const { id } = await params;
  if (!Object.hasOwn(ROUTINE_BY_ID, id)) notFound();
  return <RoutineView id={id} />;
}
