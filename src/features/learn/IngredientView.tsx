"use client";

/** Ingredient pages and question pages (Module 54 SEO/AEO, Module 55 content engine). */

import Link from "next/link";
import { NUTRIENTS, formatAmount, type NutrientKey } from "@/data/truth/nutrients";
import { RECOMMENDABLE } from "@/data/truth/graph";
import { LEARN_BY_SLUG } from "@/data/truth/learn";
import { GOAL_BY_ID } from "@/data/truth/goals";
import { Disclaimer, ProductMini } from "@/components/sb/Kit";

export function IngredientView({ k }: { k: NutrientKey }) {
  const n = NUTRIENTS[k];
  const has = RECOMMENDABLE.filter((x) => x.perDay[k]).sort((a, b) => (b.perDay[k]!.amount ?? 0) - (a.perDay[k]!.amount ?? 0));
  return (
    <div className="wrap max-w-[880px] pt-8 pb-24 md:pt-12">
      <p className="crumbs"><Link href="/">Home</Link> / Ingredients</p>
      <h1 className="h-display mt-2">{n.label}</h1>
      <p className="mt-3 text-[1.125rem]">{n.purpose}</p>
      <dl className="mt-6 grid gap-4 rounded-2xl bg-off p-5 sm:grid-cols-2">
        <div><dt className="label">Usually comes from</dt><dd>{n.source}</dd></div>
        <div><dt className="label">Type</dt><dd className="capitalize">{n.category.replace("-", " ")}</dd></div>
      </dl>
      {n.foods && (
        <section className="mt-8">
          <h2 className="h-section">Food sources first</h2>
          <ul className="mt-2 space-y-1">{n.foods.map((f) => <li key={f}>• {f}</li>)}</ul>
        </section>
      )}
      <section className="mt-8">
        <h2 className="h-section">In our products</h2>
        {has.length ? (
          <ul className="mt-3 space-y-3">
            {has.map((x) => <li key={x.slug}><ProductMini slug={x.slug} note={`${formatAmount(x.perDay[k]!.amount, x.perDay[k]!.unit)} per day${x.perDay[k]!.approx ? " (approx., as labelled)" : ""}`} /></li>)}
          </ul>
        ) : (
          <p className="mt-2 text-graphite">None of our current products contain it.</p>
        )}
        {has.length > 1 && <p className="mt-3 text-[0.9375rem]">It&apos;s in more than one product. If you take two of them, <Link className="link-u" href={`/together?skus=${has.map((x) => x.slug).join(",")}`}>check the total</Link>.</p>}
        {n.reviewOnOverlap && <p className="mt-2 text-[0.875rem] text-graphite">Taking this from more than one source is worth checking with a professional.</p>}
      </section>
      <Disclaimer className="mt-10" />
    </div>
  );
}

export function LearnView({ slug }: { slug: string }) {
  const l = LEARN_BY_SLUG[slug];
  const goal = l.goal ? GOAL_BY_ID[l.goal] : null;
  return (
    <article className="wrap max-w-[760px] pt-8 pb-24 md:pt-12">
      <p className="crumbs"><Link href="/">Home</Link> / <Link href="/learn">Learn</Link></p>
      <h1 className="h-display mt-2">{l.question}</h1>
      <p className="mt-4 rounded-2xl bg-off p-5 text-[1.125rem] font-medium text-charcoal">{l.short}</p>
      <div className="mt-6 space-y-4 text-[1.0625rem]">{l.answer.map((a) => <p key={a}>{a}</p>)}</div>
      {l.food.length > 0 && (
        <section className="mt-8">
          <h2 className="h-section">Food First</h2>
          <ul className="mt-2 space-y-1">{l.food.map((f) => <li key={f}>• {f}</li>)}</ul>
        </section>
      )}
      <div className="mt-8 flex flex-wrap gap-2">
        <Link className="btn" href={l.tool.href}>{l.tool.label}</Link>
        {goal && <Link className="btn btn-outline" href={`/goals/${goal.id}`}>If a product fits: {goal.label}</Link>}
      </div>
      <Disclaimer className="mt-10" />
    </article>
  );
}
