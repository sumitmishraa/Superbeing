"use client";

/**
 * Food First (Module 29): an interactive plate. Tap each food group you've had today; the plate
 * fills and suggests what to add for your goal. Products appear only at the very end, if relevant.
 */

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { GOAL_BY_ID } from "@/data/truth/goals";
import { visibleGoals } from "@/engines/advisor";
import { track } from "@/lib/analytics";
import { SectionHead, ShareRow } from "@/components/sb/Kit";
import { PageHeader } from "@/components/sb/PageHeader";
import { toolCrumbs } from "@/data/universe";

const GROUPS = [
  { id: "veg", label: "Vegetables", colour: "#7fae5b", ideas: "Sabzi, salad, palak, bhindi" },
  { id: "fruit", label: "Fruit", colour: "#e86d5a", ideas: "Guava, banana, papaya, amla" },
  { id: "legumes", label: "Legumes", colour: "#c9a25a", ideas: "Dal, rajma, chana, sprouts" },
  { id: "grains", label: "Whole grains", colour: "#e2be57", ideas: "Millets, roti, brown rice, oats" },
  { id: "protein", label: "Protein", colour: "#b5677f", ideas: "Paneer, tofu, eggs, fish, chicken" },
  { id: "dairy", label: "Dairy / eggs", colour: "#f3e9d2", ideas: "Curd, chaas, milk, eggs" },
  { id: "seeds", label: "Nuts & seeds", colour: "#a8603f", ideas: "Almonds, walnuts, flax, pumpkin seeds" },
  { id: "water", label: "Hydration", colour: "#86c3ca", ideas: "Water, nimbu paani, coconut water" },
] as const;

const KEY = () => `sb-plate-${new Date().toISOString().slice(0, 10)}`;

export function FoodFirstView() {
  const sp = useSearchParams();
  const [goalId, setGoalId] = useState(sp.get("goal") ?? "daily-basics");
  const [on, setOn] = useState<string[]>([]);
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read device storage after mount so SSR and hydration match
      setOn(JSON.parse(localStorage.getItem(KEY()) ?? "[]"));
    } catch {
      /* ignore */
    }
  }, []);
  const toggle = (id: string) => {
    const next = on.includes(id) ? on.filter((x) => x !== id) : [...on, id];
    setOn(next);
    try {
      localStorage.setItem(KEY(), JSON.stringify(next));
    } catch {
      /* ignore */
    }
    track("food_first_tap", { group: id });
  };
  const goal = GOAL_BY_ID[goalId];
  const n = GROUPS.length;
  const r = 44;
  const missing = GROUPS.filter((g) => !on.includes(g.id));
  return (
    <div className="pb-24">
      <PageHeader crumbs={toolCrumbs("/food-first", "Food First")} title="Build today's plate" lead="Tap what you've eaten today. Most goals start here, before any product." />
      <div className="wrap mt-10 md:mt-14">
      <div className="mt-8 grid gap-10 lg:grid-cols-2">
        <div className="relative mx-auto w-full max-w-[420px]">
          <svg viewBox="-50 -50 100 100" className="w-full" role="group" aria-label="Plate">
            <circle r="49" fill="#fff" stroke="#e6e4e8" />
            {GROUPS.map((g, i) => {
              const a0 = (i / n) * Math.PI * 2 - Math.PI / 2;
              const a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2;
              const d = `M0 0 L${Math.cos(a0) * r} ${Math.sin(a0) * r} A${r} ${r} 0 0 1 ${Math.cos(a1) * r} ${Math.sin(a1) * r} Z`;
              const am = (a0 + a1) / 2;
              const active = on.includes(g.id);
              return (
                <g key={g.id} className="cursor-pointer" onClick={() => toggle(g.id)}>
                  <path d={d} fill={active ? g.colour : "#f5f4f6"} stroke="#fff" strokeWidth="1" className="transition-[fill] duration-300" />
                  <text x={Math.cos(am) * 30} y={Math.sin(am) * 30} textAnchor="middle" dominantBaseline="middle" fontSize="4.2" fill={active ? "#1e1e1e" : "#6b6b6b"} className="pointer-events-none select-none">
                    {g.label}
                  </text>
                </g>
              );
            })}
            <circle r="12" fill="#fff" />
            <text textAnchor="middle" y="1.5" fontSize="7" fontWeight="700" fill="#5e9ff2">{on.length}/{n}</text>
          </svg>
        </div>
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-2">
            {GROUPS.map((g) => (
              <button key={g.id} type="button" onClick={() => toggle(g.id)} aria-pressed={on.includes(g.id)} className="flex min-h-12 items-center gap-2 rounded-xl border border-line px-3 py-2 text-left text-[0.875rem] aria-pressed:border-charcoal">
                <span className="size-3 shrink-0 rounded-full" style={{ background: g.colour }} />
                <span><span className="block font-medium text-charcoal">{g.label}</span><span className="block text-[0.75rem] text-graphite">{g.ideas}</span></span>
              </button>
            ))}
          </div>
          <div>
            <label htmlFor="ff-goal" className="label">For my goal</label>
            <select id="ff-goal" className="mt-2 w-full rounded-xl border border-line p-3" value={goalId} onChange={(e) => setGoalId(e.target.value)}>
              {visibleGoals().map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
            </select>
          </div>
          {goal && (
            <div className="rounded-2xl bg-off p-5">
              <p className="font-display text-[1.125rem] font-semibold text-charcoal">For {goal.label.toLowerCase()}, add today</p>
              <ul className="mt-2 space-y-1 text-[0.9375rem]">{goal.food.map((f) => <li key={f}>• {f}</li>)}</ul>
              {missing.length > 0 && <p className="mt-3 text-[0.875rem] text-graphite">Not on your plate yet: {missing.map((m) => m.label.toLowerCase()).join(", ")}.</p>}
            </div>
          )}
          <ShareRow text="My Food First plate today on Superbeing:" url={`/food-first?goal=${goalId}`} story={{ title: "Food First today", lines: [...on.map((id) => GROUPS.find((g) => g.id === id)!.label), ...(goal ? goal.food.slice(0, 2) : [])] }} />
          <p className="text-[0.875rem]">Done the food side and still want support? <Link href={`/goals/${goalId}`} className="link-u">See if a product fits</Link>.</p>
        </div>
      </div>
      </div>
    </div>
  );
}
