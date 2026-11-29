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
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <h2 id="tools-h" className="h2" data-split>
            Check before you buy
          </h2>
          <p className="lead mt-4" data-rise>
            Four free label tools. None of them needs an account, and none of them ends in a sales pitch.
          </p>
        </div>
        <ol className="border-t border-line lg:col-span-8" data-batch>
          {TOOLS.map((t, i) => (
            <li key={t.href} className="border-b border-line">
              <Link href={t.href} className="group grid grid-cols-[3rem_1fr_auto] items-center gap-4 py-6 sm:grid-cols-[4.5rem_minmax(0,1fr)_minmax(0,1fr)_auto] sm:gap-8">
                <span className="tnum font-display text-[0.9375rem] font-semibold text-accent">{String(i + 1).padStart(2, "0")}</span>
                <span className="font-display text-[clamp(1.375rem,1rem+1.2vw,2.25rem)] leading-tight font-bold tracking-[-0.03em] text-charcoal transition-transform duration-500 ease-[var(--ease-out)] group-hover:translate-x-2">
                  {t.title}
                </span>
                <span className="col-span-3 col-start-2 text-[0.9375rem] text-body sm:col-span-1 sm:col-start-auto">{t.body}</span>
                <span aria-hidden className="row-start-1 col-start-3 grid size-11 place-items-center rounded-full ring-1 ring-line transition-colors group-hover:bg-charcoal group-hover:text-snow group-hover:ring-charcoal sm:col-start-auto sm:row-start-auto">
                  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                    <path d="M7 17 17 7M9 7h8v8" />
                  </svg>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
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
