import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { WORLDS, WORLD_BY_ID } from "@/data/truth/goals";
import { WorldView } from "@/features/worlds/WorldsView";
import { pageMeta } from "@/lib/site";

const CATEGORY: Record<string, string> = { hydra: "HYDRA", sleep: "Sleep", gut: "Gut", stress: "Stress & focus", women: "Women", men: "Men" };

export function generateStaticParams() {
  return [...Object.keys(CATEGORY), ...WORLDS.map((w) => w.id)].map((world) => ({ world }));
}

export async function generateMetadata({ params }: PageProps<"/worlds/[world]">): Promise<Metadata> {
  const { world } = await params;
  const label = CATEGORY[world] ?? WORLD_BY_ID[world]?.label;
  return label ? pageMeta({ title: label + " world", description: WORLD_BY_ID[world]?.situation ?? label + ": food first, then the product that fits.", path: "/worlds/" + world }) : { title: "Not found", robots: { index: false } };
}

export default function Page({ params }: PageProps<"/worlds/[world]">) {
  // Params are read inside Suspense so client navigations stay instant (Cache Components).
  return (
    <Suspense>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: PageProps<"/worlds/[world]">["params"] }) {
  const { world } = await params;
  if (!CATEGORY[world] && !WORLD_BY_ID[world]) notFound();
  return <WorldView id={world} />;
}
