"use client";

/**
 * v9 admin panels: the head's unit model set beside what this database's orders show, and the
 * Build It With Us vote ranking (measured demand for the 24 white-space ideas).
 */

import { useState } from "react";

export interface Target {
  inputs: { orderValue: number; directCost: number; cac: number; repeatRate: number; lifecycleCost: number; annualRevenue: number };
  model: { grossMargin: number; perOrder: number; firstOrder: number; cohort: number; ordersPerDay: number; breakEvenCac: number };
  actual: { orderValue: number; contributionPerOrder: number; repeatRate: number };
}
export interface Demand { id: string; n: number; name: string; kind: string; confidence: string; votes: number }

const inr = (n: number) => `${n < 0 ? "−" : ""}₹${Math.abs(Math.round(n * 10) / 10).toLocaleString("en-IN")}`;
const CONF: Record<string, string> = { strong: "Strong public evidence", some: "Some evidence", thin: "Thin evidence", "none-found": "No evidence found yet" };

export function TargetPanel({ target, demo }: { target: Target; demo: boolean }) {
  const { inputs: i, model: m, actual: a } = target;
  const rows: [string, string, string][] = [
    ["Order value", inr(i.orderValue), a.orderValue ? inr(a.orderValue) : "No orders"],
    ["Profit per order before marketing", inr(m.perOrder), a.orderValue ? inr(a.contributionPerOrder) : "No orders"],
    ["Repeat customers", `${Math.round(i.repeatRate * 100)}%`, a.orderValue ? `${a.repeatRate}%` : "No orders"],
  ];
  return (
    <section className="rounded-2xl border border-line p-4" aria-labelledby="target-h">
      <h3 id="target-h" className="font-display text-[1.125rem] font-semibold text-charcoal">Head&apos;s target model against actual</h3>
      <p className="mt-1 max-w-prose text-[0.8125rem] text-graphite">
        At the target inputs the first order earns {inr(m.firstOrder)} and a customer earns {inr(m.cohort)} over a first repeat. ₹{(i.annualRevenue / 1e7).toLocaleString("en-IN")} crore a year needs {m.ordersPerDay.toLocaleString("en-IN")} orders a day. Above {inr(m.breakEvenCac)} per customer the model loses money.
      </p>
      <table className="mt-3 w-full text-[0.8125rem]">
        <thead className="text-left text-graphite"><tr><th className="py-1.5 font-medium">Measure</th><th className="text-right font-medium">Target</th><th className="text-right font-medium">This store{demo ? " (demo data)" : ""}</th></tr></thead>
        <tbody className="divide-y divide-line">
          {rows.map(([k, t, v]) => <tr key={k}><td className="py-1.5 text-charcoal">{k}</td><td className="tnum text-right">{t}</td><td className="tnum text-right">{v}</td></tr>)}
        </tbody>
      </table>
      <p className="mt-2 text-[0.75rem] text-graphite">Actual profit per order is contribution after product, packing, payment, freight, returns and support, before marketing. The target&apos;s ₹{i.directCost} direct cost is the head&apos;s figure.</p>
    </section>
  );
}

export function DemandPanel({ demand }: { demand: Demand[] }) {
  const [all, setAll] = useState(false);
  const max = Math.max(1, ...demand.map((d) => d.votes));
  const total = demand.reduce((n, d) => n + d.votes, 0);
  const shown = all ? demand : demand.slice(0, 10);
  return (
    <section className="rounded-2xl border border-line p-4" aria-labelledby="demand-h">
      <h3 id="demand-h" className="font-display text-[1.125rem] font-semibold text-charcoal">Build It With Us: votes</h3>
      <p className="mt-1 text-[0.8125rem] text-graphite">{total ? `${total.toLocaleString("en-IN")} votes so far.` : "No votes yet. The page is at /build-it-with-us."} One vote per idea per session, so a shopper who clears cookies can vote again.</p>
      <ol className="mt-3 space-y-1.5 text-[0.8125rem]">
        {shown.map((d) => (
          <li key={d.id} className="grid grid-cols-[minmax(0,1fr)_96px_40px] items-center gap-2">
            <span className="truncate" title={`${d.name}. ${CONF[d.confidence] ?? d.confidence}.`}><span className="text-graphite">#{d.n} </span><span className="text-charcoal">{d.name}</span></span>
            <span className="h-2.5 rounded-sm bg-off"><span className="block h-2.5 rounded-sm bg-charcoal/80" style={{ width: `${(d.votes / max) * 100}%` }} /></span>
            <span className="tnum text-right">{d.votes}</span>
          </li>
        ))}
      </ol>
      {demand.length > 10 && (
        <button type="button" className="btn btn-sm btn-outline mt-3" onClick={() => setAll((v) => !v)} aria-expanded={all}>{all ? "Show top 10" : `Show all ${demand.length}`}</button>
      )}
    </section>
  );
}
