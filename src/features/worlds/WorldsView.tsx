"use client";

/**
 * Lifestyle worlds (Module 4), category worlds (Module 5) and life moments (Modules 31, 33).
 * Every world reads: situation → useful action → food → product if relevant → availability → buy.
 * Category worlds add their own module: HYDRA "What kind of day is it?", Sleep 24-hour clock,
 * Gut comparison, Women / Men routines. GLP Arc stays behind its flag.
 */

import Link from "next/link";
import { useEffect, useState } from "react";
import { PRODUCT_BY_SLUG } from "@/data/products";
import { GOAL_BY_ID, WORLDS, WORLD_BY_ID } from "@/data/truth/goals";
import { deliveryPromise } from "@/data/truth/operations";
import { isRecommendable } from "@/lib/compliance";
import { FLAGS } from "@/lib/flags";
import { track } from "@/lib/analytics";
import { PreviewTag, ProductMini, SectionHead, ShareRow } from "@/components/sb/Kit";

export const CATEGORY_WORLDS: Record<string, { label: string; intro: string; goals: string[]; flag?: "glpArc" }> = {
  hydra: { label: "HYDRA", intro: "Four sticks for four kinds of day. Pick yours.", goals: ["hydrate"] },
  sleep: { label: "Sleep", intro: "Sleep is built across the whole 24 hours, not just at bedtime.", goals: ["wind-down", "night-routine"] },
  gut: { label: "Gut", intro: "Three gut formulas, three different jobs. Food first, then the one that fits.", goals: ["gut-comfort", "more-fibre", "feel-fuller"] },
  stress: { label: "Stress & focus", intro: "Mental load builds through the workday. Small resets through the day add up.", goals: ["calm", "focus"] },
  women: { label: "Women", intro: "Hair, skin, monthly nutrition and a night routine, in one place.", goals: ["hair", "skin", "monthly", "night-routine"] },
  men: { label: "Men", intro: "Strength, recovery and a night routine. Appearance range coming soon.", goals: ["strength", "fuller-stronger", "night-routine"] },
  // GLP Arc™ world is intentionally absent from client code until counsel clears the naming (FLAGS.glpArc).
};

function Availability({ slug }: { slug: string }) {
  const [pin, setPin] = useState<string | null>(null);
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read device storage after mount so SSR and hydration match
      setPin(localStorage.getItem("sb-pin"));
    } catch {
      /* ignore */
    }
  }, []);
  const d = deliveryPromise(slug, pin);
  return <p className="text-[0.8125rem] text-graphite">{d.stock.state === "low" ? "Low stock · " : ""}{d.label}{pin ? ` to ${pin}` : ""}</p>;
}

function ProductsFor({ slugs }: { slugs: string[] }) {
  const live = slugs.filter((s) => PRODUCT_BY_SLUG[s] && isRecommendable(PRODUCT_BY_SLUG[s]));
  const soon = slugs.filter((s) => PRODUCT_BY_SLUG[s] && !isRecommendable(PRODUCT_BY_SLUG[s]));
  return (
    <div className="space-y-3">
      {live.map((s) => (
        <div key={s}>
          <ProductMini slug={s} trial />
          <div className="mt-1 pl-1"><Availability slug={s} /></div>
        </div>
      ))}
      {soon.length > 0 && <p className="text-[0.875rem] text-graphite">Coming soon: {soon.map((s) => PRODUCT_BY_SLUG[s].name).join(", ")}.</p>}
    </div>
  );
}

const DAY_TYPES = [
  { id: "heat", label: "Long, hot day outdoors", want: "hydra-heat", now: "hydra-zero", why: "Hydra Heat is made for this and is coming soon. Until then, a zero-sugar stick and kitchen options cover most hot days." },
  { id: "sweat", label: "Heavy sweat or training", want: "hydra-move", now: "hydra-move", why: "The highest-sodium stick in the range, for when you sweat hard." },
  { id: "desk", label: "Desk day, no sugar", want: "hydra-zero", now: "hydra-zero", why: "Zero sugar, high sodium. Sip through the day." },
  { id: "late", label: "Late night or travel", want: "hydra-night-out-recovery", now: "hydra-zero", why: "Night Out Recovery is coming soon. Water and a zero-sugar stick are a sensible start." },
];

function HydraSelector() {
  const [day, setDay] = useState(DAY_TYPES[0]);
  return (
    <section className="rounded-2xl bg-[#e8f4f5] p-5 md:p-7">
      <h2 className="h-section">What kind of day is it?</h2>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {DAY_TYPES.map((d) => (
          <button key={d.id} type="button" aria-pressed={day.id === d.id} onClick={() => (setDay(d), track("hydra_day", { day: d.id }))} className="rounded-xl border border-line bg-snow px-4 py-3 text-left font-medium text-charcoal aria-pressed:border-charcoal aria-pressed:bg-charcoal aria-pressed:text-snow">
            {d.label}
          </button>
        ))}
      </div>
      <p className="mt-5 text-[0.9375rem]">{day.why}</p>
      <div className="mt-3"><ProductsFor slugs={[day.now]} /></div>
      <div className="mt-4"><ShareRow text={`My HYDRA day: ${day.label}.`} url="/worlds/hydra" story={{ title: "My HYDRA day", lines: [day.label, PRODUCT_BY_SLUG[day.now].name] }} /></div>
    </section>
  );
}

function SleepClock() {
  const marks = [
    { h: 7, label: "Daylight within an hour of waking" },
    { h: 14, label: "Last coffee or strong chai" },
    { h: 20, label: "Light dinner, finished" },
    { h: 22, label: "Screens off, lights low" },
    { h: 22.5, label: "Evening ritual: warm drink, wind down" },
    { h: 23, label: "Same bedtime every night" },
  ];
  const pos = (h: number, r: number) => [Math.sin((h / 24) * Math.PI * 2) * r, -Math.cos((h / 24) * Math.PI * 2) * r];
  return (
    <section className="grid items-center gap-6 rounded-2xl bg-[#eef0f7] p-5 md:grid-cols-2 md:p-7">
      <svg viewBox="-60 -60 120 120" className="mx-auto w-full max-w-[340px]" role="img" aria-label="24-hour clock for sleep timing">
        <circle r="56" fill="#fff" stroke="#c9cfe3" />
        <path d={`M${pos(22, 50).join(" ")} A50 50 0 0 1 ${pos(7, 50).join(" ")}`} fill="none" stroke="#8f9cc6" strokeWidth="8" strokeLinecap="round" />
        {Array.from({ length: 24 }, (_, h) => {
          const [x, y] = pos(h, 44);
          return <text key={h} x={x} y={y} fontSize="4" textAnchor="middle" dominantBaseline="middle" fill="#6b6b6b">{h}</text>;
        })}
        {marks.map((m) => {
          const [x, y] = pos(m.h, 50);
          return <circle key={m.h} cx={x} cy={y} r="3" fill="#f2a13a" />;
        })}
        <text textAnchor="middle" y="2" fontSize="6" fontWeight="700" fill="#4e5788">Sleep window</text>
      </svg>
      <ol className="space-y-2 text-[0.9375rem]">
        {marks.map((m) => (
          <li key={m.h}><span className="tnum font-semibold text-charcoal">{String(Math.floor(m.h)).padStart(2, "0")}:{m.h % 1 ? "30" : "00"}</span> · {m.label}</li>
        ))}
      </ol>
    </section>
  );
}

function StressTimeline() {
  const steps = [["9:00", "Plan the three things that matter today"], ["11:00", "Five slow breaths before the big meeting"], ["13:30", "Walk outside after lunch"], ["16:00", "Water, not a third coffee"], ["19:00", "Switch-off ritual: close the laptop, change clothes"], ["22:00", "Wind down: same order every night"]];
  return (
    <section className="rounded-2xl bg-[#fbefe7] p-5 md:p-7">
      <h2 className="h-section">A workday, with resets built in</h2>
      <ol className="mt-4 grid gap-2 sm:grid-cols-2">
        {steps.map(([t, s]) => <li key={t} className="rounded-xl bg-snow p-3 text-[0.9375rem]"><span className="tnum font-semibold text-charcoal">{t}</span> · {s}</li>)}
      </ol>
    </section>
  );
}

export function WorldsIndex() {
  return (
    <div className="wrap pt-8 pb-24 md:pt-12">
      <div className="flex items-center gap-2"><SectionHead as="h1" kicker="Worlds" title="Shop by the kind of day you're having" /> <PreviewTag /></div>
      <h2 className="label mt-10">Category worlds</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {Object.entries(CATEGORY_WORLDS).filter(([, w]) => !w.flag || FLAGS[w.flag]).map(([id, w]) => (
          <Link key={id} href={`/worlds/${id}`} className="rounded-2xl bg-charcoal p-5 text-snow transition-transform hover:-translate-y-0.5">
            <p className="font-display text-[1.5rem] font-semibold">{w.label}</p>
            <p className="mt-1 text-[0.875rem] opacity-80">{w.intro}</p>
          </Link>
        ))}
      </div>
      <h2 className="label mt-10">Life moments</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {WORLDS.map((w) => (
          <Link key={w.id} href={`/worlds/${w.id}`} className="rounded-2xl p-5 transition-transform hover:-translate-y-0.5" style={{ background: w.accent + "33" }}>
            <p className="font-display text-[1.25rem] font-semibold text-charcoal">{w.label}</p>
            <p className="mt-1 text-[0.875rem]">{w.situation}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function WorldView({ id }: { id: string }) {
  useEffect(() => track("world_view", { id }), [id]);
  const cat = CATEGORY_WORLDS[id];
  if (cat) {
    const goals = cat.goals.map((g) => GOAL_BY_ID[g]).filter(Boolean);
    return (
      <div className="wrap pt-8 pb-24 md:pt-12">
        <div className="flex items-center gap-2"><p className="crumbs"><Link href="/worlds">Worlds</Link> / {cat.label}</p><PreviewTag /></div>
        <h1 className="h-hero mt-3 text-charcoal">{cat.label}</h1>
        <p className="mt-3 max-w-[56ch] text-[1.125rem]">{cat.intro}</p>
        <div className="mt-10 space-y-10">
          {id === "hydra" && <HydraSelector />}
          {id === "sleep" && <SleepClock />}
          {id === "stress" && <StressTimeline />}
          {goals.map((g) => (
            <section key={g.id} className="grid gap-6 border-t border-line pt-8 lg:grid-cols-2">
              <div>
                <h2 className="h-section">{g.label}</h2>
                <p className="mt-1 text-graphite">{g.question}</p>
                <p className="label mt-4">Food & habits first</p>
                <ul className="mt-2 space-y-1 text-[0.9375rem]">{[...g.food, ...g.habits].slice(0, 5).map((f) => <li key={f}>• {f}</li>)}</ul>
              </div>
              <div>
                <ProductsFor slugs={g.slugs} />
                {g.slugs.filter((s) => PRODUCT_BY_SLUG[s] && isRecommendable(PRODUCT_BY_SLUG[s])).length > 1 && (
                  <Link className="btn btn-outline mt-3" href={`/compare?skus=${g.slugs.filter((s) => PRODUCT_BY_SLUG[s] && isRecommendable(PRODUCT_BY_SLUG[s])).join(",")}`}>Compare</Link>
                )}
              </div>
            </section>
          ))}
        </div>
      </div>
    );
  }
  const w = WORLD_BY_ID[id];
  const goal = w.goal ? GOAL_BY_ID[w.goal] : undefined;
  return (
    <div className="pb-24">
      <section style={{ background: w.accent + "33" }}>
        <div className="wrap py-12 md:py-16">
          <div className="flex items-center gap-2"><p className="crumbs"><Link href="/worlds">Worlds</Link> / {w.label}</p><PreviewTag /></div>
          <h1 className="h-hero mt-3 text-charcoal">{w.label}</h1>
          <p className="mt-3 max-w-[48ch] text-[1.25rem] text-charcoal">{w.situation}</p>
        </div>
      </section>
      <div className="wrap grid gap-10 py-12 lg:grid-cols-3">
        <section>
          <p className="font-display text-[2rem] font-semibold text-accent">1</p>
          <h2 className="h-section">Do this</h2>
          <ul className="mt-2 space-y-1">{w.actions.map((a) => <li key={a}>• {a}</li>)}</ul>
        </section>
        <section>
          <p className="font-display text-[2rem] font-semibold text-accent">2</p>
          <h2 className="h-section">Eat & drink</h2>
          <ul className="mt-2 space-y-1">{w.food.map((a) => <li key={a}>• {a}</li>)}</ul>
        </section>
        <section>
          <p className="font-display text-[2rem] font-semibold text-accent">3</p>
          <h2 className="h-section">If you want a product</h2>
          <div className="mt-3"><ProductsFor slugs={w.slugs} /></div>
        </section>
      </div>
      {goal && <div className="wrap"><Link className="link-u" href={`/goals/${goal.id}`}>More on {goal.label.toLowerCase()} →</Link></div>}
      <div className="wrap mt-8 flex flex-wrap gap-2">
        {WORLDS.filter((x) => x.id !== w.id).slice(0, 6).map((x) => <Link key={x.id} href={`/worlds/${x.id}`} className="pill-option">{x.label}</Link>)}
      </div>
    </div>
  );
}
