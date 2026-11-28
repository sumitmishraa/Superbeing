"use client";

/**
 * Home discovery layer: the 360° person explorer and the free label tools. (GoalStrip and the
 * "Give me one" picker live on /find and /goals; the home page already covers goals above.)
 */

import Link from "next/link";
import { useEffect } from "react";
import { NEED_BY_ID } from "@/data/products";
import { visibleGoals } from "@/engines/advisor";
import { captureAttribution } from "@/lib/api";
import { track } from "@/lib/analytics";
import { HumanExplorer } from "./HumanExplorer";

export function GoalStrip() {
  return (
    <section className="wrap section-tight" aria-labelledby="goals-h">
      <div className="flex items-end justify-between gap-4">
        <h2 id="goals-h" className="h2">What are you trying to solve?</h2>
        <Link href="/find" className="link-u text-[0.875rem]">Find my fit</Link>
      </div>
      <ul className="no-scrollbar -mx-[var(--gutter)] mt-5 flex snap-x gap-3 overflow-x-auto px-[var(--gutter)] pb-2">
        {visibleGoals().map((g) => {
          const need = NEED_BY_ID[g.need];
          return (
            <li key={g.id} className="snap-start">
              <Link href={`/goals/${g.id}`} className="flex h-32 w-40 flex-col justify-between rounded-2xl bg-surface p-4 text-charcoal shadow-[var(--shadow-soft)] ring-1 ring-line/60 transition-transform hover:-translate-y-0.5 sm:w-44" onClick={() => track("goal_tap", { goal: g.id })}>
                <span className="text-[0.6875rem] font-semibold tracking-[0.1em] text-accent uppercase">{need.short}</span>
                <span className="font-display text-[1.0625rem] leading-tight font-semibold">{g.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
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
    <section className="wrap section" aria-labelledby="tools-h">
      <p className="eyebrow">Free label tools</p>
      <h2 id="tools-h" className="h2 mt-3">Check before you buy</h2>
      <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {TOOLS.map((t) => (
          <li key={t.href}>
            <Link href={t.href} className="flex h-full flex-col rounded-3xl bg-surface p-6 shadow-[var(--shadow-soft)] ring-1 ring-line/60 transition-shadow hover:shadow-[var(--shadow-lift)]">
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
      <HumanExplorer />
      <Tools />
    </>
  );
}
