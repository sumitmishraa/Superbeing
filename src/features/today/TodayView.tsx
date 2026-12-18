"use client";

/**
 * My Today (Module 26) with My Wins (28) and a light My Journey (27): the logged-in home. One next
 * best move, routine, Food First today, pantry, order status, refill, wins, one thing to learn,
 * Ask SuperGuide. No endless feed. No outcome tracking (no pseudo-medical scores).
 */

import Link from "next/link";
import { useEffect, useState } from "react";
import { PRODUCT_BY_SLUG, formatINR } from "@/data/products";
import { GOAL_BY_ID } from "@/data/truth/goals";
import { SLOTS } from "@/data/truth/graph";
import { LEARN } from "@/data/truth/learn";
import type { Placement } from "@/engines/advisor";
import { useApi, useMe } from "@/lib/api";
import { track } from "@/lib/analytics";
import { useStore } from "@/lib/store";
import { PreviewTag, SectionHead, Verdict } from "@/components/sb/Kit";
import { PageHeader } from "@/components/sb/PageHeader";
import { toolCrumbs } from "@/data/universe";

interface PItem { id: string; slug: string | null; label: string; status: string; refill: { remaining: number; status: string; daysLeft: number } }
interface ORow { id: string; status: string; total: number; paymentStatus: string; discount: number; placedAt: string }
interface SRow { id: string; skips: number; status: string }

export function TodayView() {
  const { data: me } = useMe();
  const { data: pantry } = useApi<{ items: PItem[]; analysis: { review: { needed: boolean } } }>("/api/pantry");
  const { data: orders } = useApi<{ orders: ORow[] }>("/api/orders");
  const { data: subs } = useApi<{ subscriptions: SRow[] }>("/api/subscriptions");
  const add = useStore((s) => s.addToCart);
  const [flow, setFlow] = useState<Placement[]>([]);
  const [water, setWater] = useState(0);
  const [dayIndex, setDayIndex] = useState(0);
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- device storage and today's date are read after mount so SSR and hydration match
      setDayIndex(Math.floor(Date.now() / 864e5));
      setFlow(JSON.parse(localStorage.getItem("sb-flow") ?? "[]"));
      setWater(Number(localStorage.getItem(`sb-water-${new Date().toISOString().slice(0, 10)}`) ?? 0));
    } catch {
      /* ignore */
    }
    track("today_view", {});
  }, []);
  const glass = () => {
    const n = water + 1;
    setWater(n);
    localStorage.setItem(`sb-water-${new Date().toISOString().slice(0, 10)}`, String(n));
    track("hydration_checkin", { n });
  };

  const items = pantry?.items.filter((i) => i.status === "active") ?? [];
  const due = items.find((i) => i.refill.status === "refill-now" || i.refill.status === "out");
  const pending = orders?.orders.find((o) => o.paymentStatus === "pending");
  const live = orders?.orders.find((o) => !["delivered", "cancelled", "refunded"].includes(o.status));
  const goalId = me?.profile?.goals[0] ?? "daily-basics";
  const goal = GOAL_BY_ID[goalId];
  const learn = LEARN[dayIndex % LEARN.length];

  const move = pending
    ? { title: "Finish paying for your order", href: `/track/${pending.id}`, cta: "Pay now" }
    : due
      ? { title: `${due.label} is running out`, href: "/pantry", cta: "Check & refill" }
      : pantry?.analysis.review.needed
        ? { title: "Your pantry has an overlap worth checking", href: "/pantry", cta: "See why" }
        : items.length === 0
          ? { title: "Find one place to start", href: "/find", cta: "Find my fit" }
          : { title: `Food First today: ${goal?.food[dayIndex % (goal?.food.length || 1)] ?? "a colourful plate"}`, href: `/food-first?goal=${goalId}`, cta: "Build my plate" };

  const saved = (orders?.orders ?? []).reduce((n, o) => n + o.discount, 0);
  const skipped = (subs?.subscriptions ?? []).reduce((n, s) => n + s.skips, 0);

  return (
    <div className="pb-24">
      <PageHeader
        crumbs={toolCrumbs("/today", "My today")}
        title={me?.user.name ? `Hi ${me.user.name.split(" ")[0]}` : "Your day"}
        aside={<p className="flex items-center gap-3 text-[0.875rem] text-graphite"><PreviewTag /> One next move at a time, from what you told us.</p>}
      />
      <div className="wrap mt-10 md:mt-14">

      <section className="rounded-2xl bg-charcoal p-6 text-snow md:p-8">
        <p className="text-[0.875rem] opacity-70">Next best move</p>
        <p className="mt-1 font-display text-[1.5rem] leading-tight font-semibold">{move.title}</p>
        <Link href={move.href} className="btn mt-4">{move.cta}</Link>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="rounded-2xl border border-line p-5 lg:col-span-2">
          <div className="flex items-center justify-between"><h2 className="h-section">My routine</h2><Link href="/flow" className="link-u text-[0.875rem]">Edit</Link></div>
          {flow.length ? (
            <ol className="mt-3 space-y-1.5">
              {SLOTS.filter((s) => flow.some((p) => p.slot === s.id)).map((s) => (
                <li key={s.id} className="flex gap-3 text-[0.9375rem]"><span className="tnum w-14 shrink-0 text-graphite">{s.time}</span><span className="font-medium text-charcoal">{s.label}:</span> {flow.filter((p) => p.slot === s.id).map((p) => PRODUCT_BY_SLUG[p.slug]?.name).join(", ")}</li>
              ))}
            </ol>
          ) : (
            <p className="mt-2 text-[0.9375rem] text-graphite">No routine yet. <Link href="/flow" className="link-u">Build my flow</Link>.</p>
          )}
        </section>
        <section className="rounded-2xl border border-line p-5">
          <h2 className="h-section">Hydration</h2>
          <p className="mt-1 text-[0.9375rem]"><span className="tnum font-display text-[2rem] font-semibold text-charcoal">{water}</span> glasses today</p>
          <button type="button" className="btn btn-sm mt-2" onClick={glass}>+1 glass</button>
        </section>
        <section className="rounded-2xl border border-line p-5">
          <h2 className="h-section">My products</h2>
          <ul className="mt-2 space-y-2 text-[0.9375rem]">
            {items.slice(0, 5).map((i) => (
              <li key={i.id} className="flex items-center justify-between gap-2">
                <span className="truncate">{i.label}</span>
                <span className="tnum shrink-0 text-[0.8125rem] text-graphite">{i.refill.remaining} left</span>
              </li>
            ))}
            {!items.length && <li className="text-graphite">Nothing yet.</li>}
          </ul>
          {due?.slug && <button type="button" className="btn btn-sm mt-3" onClick={() => add(due.slug!)}>Refill {PRODUCT_BY_SLUG[due.slug]?.name}</button>}
          <Link href="/pantry" className="link-u mt-3 block text-[0.875rem]">My pantry</Link>
        </section>
        <section className="rounded-2xl border border-line p-5">
          <h2 className="h-section">Order status</h2>
          {live ? (
            <div className="mt-2"><Verdict tone="neutral">{live.status.replace(/-/g, " ")}</Verdict><p className="mt-2 text-[0.9375rem]">{live.id} · {formatINR(live.total)}</p><Link className="link-u text-[0.875rem]" href={`/track/${live.id}`}>Track</Link></div>
          ) : (
            <p className="mt-2 text-[0.9375rem] text-graphite">No open orders.</p>
          )}
        </section>
        <section className="rounded-2xl border border-line p-5">
          <h2 className="h-section">My wins</h2>
          <ul className="mt-2 space-y-1.5 text-[0.9375rem]">
            <li>Saved so far: <span className="tnum font-semibold text-save">{formatINR(saved)}</span></li>
            <li>Unneeded deliveries skipped: <span className="tnum font-semibold">{skipped}</span></li>
            <li>Water today: <span className="tnum font-semibold">{water}</span> glasses</li>
            <li>Routine moments a day: <span className="tnum font-semibold">{new Set(flow.map((p) => p.slot)).size}</span></li>
          </ul>
        </section>
        <section className="rounded-2xl bg-off p-5 lg:col-span-2">
          <p className="label">One thing to learn today</p>
          <Link href={`/learn/${learn.slug}`} className="mt-1 block font-display text-[1.25rem] font-semibold text-charcoal hover:text-accent">{learn.question}</Link>
          <p className="mt-1 text-[0.9375rem]">{learn.short}</p>
        </section>
        <section className="rounded-2xl border border-line p-5">
          <SectionHead title="Ask SuperGuide" />
          <Link className="btn btn-sm mt-3" href="/guide">Ask a question</Link>
        </section>
      </div>
      </div>
    </div>
  );
}
