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
    <div className="wrap max-w-[880px] pt-8 pb-24 md:pt-14">
      <p className="font-display text-[0.8125rem] font-semibold tracking-[0.1em] text-accent uppercase">Find my fit</p>
      <h1 className="h-display mt-1">{q ? q.title : "Here's one place to start"}</h1>
      <div className="mt-3 flex items-center gap-3 text-[0.875rem] text-graphite">
        <div className="flex gap-1" aria-hidden>
          {[0, 1, 2].map((i) => (
            <span key={i} className={`h-1.5 w-8 rounded-full ${i < asked ? "bg-accent" : "bg-line"}`} />
          ))}
        </div>
        <span>{q ? `Question ${asked + 1}, never more than 3` : `Answered in ${asked} tap${asked === 1 ? "" : "s"}`}</span>
        {asked > 0 && (
          <button type="button" className="link-u ml-auto" onClick={() => (setAnswers({}), setRejected([]))}>
            Start again
          </button>
        )}
      </div>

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
          <ul className={`grid gap-3 ${q.id === "goal" ? "sm:grid-cols-2" : ""}`}>
            {q.options.map((o) => (
              <li key={o.value}>
                <button type="button" onClick={() => answer(q.id, o.value)} className="flex min-h-14 w-full flex-col items-start justify-center rounded-xl border border-line bg-snow px-4 py-3 text-left transition-colors hover:border-accent focus-visible:border-accent">
                  <span className="font-display text-[1.0625rem] font-semibold text-charcoal">{o.label}</span>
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
    </div>
  );
}
