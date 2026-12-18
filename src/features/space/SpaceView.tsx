"use client";

/**
 * My space (v10 Care). What you spend on nutrition each month, what you saved and what runs out next,
 * worked out from the orders on this device. The next refill is one tap from the bag; monthly is only
 * added when it is tapped. Super Play badges and the last Food check are read from this device too.
 */

import Image from "next/image";
import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { Bar, Care, NextStep, Reveal, RingMeter, Slip, SlipRow, ToolHero } from "@/components/care";
import { SPACE_EMPTY, SPACE_FOOD, SPACE_HERO, SPACE_LOADING, SPACE_MORE, SPACE_NEXT, SPACE_NEXT_STEP, SPACE_PLAY, SPACE_SPEND } from "@/data/copy/space";
import { BADGES } from "@/data/play";
import { PRODUCT_BY_SLUG } from "@/data/products";
import { toolCrumbs } from "@/data/universe";
import { predictRefill } from "@/engines/advisor";
import { BADGE_KEY, useList } from "@/features/play/store";
import { track } from "@/lib/analytics";
import { packDays, packLabel, quote, unitPrice } from "@/lib/pricing";
import { useHydrated, useStore, type CartLine } from "@/lib/store";

const DAY = 864e5;
const DELIVERY_DAYS = 4;
const FOOD_KEY = "sb-food-last";
const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const day = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
const monthName = (d: Date) => d.toLocaleDateString("en-IN", { month: "short" });

/* The clock is read on the client only (the prerender sees 0), once per visit. */
let visitStart = 0;
const noSubscribe = () => () => {};
const clientNow = () => (visitStart ||= Date.now());
const serverNow = () => 0;

/* The last Food check lives in localStorage; read after mount only. */
type FoodLast = { protein: number; proteinTarget: number; fibre: number; fibreTarget: number; at: string };
function parseFood(raw: string): FoodLast | null {
  try {
    const v = JSON.parse(raw);
    const ok = ["protein", "proteinTarget", "fibre", "fibreTarget"].every((k) => typeof v?.[k] === "number" && Number.isFinite(v[k])) && typeof v?.at === "string" && !Number.isNaN(Date.parse(v.at));
    return ok ? (v as FoodLast) : null;
  } catch {
    return null;
  }
}
function foodSubscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
}
const foodSnapshot = () => {
  try {
    return localStorage.getItem(FOOD_KEY) ?? "";
  } catch {
    return "";
  }
};

type Refill = { slug: string; option: CartLine["option"]; qty: number; total: number } & ReturnType<typeof predictRefill>;

export function SpaceView() {
  const hydrated = useHydrated();
  const orders = useStore((s) => s.orders);
  const addToCart = useStore((s) => s.addToCart);
  const now = useSyncExternalStore(noSubscribe, clientNow, serverNow);
  const badges = useList(BADGE_KEY);
  const foodRaw = useSyncExternalStore(foodSubscribe, foodSnapshot, () => "");
  const food = useMemo(() => parseFood(foodRaw), [foodRaw]);

  const stats = useMemo(() => {
    const within = (days: number) => orders.filter((o) => now - Date.parse(o.placedAt) <= days * DAY);
    const month = within(30);
    const quarter = within(90);
    const spent = month.reduce((n, o) => n + o.total, 0);
    // Average over the months you have actually been ordering (1 to 3), so a new customer is not divided by 3.
    const first = quarter.length ? Math.min(...quarter.map((o) => Date.parse(o.placedAt))) : now;
    const months = Math.min(3, Math.max(1, Math.ceil((now - first) / (30 * DAY))));
    const perMonth = quarter.reduce((n, o) => n + o.total, 0) / months;
    const saved = month.reduce((n, o) => n + quote(o.lines, null).savings.total, 0);

    // The last six calendar months, oldest first.
    const base = new Date(now || 0);
    const series = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(base.getFullYear(), base.getMonth() - (5 - i), 1);
      const value = orders.filter((o) => {
        const p = new Date(o.placedAt);
        return p.getFullYear() === d.getFullYear() && p.getMonth() === d.getMonth();
      }).reduce((n, o) => n + o.total, 0);
      return { label: monthName(d), value };
    });

    // The latest order of each product decides when it runs out.
    const latest = new Map<string, { at: string; days: number; option: CartLine["option"]; qty: number }>();
    for (const o of [...orders].sort((a, b) => Date.parse(a.placedAt) - Date.parse(b.placedAt)))
      for (const l of o.lines) {
        const p = PRODUCT_BY_SLUG[l.slug];
        if (!p) continue;
        const packD = l.option === "trial" ? 7 : p.days;
        latest.set(l.slug, { at: new Date(Date.parse(o.placedAt) + DELIVERY_DAYS * DAY).toISOString(), days: packD * l.qty, option: l.option, qty: l.qty });
      }
    const refills: Refill[] = [...latest.entries()]
      .map(([slug, x]) => ({ slug, option: x.option, qty: x.qty, total: x.days, ...predictRefill({ servingsTotal: x.days, servingsPerDay: 1, startedAt: x.at, now }) }))
      .sort((a, b) => a.daysLeft - b.daysLeft);
    return { spent, perMonth, months, saved, series, refills, count: month.length };
  }, [orders, now]);

  const empty = hydrated && orders.length === 0;
  const ready = hydrated && !empty && now > 0;
  const earned = BADGES.filter((b) => badges.includes(b.id));
  const lead = stats.refills[0];
  const rest = stats.refills.slice(1);

  const add = (r: Refill, monthly: boolean) => {
    track("space_refill_add", { slug: r.slug, monthly });
    // addToCart adds the quantity to an existing line, so "Add refill" then "Switch to monthly"
    // would double the packs. When the line is already in the bag, only switch it to monthly.
    const st = useStore.getState();
    const line = st.cart.find((l) => l.slug === r.slug && l.option === r.option);
    if (monthly && line) {
      if (!line.subscribe) st.toggleSubscribe(r.slug, r.option);
      useStore.setState({ cartOpen: true });
      return;
    }
    addToCart(r.slug, { qty: r.qty, option: r.option, subscribe: monthly, open: true });
  };

  return (
    <Care>
      <ToolHero
        title={SPACE_HERO.title}
        lead={SPACE_HERO.lead}
        image={{ src: "/media/v10/tools/my-space.webp", alt: SPACE_HERO.imageAlt }}
        crumbs={toolCrumbs("/my-space", SPACE_HERO.title)}
        meta={[...SPACE_HERO.meta]}
      >
        {ready && (
          <a href="#next" className="btn btn-dark">
            {SPACE_HERO.cta}
          </a>
        )}
        {empty && (
          <Link href="/get-me-sorted" className="btn btn-dark">
            {SPACE_EMPTY.cta}
          </Link>
        )}
      </ToolHero>

      {!hydrated ? (
        <p aria-busy className="wrap c-note pb-16">
          {SPACE_LOADING}
        </p>
      ) : empty ? (
        <section className="wrap pb-6" aria-labelledby="empty-h">
          <div className="c-field grid overflow-hidden md:grid-cols-2">
            <div className="flex flex-col justify-center gap-4 p-7 md:p-10 lg:p-14">
              <h2 id="empty-h" className="c-h2 max-w-[16ch]">
                {SPACE_EMPTY.title}
              </h2>
              <p className="c-lead">{SPACE_EMPTY.text}</p>
              <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link href="/get-me-sorted" className="btn btn-dark">
                  {SPACE_EMPTY.cta}
                </Link>
                <Link href={SPACE_EMPTY.secondary.href} className="c-link">
                  {SPACE_EMPTY.secondary.label}
                </Link>
              </div>
              <p className="c-note">{SPACE_EMPTY.note}</p>
            </div>
            <div className="relative min-h-[240px] md:min-h-[380px]" data-decor>
              <Image src="/media/v10/tools/get-me-sorted.webp" alt={SPACE_EMPTY.imageAlt} fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
            </div>
          </div>
        </section>
      ) : ready ? (
        <>
          {lead && <NextCard r={lead} onAdd={add} />}

          {rest.length > 0 && (
            <section className="wrap pb-12" aria-labelledby="shelf-h">
              <h2 id="shelf-h" className="c-h3">
                {SPACE_NEXT.others}
              </h2>
              <ul className="mt-4 grid gap-3 md:grid-cols-2">
                {rest.map((r) => (
                  <ShelfRow key={r.slug} r={r} onAdd={add} />
                ))}
              </ul>
            </section>
          )}

          <section className="wrap section-tight" aria-labelledby="spend-h">
            <h2 id="spend-h" className="c-h2 max-w-[22ch]" data-split>
              {SPACE_SPEND.title}
            </h2>
            <div className="mt-8 grid gap-4 lg:grid-cols-12">
              <div className="c-raised p-6 md:p-8 lg:col-span-7">
                <SpendChart series={stats.series} />
              </div>
              <div className="grid gap-4 lg:col-span-5">
                <Tile k={SPACE_SPEND.last30} v={inr(stats.spent)} note={SPACE_SPEND.orders(stats.count)} />
                <Tile k={SPACE_SPEND.average} v={inr(stats.perMonth)} note={SPACE_SPEND.averageNote(stats.months)} />
                <div className="c-deep p-6">
                  <p className="text-[1rem] font-medium">{SPACE_SPEND.saved}</p>
                  <p className="c-num mt-1 font-display text-[2.25rem] leading-none font-bold">{inr(stats.saved)}</p>
                  <p className="mt-2 text-[0.9375rem] opacity-80">{stats.saved > 0 ? SPACE_SPEND.savedNote : SPACE_SPEND.savedNone}</p>
                </div>
              </div>
            </div>
          </section>

          <section className="wrap section-tight pt-0" aria-label="Super Play and Food check">
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="c-field p-6 md:p-8">
                <h2 className="c-h3">{SPACE_PLAY.title}</h2>
                <p className="c-note mt-1">{earned.length ? SPACE_PLAY.text : SPACE_PLAY.none}</p>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {BADGES.map((b) => {
                    const got = badges.includes(b.id);
                    return (
                      <li key={b.id} className={`sp-badge ${got ? "is-earned" : ""}`}>
                        {b.label}
                        {got && <span className="sr-only"> ({SPACE_PLAY.earned})</span>}
                      </li>
                    );
                  })}
                </ul>
                <Link href="/super-play" className="c-link mt-5 inline-block">
                  {SPACE_PLAY.cta}
                </Link>
              </div>
              <div className="c-field p-6 md:p-8">
                <h2 className="c-h3">{SPACE_FOOD.title}</h2>
                {food ? (
                  <>
                    <div className="mt-5 grid gap-4">
                      <FoodBar label={SPACE_FOOD.protein} have={food.protein} target={food.proteinTarget} unit="g" />
                      <FoodBar label={SPACE_FOOD.fibre} have={food.fibre} target={food.fibreTarget} unit="g" />
                    </div>
                    <p className="c-note mt-4">{SPACE_FOOD.on(day(food.at))}</p>
                    <Link href="/food-check" className="c-link mt-3 inline-block">
                      {SPACE_FOOD.again}
                    </Link>
                  </>
                ) : (
                  <>
                    <p className="c-text mt-2">{SPACE_FOOD.none}</p>
                    <Link href="/food-check" className="c-link mt-5 inline-block">
                      {SPACE_FOOD.start}
                    </Link>
                  </>
                )}
              </div>
            </div>
          </section>
        </>
      ) : null}

      {hydrated && (
        <section className="wrap pb-4">
          <Reveal summary={SPACE_MORE.summary}>
            <ul className="grid gap-3 sm:grid-cols-2">
              {SPACE_MORE.items.map((i) => (
                <li key={i.href}>
                  <Link href={i.href} className="c-link font-semibold">
                    {i.label}
                  </Link>
                  <p className="c-note">{i.does}</p>
                </li>
              ))}
            </ul>
          </Reveal>
        </section>
      )}

      {hydrated && (
        <NextStep
          title={(empty || !food ? SPACE_NEXT_STEP.food : SPACE_NEXT_STEP.sorted).title}
          text={(empty || !food ? SPACE_NEXT_STEP.food : SPACE_NEXT_STEP.sorted).text}
          href={(empty || !food ? SPACE_NEXT_STEP.food : SPACE_NEXT_STEP.sorted).href}
          cta={(empty || !food ? SPACE_NEXT_STEP.food : SPACE_NEXT_STEP.sorted).cta}
          image={{ src: empty || !food ? "/media/v10/tools/food-check.webp" : "/media/v10/tools/get-me-sorted.webp", alt: (empty || !food ? SPACE_NEXT_STEP.food : SPACE_NEXT_STEP.sorted).imageAlt }}
        />
      )}
    </Care>
  );
}

function Tile({ k, v, note }: { k: string; v: string; note: string }) {
  return (
    <div className="c-field p-6">
      <p className="text-[1rem] font-medium text-charcoal">{k}</p>
      <p className="c-num mt-1 font-display text-[2.25rem] leading-none font-bold text-charcoal">{v}</p>
      <p className="c-note mt-2">{note}</p>
    </div>
  );
}

function FoodBar({ label, have, target, unit }: { label: string; have: number; target: number; unit: string }) {
  const r = (n: number) => Math.round(n * 10) / 10;
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <span className="font-semibold text-charcoal">{label}</span>
        <span className="c-num c-note">{SPACE_FOOD.of(r(have), r(target), unit)}</span>
      </div>
      <Bar value={have} max={target} label={label} tone="save" />
    </div>
  );
}

function statusLine(r: Refill) {
  return r.status === "out" ? SPACE_NEXT.out : `${SPACE_NEXT.left(r.daysLeft)}. ${SPACE_NEXT.around(day(r.runOut))}`;
}

/** The hero card: next product to run out, the ring, and the two ways to refill. */
function NextCard({ r, onAdd }: { r: Refill; onAdd: (r: Refill, monthly: boolean) => void }) {
  const p = PRODUCT_BY_SLUG[r.slug];
  if (!p) return null;
  const live = p.status === "live";
  const pack = packLabel(p, r.option);
  const once = unitPrice(p, r.option, false) * r.qty;
  const monthly = unitPrice(p, r.option, true) * r.qty;
  const total = Math.max(r.total, packDays(p, r.option) * r.qty);
  return (
    <section id={SPACE_NEXT.id} className="wrap scroll-mt-24 pb-10" aria-labelledby="next-h">
      <div className="c-field grid gap-8 p-6 md:p-10 lg:grid-cols-12 lg:items-center lg:gap-12">
        <div className="flex justify-center lg:col-span-4">
          <RingMeter value={r.daysLeft} target={total} unit="days" label={p.name} caption={statusLine(r)} size={200} tone={r.status === "plenty" ? "save" : "accent"} />
        </div>
        <div className="lg:col-span-8">
          <h2 id="next-h" className="c-h2 max-w-[22ch]">
            {SPACE_NEXT.title}
          </h2>
          <p className="c-lead mt-2">
            <Link href={`/products/${r.slug}`} className="c-link">
              {p.name}
            </Link>
          </p>
          {live && (
            <>
              <Slip className="mt-5 max-w-[34rem]" label={SPACE_NEXT.title}>
                <SlipRow label={SPACE_NEXT.lastTime(pack, r.qty)} value={inr(once)} />
                <SlipRow label={SPACE_NEXT.monthlyRow(pack)} hint={SPACE_NEXT.monthlyHint} value={inr(monthly)} emphasis="save" />
              </Slip>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <button type="button" className="btn" onClick={() => onAdd(r, false)}>
                  {SPACE_NEXT.addRefill}
                </button>
                <button type="button" className="btn btn-off" onClick={() => onAdd(r, true)}>
                  {SPACE_NEXT.addMonthly}
                </button>
              </div>
              <p className="c-note mt-4 max-w-[52ch]">{SPACE_NEXT.delivery}</p>
            </>
          )}
          <Reveal summary={SPACE_NEXT.view} className="mt-4">
            <p className="c-note">{SPACE_NEXT.basis}</p>
            <Link href={`/products/${r.slug}`} className="c-link mt-3 inline-block">
              {SPACE_NEXT.view}
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function ShelfRow({ r, onAdd }: { r: Refill; onAdd: (r: Refill, monthly: boolean) => void }) {
  const p = PRODUCT_BY_SLUG[r.slug];
  if (!p) return null;
  const soon = r.status !== "plenty";
  return (
    <li className="c-raised flex flex-wrap items-center justify-between gap-3 p-5">
      <span className="min-w-0">
        <Link href={`/products/${r.slug}`} className="font-semibold text-charcoal hover:underline">
          {p.name}
        </Link>
        <span className="c-note block">{statusLine(r)}</span>
      </span>
      {soon && p.status === "live" && (
        <button type="button" className="btn btn-sm btn-off" onClick={() => onAdd(r, false)}>
          {SPACE_NEXT.addRefill}
        </button>
      )}
    </li>
  );
}

/** Monthly spend, one colour, every bar labelled with its real number. */
function SpendChart({ series }: { series: { label: string; value: number }[] }) {
  const W = 360;
  const H = 210;
  const top = 28;
  const base = H - 28;
  const slot = W / series.length;
  const bw = slot * 0.56;
  const max = Math.max(1, ...series.map((s) => s.value));
  const summary = series.map((s) => `${s.label} ${s.value ? inr(s.value) : SPACE_SPEND.none}`).join(", ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={SPACE_SPEND.chartLabel(summary)} className="block h-auto w-full">
      {series.map((s, i) => {
        const h = s.value ? Math.max(4, (s.value / max) * (base - top)) : 0;
        const x = i * slot + (slot - bw) / 2;
        const last = i === series.length - 1;
        return (
          <g key={`${s.label}-${i}`}>
            {h > 0 && <rect x={x} y={base - h} width={bw} height={h} rx={6} fill="var(--accent)" opacity={last ? 1 : 0.72} />}
            <text x={i * slot + slot / 2} y={(h > 0 ? base - h : base) - 7} textAnchor="middle" style={{ font: "600 12px var(--font-sans)", fill: s.value ? "var(--charcoal)" : "var(--graphite)" }}>
              {s.value ? inr(s.value) : "–"}
            </text>
            <text x={i * slot + slot / 2} y={H - 8} textAnchor="middle" style={{ font: "500 12px var(--font-sans)", fill: "var(--graphite)" }}>
              {s.label}
            </text>
          </g>
        );
      })}
      <rect x={0} y={base} width={W} height={3} rx={1.5} fill="var(--off)" />
    </svg>
  );
}

