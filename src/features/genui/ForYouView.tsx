"use client";

/**
 * Generative UI (Module 10, P1 preview). A declared situation ("something easy for a hot office
 * commute") is planned into an ordered set of registered components instead of the fixed homepage:
 * world → education → product → availability → trial → compare → Food First → tool.
 * The planner is deterministic here; an LLM planner can choose from the same registry (docs).
 */

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { PRODUCT_BY_SLUG } from "@/data/products";
import { GOAL_BY_ID, WORLD_BY_ID } from "@/data/truth/goals";
import { deliveryPromise } from "@/data/truth/operations";
import { planPage, type SectionKind } from "@/engines/advisor";
import { track } from "@/lib/analytics";
import { whatsappLink } from "@/lib/api";
import { ClaimList, PreviewTag, ProductMini } from "@/components/sb/Kit";
import { GoalStrip } from "@/features/home/Discover";
import { PageHeader, RailAsk, RailProducts, WithRail } from "@/components/sb/PageHeader";
import { toolCrumbs } from "@/data/universe";

const EXAMPLES = ["Something easy for a hot office commute", "Exam week, can't focus", "Gym in an hour", "Bloated after weekend dinners", "Travelling next week, want something portable"];

function Block({ kind, refId }: { kind: SectionKind; refId?: string }) {
  switch (kind) {
    case "world": {
      const w = refId ? WORLD_BY_ID[refId] : null;
      return w ? (
        <section className="rounded-2xl p-6" style={{ background: w.accent + "33" }}>
          <p className="label">Your moment</p>
          <p className="h-section mt-1">{w.situation}</p>
          <ul className="mt-3 grid gap-1 text-[0.9375rem] sm:grid-cols-2">{w.actions.map((a) => <li key={a}>• {a}</li>)}</ul>
        </section>
      ) : null;
    }
    case "education": {
      const g = refId ? GOAL_BY_ID[refId] : null;
      return g ? (
        <section>
          <p className="label">What helps</p>
          <p className="mt-1 text-[1.0625rem]">{g.question} Start with the basics: {g.habits.slice(0, 2).join("; ").toLowerCase()}.</p>
        </section>
      ) : null;
    }
    case "product": {
      const p = refId ? PRODUCT_BY_SLUG[refId] : null;
      return p ? (
        <section className="space-y-3">
          <p className="label">One product that fits</p>
          <ProductMini slug={p.slug} />
          <ClaimList product={p} max={2} />
        </section>
      ) : null;
    }
    case "availability":
      return refId ? <p className="rounded-xl bg-off p-3 text-[0.9375rem]"><span className="label mr-2">Availability</span>{deliveryPromise(refId, null).label}</p> : null;
    case "trial": {
      const p = refId ? PRODUCT_BY_SLUG[refId] : null;
      return p?.trialPack ? <p className="text-[0.9375rem]">Start small: a {p.trialPack.packCount} trial pack is available.</p> : null;
    }
    case "compare":
      return refId ? <Link className="btn btn-outline" href={`/compare?skus=${refId}`}>Compare the options</Link> : null;
    case "food-first": {
      const g = refId ? GOAL_BY_ID[refId] : null;
      return g ? (
        <section className="rounded-2xl border border-line p-5">
          <p className="label">Food First</p>
          <ul className="mt-2 grid gap-1 text-[0.9375rem] sm:grid-cols-2">{g.food.map((f) => <li key={f}>• {f}</li>)}</ul>
        </section>
      ) : null;
    }
    case "tool":
      return refId === "scan" ? <Link className="btn btn-off" href="/scan">Check what you already take</Link> : <Link className="btn btn-off" href="/flow">See it in your day</Link>;
    case "expert":
      return (
        <section className="rounded-2xl bg-accent-soft p-5">
          <p className="font-medium text-accent">This is one for a professional</p>
          <p className="mt-1 text-[0.9375rem]">You mentioned a health condition or medicine. Our nutrition team or your doctor can help you choose safely.</p>
          <a className="btn btn-sm mt-3" href={whatsappLink("Hi, I'd like advice from the Superbeing nutrition team.")} target="_blank" rel="noopener noreferrer">Talk to an expert</a>
        </section>
      );
    case "goals":
      return <GoalStrip />;
  }
}

export function ForYouView() {
  const sp = useSearchParams();
  const router = useRouter();
  const q = sp.get("q") ?? "";
  const [text, setText] = useState(q);
  const plan = q ? planPage(q) : null;
  useEffect(() => {
    if (q) track("genui_plan", { sections: plan?.sections.map((s) => s.kind).join(">") });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);
  return (
    <div className="pb-24">
      <PageHeader
        crumbs={toolCrumbs("/for-you", "For you")}
        title={plan ? plan.title : "Describe your day. We'll build the page."}
        lead={plan ? undefined : "Tell us the situation in your own words and we lay out what helps, in the order you need it."}
        aside={
          <div className="flex items-center gap-3 text-[0.875rem] text-graphite">
            <PreviewTag /> Built on the page from what you type. Nothing is saved.
          </div>
        }
      >
        <form className="flex max-w-[40rem] gap-2" onSubmit={(e) => (e.preventDefault(), router.push(`/for-you?q=${encodeURIComponent(text)}`))}>
          <label htmlFor="fy" className="sr-only">Describe your day</label>
          <input id="fy" value={text} onChange={(e) => setText(e.target.value)} placeholder="Describe your day or what you need" className="min-w-0 flex-1 rounded-full border border-line bg-surface px-5 py-3.5" />
          <button className="btn" type="submit">Go</button>
        </form>
        {!plan && (
          <div className="mt-4 flex flex-wrap gap-2">{EXAMPLES.map((e) => <Link key={e} href={`/for-you?q=${encodeURIComponent(e)}`} className="pill-option bg-surface">{e}</Link>)}</div>
        )}
      </PageHeader>
      <WithRail
        className="mt-10 md:mt-14"
        rail={
          <>
            <RailAsk topic="my routine" />
            <RailProducts />
          </>
        }
      >
        {plan ? (
          <>
            <p className="text-[0.875rem] text-graphite">Built from what you typed: {plan.sections.map((s) => s.kind.replace("-", " ")).join(", then ")}. <Link className="link-u" href="/privacy">Why am I seeing this?</Link></p>
            <div className="mt-8 space-y-8">{plan.sections.map((s, i) => <Block key={i} kind={s.kind} refId={s.ref} />)}</div>
          </>
        ) : (
          <ol className="grid border-t border-line sm:grid-cols-2" data-stagger>
            {[
              ["Your moment", "What the day looks like, and the small things that make it easier."],
              ["What helps", "The habits that matter most for it, before any product."],
              ["One product that fits", "Only if one of ours is built for it, with every dose shown."],
              ["Food First and a tool", "What to eat, and a free check of what you already take."],
            ].map(([t, d], i) => (
              <li key={t} className="border-b border-line py-6 sm:odd:pr-8 sm:even:border-l sm:even:pl-8">
                <span className="idx">{String(i + 1).padStart(2, "0")}</span>
                <p className="mt-3 font-display text-[1.375rem] font-bold text-charcoal">{t}</p>
                <p className="mt-1 text-[0.9375rem] text-body">{d}</p>
              </li>
            ))}
          </ol>
        )}
      </WithRail>
    </div>
  );
}
