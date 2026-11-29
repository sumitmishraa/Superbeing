"use client";

/**
 * Find My Fit (Modules 2 and 13): an adaptive quick check that never asks more than three questions
 * before the first useful result. The engine decides which question (if any) is worth asking next.
 */

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { giveMeOne, nextQuestion, type FinderAnswers } from "@/engines/advisor";
import { WORLDS } from "@/data/truth/goals";
import { track } from "@/lib/analytics";
import { GiveMeOneCard } from "@/components/sb/GiveMeOne";
import type { Line } from "@/data/products";
import { PageHeader, RailAsk, RailProducts, WithRail } from "@/components/sb/PageHeader";

const LINES: [Line | "any", string][] = [
  ["any", "Everyone"],
  ["women", "Women"],
  ["men", "Men"],
];

export function FindView() {
  const sp = useSearchParams();
  const [answers, setAnswers] = useState<FinderAnswers>(() => (sp.get("goal") ? { goal: sp.get("goal")! } : {}));
  const [line, setLine] = useState<Line | "any">("any");
  const [rejected, setRejected] = useState<string[]>([]);
  const q = nextQuestion(answers);
  const asked = Object.keys(answers).length;
  const result = useMemo(() => (q ? null : giveMeOne({ ...answers, line: line === "any" ? undefined : line, rejected })), [q, answers, line, rejected]);

  const answer = (id: keyof FinderAnswers, value: string) => {
    const next = { ...answers, [id]: value };
    setAnswers(next);
    if (id === "goal") track("finder_start", { goal: value });
    if (!nextQuestion(next)) track("finder_complete", { goal: next.goal, questions: Object.keys(next).length });
  };

  return (
    <div className="pb-24">
      <PageHeader crumbs={[{ href: "/", label: "Home" }, { label: "Find my fit" }]} title={q ? q.title : "Here's one place to start"}>
        <div className="flex max-w-[34rem] items-center gap-4 text-[0.9375rem] text-graphite">
          <div className="flex gap-1.5" aria-hidden>
            {[0, 1, 2].map((i) => (
              <span key={i} className={`h-1.5 w-10 rounded-full transition-colors duration-500 ${i < asked ? "bg-accent" : "bg-line"}`} />
            ))}
          </div>
          <span>{q ? `Question ${asked + 1}, never more than 3` : `Answered in ${asked} tap${asked === 1 ? "" : "s"}`}</span>
          {asked > 0 && (
            <button type="button" className="link-u ml-auto" onClick={() => (setAnswers({}), setRejected([]))}>
              Start again
            </button>
          )}
        </div>
      </PageHeader>
      <WithRail
        className="mt-10 md:mt-14"
        rail={
          <>
            <RailProducts title={result?.slug ? "The rest of the range" : "What we'd suggest from"} note={q ? "Your answers narrow these six down to one." : undefined} />
            <RailAsk topic="which formula fits me" />
          </>
        }
      >

      {q ? (
        <div className="mt-8">
          {q.help && <p className="mb-4 rounded-xl bg-off p-3 text-[0.9375rem]">{q.help}</p>}
          {q.id === "goal" && (
            <div className="mb-5 flex flex-wrap items-center gap-2" role="group" aria-label="Products for">
              <span className="label mr-1">For</span>
              {LINES.map(([v, l]) => (
                <button key={v} type="button" className={`pill-option ${line === v ? "!bg-charcoal !text-snow" : ""}`} aria-pressed={line === v} onClick={() => setLine(v)}>
                  {l}
                </button>
              ))}
            </div>
          )}
          <ul className={`grid gap-3 ${q.id === "goal" ? "sm:grid-cols-2 2xl:grid-cols-3" : "sm:grid-cols-2"}`} data-stagger>
            {q.options.map((o) => (
              <li key={o.value}>
                <button type="button" onClick={() => answer(q.id, o.value)} className="group flex min-h-20 w-full flex-col items-start justify-center rounded-2xl border border-line bg-surface px-5 py-4 text-left transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-charcoal focus-visible:border-accent">
                  <span className="font-display text-[1.1875rem] font-semibold text-charcoal">{o.label}</span>
                  {o.hint && <span className="text-[0.8125rem] text-graphite">{o.hint}</span>}
                </button>
              </li>
            ))}
          </ul>
          {q.id === "goal" && (
            <div className="mt-10 rounded-2xl bg-off p-5">
              <p className="label">Or start from your day</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {WORLDS.slice(0, 8).map((w) => (
                  <Link key={w.id} href={`/worlds/${w.id}`} className="pill-option bg-snow">
                    {w.label}
                  </Link>
                ))}
              </div>
              <p className="mt-4 text-[0.875rem]">
                Not sure? <Link href="/guide" className="link-u">Describe it to SuperGuide</Link> or <Link href="/#body-h" className="link-u">tap the body map</Link>.
              </p>
            </div>
          )}
        </div>
      ) : (
        result && (
          <div className="mt-8">
            <GiveMeOneCard result={result} onAnother={() => result.slug && setRejected([...rejected, result.slug])} />
            <div className="mt-10 grid gap-3 sm:grid-cols-2">
              <Link href="/scan" className="rounded-xl border border-line p-4 hover:border-accent">
                <span className="font-display font-semibold text-charcoal">Already taking something?</span>
                <span className="block text-[0.875rem] text-graphite">Scan My Stack checks overlap before you add anything.</span>
              </Link>
              <Link href="/flow" className="rounded-xl border border-line p-4 hover:border-accent">
                <span className="font-display font-semibold text-charcoal">See it in your day</span>
                <span className="block text-[0.875rem] text-graphite">Build My Flow shows when to take it and the cost per day.</span>
              </Link>
            </div>
          </div>
        )
      )}
      </WithRail>
    </div>
  );
}
