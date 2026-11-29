"use client";

/**
 * CRO console: revenue per visitor (RPV) first, because conversion rate alone can be gamed and falls
 * naturally as cold traffic grows. Daily RPV with shipped changes marked, this week against last,
 * the funnel by unique visitor with the drop-off at each step, and RPV per landing page and campaign.
 */

import { useState } from "react";
import { api } from "@/lib/api";

export interface Cro {
  days: number;
  daily: { day: string; visitors: number; revenue: number; orders: number; rpv: number }[];
  thisWeek: Span;
  lastWeek: Span;
  funnel: { step: string; visitors: number; fromPrevious: number }[];
  byLanding: Group[];
  byCampaign: Group[];
  changes: { date: string; label: string }[];
}
interface Span {
  visitors: number;
  revenue: number;
  orders: number;
  rpv: number;
  aov: number;
  ordersPerVisitor: number;
}
interface Group {
  key: string;
  visitors: number;
  orders: number;
  revenue: number;
  rpv: number;
}

const inr = (n: number, dp = 0) => `₹${n.toLocaleString("en-IN", { maximumFractionDigits: dp, minimumFractionDigits: dp })}`;

function Delta({ now, before }: { now: number; before: number }) {
  if (!before) return <span className="text-graphite">no prior week</span>;
  const d = ((now - before) / before) * 100;
  return <span className={d >= 0 ? "text-save" : "text-[#b3261e]"}>{`${d >= 0 ? "+" : ""}${d.toFixed(1)}% vs last week`}</span>;
}

function GroupTable({ title, rows, label }: { title: string; rows: Group[]; label: string }) {
  return (
    <section className="rounded-2xl border border-line p-4">
      <h3 className="font-display text-[1.125rem] font-semibold text-charcoal">{title}</h3>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[420px] text-[0.8125rem]">
          <thead className="text-left text-graphite">
            <tr>
              <th className="py-1.5 font-medium">{label}</th>
              <th className="text-right font-medium">Visitors</th>
              <th className="text-right font-medium">Orders</th>
              <th className="text-right font-medium">Revenue</th>
              <th className="text-right font-medium">RPV</th>
            </tr>
          </thead>
          <tbody>
            {rows.length ? (
              rows.map((r) => (
                <tr key={r.key} className="border-t border-line">
                  <td className="py-1.5 text-charcoal">{r.key}</td>
                  <td className="tnum text-right">{r.visitors}</td>
                  <td className="tnum text-right">{r.orders}</td>
                  <td className="tnum text-right">{inr(r.revenue)}</td>
                  <td className="tnum text-right font-semibold text-charcoal">{inr(r.rpv, 2)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="py-3 text-graphite">
                  No visits recorded yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function CroPanel({ cro, onChange }: { cro: Cro; onChange: () => void }) {
  const [label, setLabel] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [err, setErr] = useState<string | null>(null);
  const max = Math.max(0.01, ...cro.daily.map((d) => d.rpv));
  const changeDays = new Set(cro.changes.map((c) => c.date));
  const t = cro.thisWeek;
  const l = cro.lastWeek;

  const log = async () => {
    setErr(null);
    try {
      await api("/api/admin", { body: { action: "cro_change", label, date } });
      setLabel("");
      onChange();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Couldn't save.");
    }
  };

  const cards: [string, string, React.ReactNode][] = [
    ["RPV (7 days)", inr(t.rpv, 2), <Delta key="d" now={t.rpv} before={l.rpv} />],
    ["Visitors", String(t.visitors), <Delta key="d" now={t.visitors} before={l.visitors} />],
    ["Orders per 100 visitors", t.ordersPerVisitor.toFixed(2), <Delta key="d" now={t.ordersPerVisitor} before={l.ordersPerVisitor} />],
    ["AOV", inr(t.aov), <Delta key="d" now={t.aov} before={l.aov} />],
    ["Revenue (7 days)", inr(t.revenue), <Delta key="d" now={t.revenue} before={l.revenue} />],
  ];

  return (
    <section className="space-y-6" aria-labelledby="cro-h">
      <div>
        <h2 id="cro-h" className="font-display text-[1.5rem] font-semibold text-charcoal">
          Revenue per visitor
        </h2>
        <p className="mt-1 max-w-[70ch] text-[0.875rem] text-graphite">
          The one number to judge changes by. Conversion rate and AOV can rise while the business earns less; RPV can&apos;t. Log every change you ship, then compare
          the week before and after.
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {cards.map(([k, v, d]) => (
          <div key={k} className="rounded-xl bg-off p-3">
            <dt className="text-[0.75rem] text-graphite">{k}</dt>
            <dd className="tnum font-display text-[1.375rem] font-semibold text-charcoal">{v}</dd>
            <dd className="text-[0.75rem]">{d}</dd>
          </div>
        ))}
      </dl>

      <section className="rounded-2xl border border-line p-4">
        <h3 className="font-display text-[1.125rem] font-semibold text-charcoal">Daily RPV, last {cro.days} days</h3>
        <div className="mt-4 flex h-40 items-end gap-[3px]" role="img" aria-label="Daily revenue per visitor bar chart">
          {cro.daily.map((d) => (
            <div key={d.day} className="group relative flex h-full flex-1 flex-col justify-end" title={`${d.day}: ${inr(d.rpv, 2)} RPV, ${d.visitors} visitors, ${inr(d.revenue)}`}>
              {changeDays.has(d.day) && <span className="absolute inset-y-0 left-0 border-l-2 border-dashed border-accent" aria-hidden />}
              <div className="rounded-t-sm bg-accent/80 transition-colors group-hover:bg-accent" style={{ height: `${Math.max(2, (d.rpv / max) * 100)}%` }} />
            </div>
          ))}
        </div>
        <div className="mt-1 flex justify-between text-[0.6875rem] text-graphite">
          <span>{cro.daily[0]?.day}</span>
          <span>Dashed line = a logged change</span>
          <span>{cro.daily.at(-1)?.day}</span>
        </div>
        <div className="mt-4 flex flex-wrap items-end gap-2 border-t border-line pt-4">
          <label className="field min-w-[16rem] flex-1">
            <span>What changed (shipped)</span>
            <input value={label} onChange={(e) => setLabel(e.target.value)} maxLength={120} placeholder="e.g. Free delivery moved to ₹2,999" />
          </label>
          <label className="field w-[11rem]">
            <span>Date</span>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          <button type="button" className="btn btn-sm" onClick={log} disabled={!label.trim()}>
            Log change
          </button>
          {err && <p className="field-error w-full">{err}</p>}
        </div>
        {cro.changes.length > 0 && (
          <ul className="mt-3 space-y-1 text-[0.8125rem]">
            {cro.changes
              .slice()
              .reverse()
              .map((c, i) => (
                <li key={i}>
                  <span className="tnum text-graphite">{c.date}</span> · {c.label}
                </li>
              ))}
          </ul>
        )}
      </section>

      <section className="rounded-2xl border border-line p-4">
        <h3 className="font-display text-[1.125rem] font-semibold text-charcoal">Funnel by visitor (30 days)</h3>
        <ol className="mt-3 grid gap-2 md:grid-cols-5">
          {cro.funnel.map((f, i) => (
            <li key={f.step} className="rounded-xl bg-off p-3">
              <p className="text-[0.75rem] text-graphite">{f.step}</p>
              <p className="tnum font-display text-[1.25rem] font-semibold text-charcoal">{f.visitors}</p>
              {i > 0 && <p className={`text-[0.75rem] ${f.fromPrevious < 30 ? "text-[#b3261e]" : "text-graphite"}`}>{f.fromPrevious}% of the step before</p>}
            </li>
          ))}
        </ol>
        <p className="mt-2 text-[0.75rem] text-graphite">The step with the lowest share is the biggest leak. Fix that one first.</p>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <GroupTable title="By landing page" rows={cro.byLanding} label="Landing page" />
        <GroupTable title="By campaign (utm_campaign)" rows={cro.byCampaign} label="Campaign" />
      </div>
    </section>
  );
}
