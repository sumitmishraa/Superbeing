import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { WORLDS, WORLD_BY_ID, type WorldId } from "@/data/universe";
import { WorldView } from "@/features/universe/WorldView";
import { pageMeta } from "@/lib/site";

export function generateStaticParams() {
  return WORLDS.map((w) => ({ world: w.id }));
}

const known = (id: string): id is WorldId => Object.hasOwn(WORLD_BY_ID, id);

export async function generateMetadata({ params }: PageProps<"/universe/[world]">): Promise<Metadata> {
  const { world } = await params;
  if (!known(world)) return { title: "Not found", robots: { index: false } };
  const w = WORLD_BY_ID[world];
  return pageMeta({ title: `${w.name}: ${w.title}`, description: w.lead, path: `/universe/${w.id}` });
}

export default function Page({ params }: PageProps<"/universe/[world]">) {
  // Params are read inside Suspense so client navigations stay instant (Cache Components).
  return (
    <Suspense>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: PageProps<"/universe/[world]">["params"] }) {
  const { world } = await params;
  if (!known(world)) notFound();
  return <WorldView id={world} />;
}
