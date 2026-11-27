import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { RECOMMENDABLE } from "@/data/truth/graph";
import { NUTRIENTS, type NutrientKey } from "@/data/truth/nutrients";
import { IngredientView } from "@/features/learn/IngredientView";
import { pageMeta } from "@/lib/site";

const KEYS = [...new Set(RECOMMENDABLE.flatMap((n) => Object.keys(n.perDay)))].filter((k) => NUTRIENTS[k as NutrientKey].purpose) as NutrientKey[];

export function generateStaticParams() {
  return KEYS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/ingredients/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const n = NUTRIENTS[slug as NutrientKey];
  return n ? pageMeta({ title: n.label, description: n.purpose + " Food sources, and which Superbeing products contain it, with exact amounts.", path: "/ingredients/" + slug }) : { title: "Not found" };
}

export default function Page({ params }: PageProps<"/ingredients/[slug]">) {
  // Params are read inside Suspense so client navigations stay instant (Cache Components).
  return (
    <Suspense>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: PageProps<"/ingredients/[slug]">["params"] }) {
  const { slug } = await params;
  if (!KEYS.includes(slug as NutrientKey)) notFound();
  return <IngredientView k={slug as NutrientKey} />;
}
