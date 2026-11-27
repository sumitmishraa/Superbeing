import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { LEARN, LEARN_BY_SLUG } from "@/data/truth/learn";
import { LearnView } from "@/features/learn/IngredientView";
import { JsonLd, faqLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/site";

export function generateStaticParams() {
  return LEARN.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: PageProps<"/learn/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const l = LEARN_BY_SLUG[slug];
  return l ? pageMeta({ title: l.question, description: l.short, path: "/learn/" + slug }) : { title: "Not found" };
}

export default function Page({ params }: PageProps<"/learn/[slug]">) {
  // Params are read inside Suspense so client navigations stay instant (Cache Components).
  return (
    <Suspense>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: PageProps<"/learn/[slug]">["params"] }) {
  const { slug } = await params;
  const l = LEARN_BY_SLUG[slug];
  if (!l) notFound();
  return (
    <>
      <JsonLd data={[faqLd([[l.question, l.short + " " + l.answer.join(" ")]])]} />
      <LearnView slug={slug} />
    </>
  );
}
