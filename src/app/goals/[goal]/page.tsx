import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { GOALS, GOAL_BY_ID } from "@/data/truth/goals";
import { GoalView } from "@/features/goals/GoalView";
import { FLAGS } from "@/lib/flags";
import { JsonLd, breadcrumbLd, faqLd } from "@/lib/jsonld";
import { pageMeta } from "@/lib/site";

const visible = () => GOALS.filter((g) => !g.flag || FLAGS[g.flag]);

export function generateStaticParams() {
  return visible().map((g) => ({ goal: g.id }));
}

export async function generateMetadata({ params }: PageProps<"/goals/[goal]">): Promise<Metadata> {
  const { goal } = await params;
  const g = GOAL_BY_ID[goal];
  if (!g || (g.flag && !FLAGS[g.flag])) return { title: "Not found", robots: { index: false } };
  return pageMeta({ title: g.label, description: g.question + " Food First ideas, one place to start and every dose on the label.", path: "/goals/" + g.id });
}

export default function Page({ params }: PageProps<"/goals/[goal]">) {
  // Params are read inside Suspense so client navigations stay instant (Cache Components).
  return (
    <Suspense>
      <Content params={params} />
    </Suspense>
  );
}

async function Content({ params }: { params: PageProps<"/goals/[goal]">["params"] }) {
  const { goal } = await params;
  const g = GOAL_BY_ID[goal];
  if (!g || (g.flag && !FLAGS[g.flag])) notFound();
  return (
    <>
      <JsonLd
        data={[
          breadcrumbLd([["Home", "/"], ["Goals", "/find"], [g.label, "/goals/" + g.id]]),
          faqLd([["Do I need a product for " + g.label.toLowerCase() + "?", "Often not. Start with food and habits: " + g.food.slice(0, 3).join("; ") + ". If you take medication or have a condition, speak to your doctor first."]]),
        ]}
      />
      <GoalView id={g.id} />
    </>
  );
}
