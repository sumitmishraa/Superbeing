"use client";

/**
 * Find My Fit (v8 CRO pass): two taps to one product. The goal first (with an optional For her / For him
 * filter), then at most one follow-up the engine thinks is worth asking, then one card with Add to cart.
 * The tools it used to point to (worlds, body map, scan, flow) are parked, so every road ends here.
 */

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { giveMeOne, nextQuestion, type FinderAnswers } from "@/engines/advisor";
import { track } from "@/lib/analytics";
import { whatsappLink } from "@/lib/whatsapp-link";
import { GiveMeOneCard } from "@/components/sb/GiveMeOne";
import type { Line } from "@/data/products";
import { Icon } from "@/components/ui";
import { PageHeader, RailAsk, RailProducts, WithRail } from "@/components/sb/PageHeader";

const LINES: [Line | "any", string][] = [
  ["any", "Everyone"],
  ["women", "Women"],
  ["men", "Men"],
];

const MAX_QUESTIONS = 2;

function HelpLine() {
  return (
    <p className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl bg-off p-4 text-[0.9375rem]">
      <span className="text-graphite">Still not sure?</span>
      <a href={whatsappLink("Hi Superbeing, can you help me pick a formula?")} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-medium text-accent hover:underline">
        <Icon.Chat className="size-4" /> Ask us on WhatsApp
      </a>
      <Link href="/guide" className="font-medium text-accent hover:underline">
        Describe it to SuperGuide
      </Link>
      <Link href="/the-range" className="font-medium text-accent hover:underline">
        Compare all six
      </Link>
    </p>
  );
}

export function FindView() {
  const sp = useSearchParams();
  const [answers, setAnswers] = useState<FinderAnswers>(() => (sp.get("goal") ? { goal: sp.get("goal")! } : {}));
  const [line, setLine] = useState<Line | "any">("any");
  const [rejected, setRejected] = useState<string[]>([]);
  const asked = Object.keys(answers).length;
  const q = asked >= MAX_QUESTIONS ? null : nextQuestion(answers);
  const result = useMemo(() => (q ? null : giveMeOne({ ...answers, line: line === "any" ? undefined : line, rejected })), [q, answers, line, rejected]);

  const answer = (id: keyof FinderAnswers, value: string) => {
    const next = { ...answers, [id]: value };
    setAnswers(next);
    if (id === "goal") track("finder_start", { goal: value });
    if (Object.keys(next).length >= MAX_QUESTIONS || !nextQuestion(next)) track("finder_complete", { goal: next.goal, questions: Object.keys(next).length });
  };

  return (
    <div className="pb-24">
      <PageHeader crumbs={[{ href: "/", label: "Home" }, { label: "Find my fit" }]} title={q ? q.title : "Here's where to start"}>
        <div className="flex max-w-[34rem] items-center gap-4 text-[0.9375rem] text-graphite">
          <div className="flex gap-1.5" aria-hidden>
            {Array.from({ length: MAX_QUESTIONS }, (_, i) => (
              <span key={i} className={`h-1.5 w-12 rounded-full transition-colors duration-500 ${i < asked ? "bg-accent" : "bg-line"}`} />
            ))}
          </div>
          <span>{q ? `Question ${asked + 1} of ${MAX_QUESTIONS}` : `Answered in ${asked} tap${asked === 1 ? "" : "s"}`}</span>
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
                  <button
                    type="button"
                    onClick={() => answer(q.id, o.value)}
                    className="group flex min-h-20 w-full items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-5 py-4 text-left transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-charcoal focus-visible:border-accent active:scale-[0.98]"
                  >
                    <span>
                      <span className="block font-display text-[1.1875rem] font-semibold text-charcoal">{o.label}</span>
                      {o.hint && <span className="text-[0.8125rem] text-graphite">{o.hint}</span>}
                    </span>
                    <Icon.ChevronRight className="size-5 shrink-0 text-graphite transition-transform group-hover:translate-x-1 group-hover:text-charcoal" />
                  </button>
                </li>
              ))}
            </ul>
            <HelpLine />
          </div>
        ) : (
          result && (
            <div className="mt-8">
              <GiveMeOneCard result={result} onAnother={() => result.slug && setRejected([...rejected, result.slug])} />
              <HelpLine />
            </div>
          )
        )}
      </WithRail>
    </div>
  );
}
