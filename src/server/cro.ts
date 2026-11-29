/**
 * CRO numbers for Admin, built on revenue per visitor (RPV), the store's north star.
 *
 * Visitors are unique anonymous `vid`s from first-party page views (lib/analytics.ts). Revenue is the
 * total of non-cancelled orders placed that day. RPV = revenue / visitors. The funnel counts unique
 * visitors reaching each step, so each drop-off is a real share of people, not of page loads.
 * Per landing page and per campaign, revenue comes from `purchase` events, which carry the session's
 * landing page and utm_campaign. Changes the team ships are logged with a date so their effect on RPV
 * can be read as before/after (the "ship it and measure" method for stores this size).
 */

import { and, eq, gte, inArray } from "drizzle-orm";
import { db, schema } from "./db/client";

const STEPS = [
  { name: "page_view", label: "Visited" },
  { name: "pdp_view", label: "Viewed a product" },
  { name: "add_to_cart", label: "Added to cart" },
  { name: "checkout_start", label: "Started checkout" },
  { name: "purchase", label: "Bought" },
] as const;

export interface CroChange {
  date: string;
  label: string;
}

const dayOf = (iso: string) => iso.slice(0, 10);

export async function croReport(days = 30) {
  const since = new Date(Date.now() - days * 864e5).toISOString();
  const evs = await db
    .select({ name: schema.events.name, props: schema.events.props, at: schema.events.at })
    .from(schema.events)
    .where(and(gte(schema.events.at, since), inArray(schema.events.name, STEPS.map((s) => s.name))));
  const orders = await db.select({ placedAt: schema.orders.placedAt, total: schema.orders.total, status: schema.orders.status }).from(schema.orders).where(gte(schema.orders.placedAt, since));
  const changesRow = await db.query.settings.findFirst({ where: eq(schema.settings.key, "croChanges") });
  const changes = (Array.isArray(changesRow?.value) ? changesRow.value : []) as CroChange[];

  const vidOf = (p: unknown) => (p && typeof p === "object" && typeof (p as { vid?: unknown }).vid === "string" ? (p as { vid: string }).vid : null);
  const str = (p: unknown, k: string) => (p && typeof p === "object" && typeof (p as Record<string, unknown>)[k] === "string" ? ((p as Record<string, string>)[k] as string) : null);
  const num = (p: unknown, k: string) => (p && typeof p === "object" && typeof (p as Record<string, unknown>)[k] === "number" ? ((p as Record<string, number>)[k] as number) : 0);

  // Daily visitors and revenue.
  const keys = Array.from({ length: days }, (_, i) => dayOf(new Date(Date.now() - (days - 1 - i) * 864e5).toISOString()));
  const visitorsByDay = new Map<string, Set<string>>(keys.map((k) => [k, new Set()]));
  const revenueByDay = new Map<string, number>(keys.map((k) => [k, 0]));
  const ordersByDay = new Map<string, number>(keys.map((k) => [k, 0]));
  for (const e of evs) {
    const v = vidOf(e.props);
    if (e.name === "page_view" && v) visitorsByDay.get(dayOf(e.at))?.add(v);
  }
  for (const o of orders) {
    if (o.status === "cancelled") continue;
    const d = dayOf(o.placedAt);
    if (!revenueByDay.has(d)) continue;
    revenueByDay.set(d, (revenueByDay.get(d) ?? 0) + o.total);
    ordersByDay.set(d, (ordersByDay.get(d) ?? 0) + 1);
  }
  const daily = keys.map((d) => {
    const visitors = visitorsByDay.get(d)!.size;
    const revenue = revenueByDay.get(d)!;
    return { day: d, visitors, revenue, orders: ordersByDay.get(d)!, rpv: visitors ? Math.round((revenue / visitors) * 100) / 100 : 0 };
  });

  // This week against the week before.
  const span = (from: number, to: number) => {
    const slice = daily.slice(from, to);
    const vis = new Set<string>();
    for (const d of keys.slice(from, to)) for (const v of visitorsByDay.get(d)!) vis.add(v);
    const revenue = slice.reduce((n, d) => n + d.revenue, 0);
    const ord = slice.reduce((n, d) => n + d.orders, 0);
    return { visitors: vis.size, revenue, orders: ord, rpv: vis.size ? Math.round((revenue / vis.size) * 100) / 100 : 0, aov: ord ? Math.round(revenue / ord) : 0, ordersPerVisitor: vis.size ? Math.round((ord / vis.size) * 10000) / 100 : 0 };
  };
  const thisWeek = span(days - 7, days);
  const lastWeek = span(days - 14, days - 7);

  // Funnel by unique visitor.
  const reached = new Map<string, Set<string>>(STEPS.map((s) => [s.name, new Set()]));
  for (const e of evs) {
    const v = vidOf(e.props);
    if (v) reached.get(e.name)?.add(v);
  }
  const funnel = STEPS.map((s, i) => {
    const n = reached.get(s.name)!.size;
    const prev = i ? reached.get(STEPS[i - 1].name)!.size : n;
    return { step: s.label, visitors: n, fromPrevious: prev ? Math.round((n / prev) * 1000) / 10 : 0 };
  });

  // Per landing page and per campaign: visitors whose session started there, and purchase revenue.
  const group = (key: "lp" | "cmp") => {
    const vis = new Map<string, Set<string>>();
    const rev = new Map<string, number>();
    const buys = new Map<string, number>();
    for (const e of evs) {
      const k = str(e.props, key) ?? "(none)";
      const v = vidOf(e.props);
      if (e.name === "page_view" && v) {
        if (!vis.has(k)) vis.set(k, new Set());
        vis.get(k)!.add(v);
      }
      if (e.name === "purchase") {
        rev.set(k, (rev.get(k) ?? 0) + num(e.props, "value"));
        buys.set(k, (buys.get(k) ?? 0) + 1);
      }
    }
    return [...vis.entries()]
      .map(([k, s]) => ({ key: k, visitors: s.size, orders: buys.get(k) ?? 0, revenue: rev.get(k) ?? 0, rpv: s.size ? Math.round(((rev.get(k) ?? 0) / s.size) * 100) / 100 : 0 }))
      .sort((a, b) => b.visitors - a.visitors)
      .slice(0, 15);
  };

  return { days, daily, thisWeek, lastWeek, funnel, byLanding: group("lp"), byCampaign: group("cmp"), changes: changes.slice(-30) };
}

export async function addCroChange(label: string, date: string) {
  const row = await db.query.settings.findFirst({ where: eq(schema.settings.key, "croChanges") });
  const list = (Array.isArray(row?.value) ? row.value : []) as CroChange[];
  const next = [...list, { date, label }].slice(-100);
  await db.insert(schema.settings).values({ key: "croChanges", value: next }).onConflictDoUpdate({ target: schema.settings.key, set: { value: next } });
  return next;
}
