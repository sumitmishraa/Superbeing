"use client";

import Link from "next/link";
import type { ItemVerdict, StackAnalysis } from "@/engines/overlap";
import { OVERLAP_NOTE } from "@/lib/compliance";
import { whatsappLink } from "@/lib/api";
import { Verdict, type Tone } from "./Kit";

const VERDICT: Record<ItemVerdict, { label: string; tone: Tone }> = {
  keep: { label: "Keep", tone: "good" },
  compare: { label: "Compare", tone: "neutral" },
  duplicate: { label: "Duplicate", tone: "warn" },
  "finish-first": { label: "Finish first", tone: "neutral" },
  simplify: { label: "Simplify", tone: "warn" },
  "professional-review": { label: "Professional review", tone: "stop" },
};

const SUMMARY: Record<StackAnalysis["summary"], { title: string; tone: Tone; body: string }> = {
  simple: { title: "Nothing overlaps", tone: "good", body: "These don't share actives worth flagging. Each label's own directions and warnings still apply." },
  overlaps: { title: "Some overlap", tone: "warn", body: "A few nutrients appear more than once. Totals are below so you can see the full amount per day." },
  "professional-review": { title: "Worth a professional look", tone: "stop", body: "Something here is best checked with your doctor or pharmacist before you combine them." },
};

/** Renders the overlap engine's result. Never says "safe": it shows what overlaps and why to ask. */
export function StackReport({ analysis }: { analysis: StackAnalysis }) {
  const s = SUMMARY[analysis.summary];
  return (
    <div className="space-y-6" aria-live="polite">
      <div className="rounded-2xl border border-line p-5">
        <Verdict tone={s.tone}>{s.title}</Verdict>
        <p className="mt-2 text-[0.9375rem]">{s.body}</p>
        <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-xl bg-off p-3">
            <dt className="text-[0.75rem] text-graphite">Products</dt>
            <dd className="tnum font-display text-[1.5rem] font-semibold text-charcoal">{analysis.complexity.products}</dd>
          </div>
          <div className="rounded-xl bg-off p-3">
            <dt className="text-[0.75rem] text-graphite">Moments a day</dt>
            <dd className="tnum font-display text-[1.5rem] font-semibold text-charcoal">{analysis.complexity.actionsPerDay}</dd>
          </div>
          <div className="rounded-xl bg-off p-3">
            <dt className="text-[0.75rem] text-graphite">Ours, per day</dt>
            <dd className="tnum font-display text-[1.5rem] font-semibold text-charcoal">₹{analysis.complexity.costPerDay}</dd>
          </div>
        </dl>
      </div>

      {analysis.perItem.length > 0 && (
        <section aria-labelledby="per-item">
          <h3 id="per-item" className="label">
            Item by item
          </h3>
          <ul className="mt-2 divide-y divide-line rounded-xl border border-line">
            {analysis.perItem.map((i) => (
              <li key={i.id} className="flex flex-wrap items-start justify-between gap-2 p-3">
                <div className="min-w-0">
                  <p className="font-medium text-charcoal">{i.label}</p>
                  <p className="text-[0.8125rem] text-graphite">{i.reason}</p>
                </div>
                <Verdict tone={VERDICT[i.verdict].tone}>{VERDICT[i.verdict].label}</Verdict>
              </li>
            ))}
          </ul>
        </section>
      )}

      {analysis.overlaps.length > 0 && (
        <section aria-labelledby="overlaps">
          <h3 id="overlaps" className="label">
            Shared nutrients
          </h3>
          <div className="mt-2 overflow-x-auto rounded-xl border border-line">
            <table className="w-full min-w-[420px] text-left text-[0.875rem]">
              <thead className="bg-off text-[0.75rem] text-graphite uppercase">
                <tr>
                  <th className="p-2.5 font-medium">Nutrient</th>
                  <th className="p-2.5 font-medium">Where</th>
                  <th className="p-2.5 text-right font-medium">Total / day</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {analysis.overlaps.map((o) => (
                  <tr key={o.key}>
                    <td className="p-2.5 align-top font-medium text-charcoal">
                      {o.label}
                      {o.review && <span className="ml-1 text-accent" title="Worth checking with a professional">●</span>}
                    </td>
                    <td className="p-2.5 align-top text-body">
                      {o.items.map((i) => (
                        <span key={i.id} className="block">
                          {i.label}
                          {i.amount != null ? <span className="tnum text-graphite"> · {i.amount >= 1e6 ? `${i.amount / 1e9}B` : i.amount.toLocaleString("en-IN")}{i.unit === "CFU" ? " CFU" : i.unit}</span> : <span className="text-graphite"> · amount not given</span>}
                        </span>
                      ))}
                    </td>
                    <td className="tnum p-2.5 text-right align-top font-semibold text-charcoal">{o.total ?? "–"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {analysis.duplicates.length > 0 && (
        <section>
          <h3 className="label">Duplicates</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[0.9375rem]">
            {analysis.duplicates.map((d) => (
              <li key={d.drop}>{d.reason}</li>
            ))}
          </ul>
        </section>
      )}

      {analysis.warnings.length > 0 && (
        <section>
          <h3 className="label">Label warnings that apply</h3>
          <ul className="mt-2 space-y-1.5 text-[0.9375rem]">
            {analysis.warnings.map((w) => (
              <li key={w.flag} className="rounded-lg bg-off px-3 py-2">
                <span className="font-medium text-charcoal">{w.label}</span>
                <span className="block text-[0.8125rem] text-graphite">{w.items.join(", ")}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {analysis.review.needed && (
        <section className="rounded-2xl bg-accent-soft p-5">
          <h3 className="font-display text-[1.125rem] font-semibold text-accent">Why we suggest a professional review</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[0.9375rem] text-charcoal">
            {analysis.review.reasons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <div className="mt-3 flex flex-wrap gap-2">
            <a className="btn btn-sm" href={whatsappLink("Hi, I'd like a pharmacist or nutrition expert to review my supplements.")} target="_blank" rel="noopener noreferrer">
              Ask our team
            </a>
            <Link className="btn btn-sm btn-outline" href="/guide">
              Ask SuperGuide
            </Link>
          </div>
        </section>
      )}

      {analysis.needsMoreInfo.length > 0 && (
        <section>
          <h3 className="label">Why we need more information</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[0.875rem] text-body">
            {analysis.needsMoreInfo.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </section>
      )}

      <p className="text-[0.8125rem] text-graphite">{OVERLAP_NOTE}</p>
    </div>
  );
}
