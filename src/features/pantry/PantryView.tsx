"use client";

/**
 * My Pantry (Module 22) + Predictive Refill (23) + Stay Stocked subscriptions (24) with the
 * Subscription Value Guardian (25). Every refill prompt asks "still have enough?" first.
 */

import Link from "next/link";
import { useState } from "react";
import { LIVE_PRODUCTS, PRODUCT_BY_SLUG, formatINR } from "@/data/products";
import type { StackAnalysis } from "@/engines/overlap";
import { api, useApi } from "@/lib/api";
import { track } from "@/lib/analytics";
import { useStore } from "@/lib/store";
import { Empty, SectionHead, Verdict, type Tone } from "@/components/sb/Kit";
import { StackReport } from "@/components/sb/StackReport";
import { PageHeader } from "@/components/sb/PageHeader";
import { toolCrumbs } from "@/data/universe";

interface PantryItem {
  id: string;
  slug: string | null;
  label: string;
  brand: string;
  owner: string;
  servingsTotal: number;
  servingsPerDay: number;
  batch: string | null;
  expiry: string | null;
  status: string;
  unopened: number;
  subscriptionId: string | null;
  source: string;
  refill: { remaining: number; daysLeft: number; runOut: string; refillBy: string; status: "plenty" | "refill-soon" | "refill-now" | "out" | "on-its-way" };
}
interface Sub {
  id: string;
  whatsappAlerts?: boolean;
  mandate?: string;
  slug: string;
  option: string;
  qty: number;
  everyDays: number;
  nextShipAt: string;
  status: string;
  guardian: { decision: "ship" | "delay" | "reduce" | "pause"; reasons: string[] } | null;
}

const REFILL: Record<PantryItem["refill"]["status"], { label: string; tone: Tone }> = {
  plenty: { label: "Plenty left", tone: "good" },
  "refill-soon": { label: "Refill soon", tone: "warn" },
  "refill-now": { label: "Refill now", tone: "stop" },
  out: { label: "Finished", tone: "neutral" },
  "on-its-way": { label: "On its way", tone: "neutral" },
};
const date = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

function ItemCard({ it, onAction }: { it: PantryItem; onAction: (id: string, action: string, value?: unknown) => Promise<void> }) {
  const [asking, setAsking] = useState(false);
  const [left, setLeft] = useState(String(it.refill.remaining));
  const add = useStore((s) => s.addToCart);
  const pct = Math.round((it.refill.remaining / it.servingsTotal) * 100);
  const r = REFILL[it.refill.status];
  return (
    <li className="rounded-2xl border border-line p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-display text-[1.125rem] font-semibold text-charcoal">{it.label}</p>
          <p className="text-[0.8125rem] text-graphite">{it.brand} · for {it.owner}{it.batch ? ` · batch ${it.batch}` : ""}{it.expiry ? ` · exp ${it.expiry}` : ""}{it.unopened ? ` · ${it.unopened} unopened` : ""}</p>
        </div>
        <Verdict tone={it.status === "paused" ? "neutral" : r.tone}>{it.status === "paused" ? "Paused" : r.label}</Verdict>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-off" role="meter" aria-valuemin={0} aria-valuemax={it.servingsTotal} aria-valuenow={it.refill.remaining} aria-label="Servings remaining">
        <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
      </div>
      <p className="mt-1.5 text-[0.8125rem]">
        <span className="tnum font-semibold text-charcoal">{it.refill.remaining}</span> of {it.servingsTotal} servings left
        {it.refill.status !== "on-its-way" && it.refill.status !== "out" ? ` · runs out about ${date(it.refill.runOut)} · reorder by ${date(it.refill.refillBy)}` : ""}
      </p>
      {asking ? (
        <form className="mt-3 flex flex-wrap items-center gap-2" onSubmit={async (e) => (e.preventDefault(), await onAction(it.id, "used", it.servingsTotal - Number(left)), setAsking(false))}>
          <label htmlFor={`left-${it.id}`} className="text-[0.875rem]">Servings actually left</label>
          <input id={`left-${it.id}`} inputMode="numeric" className="w-20 rounded-lg border border-line px-2 py-1" value={left} onChange={(e) => setLeft(e.target.value.replace(/\D/g, ""))} />
          <button className="btn btn-sm" type="submit">Update</button>
        </form>
      ) : (
        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" className="btn btn-sm btn-off" onClick={() => setAsking(true)}>Still have enough?</button>
          {it.slug && PRODUCT_BY_SLUG[it.slug]?.status === "live" && (it.refill.status === "refill-now" || it.refill.status === "refill-soon" || it.refill.status === "out") && (
            <button type="button" className="btn btn-sm" onClick={() => (add(it.slug!), track("refill_add", { slug: it.slug }))}>Reorder · {formatINR(PRODUCT_BY_SLUG[it.slug].price)}</button>
          )}
          {it.status === "paused" ? (
            <button type="button" className="btn btn-sm btn-outline" onClick={() => onAction(it.id, "resume")}>Resume</button>
          ) : (
            <button type="button" className="btn btn-sm btn-outline" onClick={() => onAction(it.id, "pause")}>Pause</button>
          )}
          {it.subscriptionId && <button type="button" className="btn btn-sm btn-outline" onClick={() => onAction(it.id, "delay", 7)}>Delay refill a week</button>}
          <button type="button" className="link-u text-[0.8125rem]" onClick={() => onAction(it.id, "finished")}>Finished</button>
          <button type="button" className="link-u text-[0.8125rem]" onClick={() => onAction(it.id, "remove")}>Remove</button>
        </div>
      )}
    </li>
  );
}

function Subscriptions() {
  const { data, setData } = useApi<{ subscriptions: Sub[] }>("/api/subscriptions");
  const act = async (id: string, action: string, value?: unknown) => {
    setData(await api("/api/subscriptions", { method: "PATCH", body: { id, action, value } }));
    track("subscription_action", { action });
  };
  const subs = data?.subscriptions ?? [];
  return (
    <section className="mt-14" aria-labelledby="subs-h">
      <SectionHead id="subs-h" kicker="Stay stocked" title="Deliveries that wait for you" sub="Before each delivery we check what you still have. Skip, delay, change or cancel in one tap. No calls, no maze." />
      {subs.length === 0 ? (
        <div className="mt-5"><Empty title="No regular deliveries">Choose monthly auto-delivery on any product, or build a mix on the <a className="link-u" href="/subscribe">Subscribe</a> page, to save 15% and get a WhatsApp heads-up before each dispatch.</Empty></div>
      ) : (
        <ul className="mt-5 space-y-3">
          {subs.map((s) => (
            <li key={s.id} className="rounded-2xl border border-line p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-display text-[1.125rem] font-semibold text-charcoal">{PRODUCT_BY_SLUG[s.slug]?.name}</p>
                  <p className="text-[0.8125rem] text-graphite">{s.qty} × {s.option === "trial" ? "trial pack" : "pack"} every {s.everyDays} days · next {s.status === "active" ? date(s.nextShipAt) : "paused"}</p>
                </div>
                {s.guardian && <Verdict tone={s.guardian.decision === "ship" ? "good" : "warn"}>{s.guardian.decision === "ship" ? "Ship as planned" : s.guardian.decision === "delay" ? "We suggest: delay" : s.guardian.decision === "reduce" ? "We suggest: reduce" : "We suggest: pause"}</Verdict>}
              </div>
              {s.guardian && <p className="mt-2 text-[0.875rem]">{s.guardian.reasons.join(" ")}</p>}
              <div className="mt-3 flex flex-wrap items-center gap-2">
                {s.guardian?.decision === "delay" && <button type="button" className="btn btn-sm" onClick={() => act(s.id, "delay", 14)}>Delay 2 weeks</button>}
                {s.guardian?.decision === "reduce" && <button type="button" className="btn btn-sm" onClick={() => act(s.id, "qty", 1)}>Reduce to 1</button>}
                <button type="button" className="btn btn-sm btn-outline" onClick={() => act(s.id, "skip")}>Skip next</button>
                <button type="button" className="btn btn-sm btn-outline" onClick={() => act(s.id, "delay", 7)}>Delay a week</button>
                {s.status === "active" ? <button type="button" className="btn btn-sm btn-outline" onClick={() => act(s.id, "pause")}>Pause</button> : <button type="button" className="btn btn-sm btn-outline" onClick={() => act(s.id, "resume")}>Resume</button>}
                <label className="sr-only" htmlFor={`freq-${s.id}`}>Frequency</label>
                <select id={`freq-${s.id}`} className="rounded-full border border-line px-3 py-1.5 text-[0.8125rem]" value={s.everyDays} onChange={(e) => act(s.id, "frequency", Number(e.target.value))}>
                  {[15, 30, 45, 60, 90].map((d) => <option key={d} value={d}>Every {d} days</option>)}
                </select>
                {PRODUCT_BY_SLUG[s.slug]?.trialPack && <button type="button" className="link-u text-[0.8125rem]" onClick={() => act(s.id, "pack", s.option === "trial" ? "standard" : "trial")}>Switch to {s.option === "trial" ? "full pack" : "trial pack"}</button>}
                <button type="button" className="link-u text-[0.8125rem] text-accent" onClick={() => act(s.id, "cancel")}>Cancel</button>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line pt-3 text-[0.8125rem]">
                <label className="check !py-0">
                  <input type="checkbox" checked={s.whatsappAlerts !== false} onChange={(e) => act(s.id, "alerts", e.target.checked)} />
                  WhatsApp heads-up 3 days before each dispatch
                </label>
                <span className="text-graphite">UPI Autopay: {s.mandate === "active" ? "active" : s.mandate === "failed" ? "needs attention" : "set up at your next payment"}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function PantryView() {
  const { data, setData, loading } = useApi<{ items: PantryItem[]; analysis: StackAnalysis }>("/api/pantry");
  const [slug, setSlug] = useState(LIVE_PRODUCTS[0].slug);
  const [left, setLeft] = useState("30");
  const [owner, setOwner] = useState("me");
  const act = async (id: string, action: string, value?: unknown) => {
    setData(await api("/api/pantry", { method: "PATCH", body: { id, action, value } }));
    track("pantry_action", { action });
  };
  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    const p = PRODUCT_BY_SLUG[slug];
    const total = parseInt(p.packCount, 10) || 30;
    await api("/api/pantry", { body: { slug, servingsTotal: total, usedSoFar: Math.max(0, total - (Number(left) || 0)), owner } });
    setData(await api("/api/pantry"));
    track("pantry_add", { slug });
  };
  const items = data?.items ?? [];
  return (
    <div className="pb-24">
      <PageHeader crumbs={toolCrumbs("/pantry", "My pantry")} title="What you have, and when you'll need more" lead="Orders land here automatically. Add anything else you take, any brand, so overlap and refills stay honest." />
      <div className="wrap mt-10 md:mt-14">
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          {loading ? (
            <p className="text-graphite">Loading…</p>
          ) : items.length === 0 ? (
            <Empty title="Your pantry is empty">Add what you already take below, or <Link className="link-u" href="/scan">scan a label</Link>.</Empty>
          ) : (
            <ul className="space-y-3">{items.map((it) => <ItemCard key={it.id} it={it} onAction={act} />)}</ul>
          )}
          <form onSubmit={add} className="mt-6 grid gap-2 rounded-2xl bg-off p-4 sm:grid-cols-[1fr_auto_auto_auto] sm:items-end">
            <label className="text-[0.8125rem]">
              <span className="label block">Superbeing product</span>
              <select className="mt-1 w-full rounded-lg border border-line bg-snow p-2" value={slug} onChange={(e) => setSlug(e.target.value)}>
                {LIVE_PRODUCTS.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}
              </select>
            </label>
            <label className="text-[0.8125rem]">
              <span className="label block">Servings left</span>
              <input className="mt-1 w-24 rounded-lg border border-line bg-snow p-2" inputMode="numeric" value={left} onChange={(e) => setLeft(e.target.value.replace(/\D/g, ""))} />
            </label>
            <label className="text-[0.8125rem]">
              <span className="label block">For</span>
              <select className="mt-1 rounded-lg border border-line bg-snow p-2" value={owner} onChange={(e) => setOwner(e.target.value)}>
                {["me", "partner", "parent", "child"].map((o) => <option key={o}>{o}</option>)}
              </select>
            </label>
            <button className="btn btn-sm" type="submit">Add</button>
            <p className="text-[0.8125rem] text-graphite sm:col-span-4">Other brands: <Link href="/scan" className="link-u">scan or type the label</Link>.</p>
          </form>
          <Subscriptions />
        </div>
        <aside className="lg:col-span-5">
          <p className="label mb-3">Your pantry, checked</p>
          {data?.analysis && items.length > 0 ? <StackReport analysis={data.analysis} /> : <p className="text-[0.875rem] text-graphite">Add two or more items to see overlap.</p>}
          {items.length > 1 && <Link href={`/flow?skus=${items.filter((i) => i.slug).map((i) => i.slug).join(",")}`} className="btn btn-outline mt-5">Simplify my routine</Link>}
        </aside>
      </div>
      </div>
    </div>
  );
}
