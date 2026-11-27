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
    <div className="wrap max-w-[920px] pt-8 pb-24 md:pt-12">
      <div className="flex items-center gap-2"><p className="font-display text-[0.8125rem] font-semibold tracking-[0.1em] text-accent uppercase">Made for your moment</p><PreviewTag /></div>
      <form className="mt-3 flex gap-2" onSubmit={(e) => (e.preventDefault(), router.push(`/for-you?q=${encodeURIComponent(text)}`))}>
        <label htmlFor="fy" className="sr-only">Describe your day</label>
        <input id="fy" value={text} onChange={(e) => setText(e.target.value)} placeholder="Describe your day or what you need" className="min-w-0 flex-1 rounded-full border border-line px-4 py-3" />
        <button className="btn" type="submit">Go</button>
      </form>
      {!plan && (
        <div className="mt-4 flex flex-wrap gap-2">{EXAMPLES.map((e) => <Link key={e} href={`/for-you?q=${encodeURIComponent(e)}`} className="pill-option">{e}</Link>)}</div>
      )}
      {plan && (
        <>
          <h1 className="h-display mt-8">{plan.title}</h1>
          <p className="mt-1 text-[0.8125rem] text-graphite">Built from what you typed: {plan.sections.map((s) => s.kind.replace("-", " ")).join(" → ")}. <Link className="link-u" href="/privacy">Why am I seeing this?</Link></p>
          <div className="mt-6 space-y-6">{plan.sections.map((s, i) => <Block key={i} kind={s.kind} refId={s.ref} />)}</div>
        </>
      )}
    </div>
  );
}
