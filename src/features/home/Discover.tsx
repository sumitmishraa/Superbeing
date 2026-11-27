"use client";

/**
 * Home discovery layer: the 3D body explorer, consumer goals, Give Me One and the free tools.
 * Sits under the existing hero so the LCP image stays first and the 3D loads lazily after it.
 */

import Link from "next/link";
import { useEffect, useState } from "react";
import { NEED_BY_ID } from "@/data/products";
import { visibleGoals } from "@/engines/advisor";
import { captureAttribution } from "@/lib/api";
import { track } from "@/lib/analytics";
import { BodyExplorer } from "@/three/BodyExplorer";
import { GiveMeOne } from "@/components/sb/GiveMeOne";

export function GoalStrip() {
  return (
    <section className="wrap py-12" aria-labelledby="goals-h">
      <div className="flex items-end justify-between gap-4">
        <h2 id="goals-h" className="h-section">What are you trying to solve?</h2>
        <Link href="/find" className="link-u text-[0.875rem]">Find my fit</Link>
      </div>
      <ul className="no-scrollbar -mx-[var(--gutter)] mt-5 flex snap-x gap-3 overflow-x-auto px-[var(--gutter)] pb-2">
        {visibleGoals().map((g) => {
          const need = NEED_BY_ID[g.need];
          return (
            <li key={g.id} className="snap-start">
              {/* Pale tint of the need colour + charcoal text keeps WCAG AA contrast for every need. */}
              <Link href={`/goals/${g.id}`} className="flex h-32 w-44 flex-col justify-between rounded-2xl border-t-4 p-4 text-charcoal transition-transform hover:-translate-y-0.5" style={{ background: `${need.colour}33`, borderColor: need.colour }} onClick={() => track("goal_tap", { goal: g.id })}>
                <span className="font-display text-[1.125rem] leading-tight font-semibold">{g.label}</span>
                <span className="text-[0.75rem] leading-snug text-body">{g.question}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function QuickPick() {
  const goals = visibleGoals();
  const [goal, setGoal] = useState(goals[0].id);
  return (
    <section className="band-grey" aria-labelledby="gmo-h">
      <div className="wrap grid gap-8 py-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="font-display text-[0.8125rem] font-semibold tracking-[0.1em] text-accent uppercase">No scrolling through 25 products</p>
          <h2 id="gmo-h" className="h-display mt-1">Give me one</h2>
          <p className="mt-3 text-[1.0625rem]">Pick a goal and we&apos;ll give you a single starting point, why, how sure we are, and a trial if there is one. Or we&apos;ll tell you that food alone is enough.</p>
          <label htmlFor="gmo-goal" className="label mt-6 block">My goal</label>
          <select id="gmo-goal" className="mt-2 w-full rounded-xl border border-line bg-snow p-3 text-[1rem]" value={goal} onChange={(e) => setGoal(e.target.value)}>
            {goals.map((g) => (
              <option key={g.id} value={g.id}>{g.label}</option>
            ))}
          </select>
        </div>
        <div className="rounded-2xl bg-snow p-5 lg:col-span-7" key={goal}>
          <GiveMeOne input={{ goal }} />
        </div>
      </div>
    </section>
  );
}

const TOOLS = [
  { href: "/scan", title: "Scan My Stack", body: "Scan or type what you already take. We flag overlap and duplicates." },
  { href: "/together", title: "Can I take these together?", body: "A label check of shared nutrients. Never a yes/no on medicines." },
  { href: "/flow", title: "Build My Flow", body: "Drop products into your day. See moments, conflicts and cost per day." },
  { href: "/pantry", title: "My Pantry", body: "What you have, servings left, refill only when you need it." },
];

function Tools() {
  return (
    <section className="wrap py-14" aria-labelledby="tools-h">
      <h2 id="tools-h" className="sec-title">Check before you buy</h2>
      <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {TOOLS.map((t) => (
          <li key={t.href}>
            <Link href={t.href} className="flex h-full flex-col rounded-2xl border border-line p-5 transition-colors hover:border-accent">
              <span className="font-display text-[1.25rem] font-semibold text-charcoal">{t.title}</span>
              <span className="mt-2 text-[0.9375rem] text-body">{t.body}</span>
              <span className="mt-auto pt-4 text-[0.875rem] font-medium text-accent">Open →</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Discover() {
  useEffect(() => {
    captureAttribution(location.search);
    track("page_view", { page: "home" });
  }, []);
  return (
    <>
      <BodyExplorer />
      <GoalStrip />
      <QuickPick />
      <Tools />
    </>
  );
}
