"use client";

/** Ingredient pages and question pages (Module 54 SEO/AEO, Module 55 content engine). */

import Link from "next/link";
import { NUTRIENTS, formatAmount, type NutrientKey } from "@/data/truth/nutrients";
import { RECOMMENDABLE } from "@/data/truth/graph";
import { LEARN_BY_SLUG } from "@/data/truth/learn";
import { GOAL_BY_ID } from "@/data/truth/goals";
import { Disclaimer, ProductMini } from "@/components/sb/Kit";
import { PageHeader, RailAsk, RailContents, RailProducts, WithRail } from "@/components/sb/PageHeader";

export function IngredientView({ k }: { k: NutrientKey }) {
  const n = NUTRIENTS[k];
  const has = RECOMMENDABLE.filter((x) => x.perDay[k]).sort((a, b) => (b.perDay[k]!.amount ?? 0) - (a.perDay[k]!.amount ?? 0));
  const contents = [...(n.foods ? [{ id: "food", label: "Food sources first" }] : []), { id: "products", label: "In our products" }];
  return (
    <div className="pb-24">
      <PageHeader
        crumbs={[{ href: "/", label: "Home" }, { href: "/learn", label: "Learn" }, { label: n.label }]}
        title={n.label}
        lead={n.purpose}
        aside={
          <dl className="grid gap-4 text-[0.9375rem]">
            <div>
              <dt className="text-[0.8125rem] font-medium text-accent">Usually comes from</dt>
              <dd className="mt-0.5 text-charcoal">{n.source}</dd>
            </div>
            <div>
              <dt className="text-[0.8125rem] font-medium text-accent">Type</dt>
              <dd className="mt-0.5 text-charcoal capitalize">{n.category.replace("-", " ")}</dd>
            </div>
          </dl>
        }
      />
      <WithRail
        className="mt-12 md:mt-16"
        contents={<RailContents items={contents} />}
        rail={
          <>
            <RailAsk topic={n.label} />
            {has.length > 0 && <RailProducts slugs={has.map((x) => x.slug)} title={`With ${n.label}`} />}
          </>
        }
      >
        {n.foods && (
          <section id="food" className="scroll-mt-28">
            <h2 className="h2">Food sources first</h2>
            <ul className="mt-6 grid gap-x-8 sm:grid-cols-2">
              {n.foods.map((f, i) => (
                <li key={f} className="flex gap-4 border-b border-line py-3.5 text-[1rem] text-charcoal">
                  <span className="tnum text-[0.8125rem] font-semibold text-accent">{String(i + 1).padStart(2, "0")}</span>
                  {f}
                </li>
              ))}
            </ul>
          </section>
        )}
        <section id="products" className={`scroll-mt-28 ${n.foods ? "mt-14" : ""}`}>
          <h2 className="h2">In our products</h2>
          {has.length ? (
            <ul className="mt-6 grid gap-3 xl:grid-cols-2">
              {has.map((x) => (
                <li key={x.slug}>
                  <ProductMini slug={x.slug} note={`${formatAmount(x.perDay[k]!.amount, x.perDay[k]!.unit)} per day${x.perDay[k]!.approx ? " (approx., as labelled)" : ""}`} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-graphite">None of our current products contain it.</p>
          )}
          {has.length > 1 && (
            <p className="wrap-text mt-5 text-[0.9375rem]">
              It&apos;s in more than one product. If you take two of them,{" "}
              <Link className="link-u" href={`/together?skus=${has.map((x) => x.slug).join(",")}`}>
                check the total
              </Link>
              .
            </p>
          )}
          {n.reviewOnOverlap && <p className="wrap-text mt-2 text-[0.875rem] text-graphite">Taking this from more than one source is worth checking with a professional.</p>}
        </section>
        <Disclaimer className="wrap-text mt-12" />
      </WithRail>
    </div>
  );
}

export function LearnView({ slug }: { slug: string }) {
  const l = LEARN_BY_SLUG[slug];
  const goal = l.goal ? GOAL_BY_ID[l.goal] : null;
  const contents = [{ id: "answer", label: "The answer" }, ...(l.food.length > 0 ? [{ id: "food", label: "Food First" }] : []), { id: "next", label: "What to do next" }];
  return (
    <article className="pb-24">
      <PageHeader crumbs={[{ href: "/", label: "Home" }, { href: "/learn", label: "Learn" }, { label: "Answer" }]} title={l.question} lead={l.short} />
      <WithRail
        className="mt-12 md:mt-16"
        contents={<RailContents items={contents} />}
        rail={
          <>
            <RailAsk topic={l.question.toLowerCase().replace(/\?$/, "")} />
            <RailProducts title="If a product fits" />
          </>
        }
      >
        <section id="answer" className="wrap-text scroll-mt-28 space-y-5 text-[1.0625rem] leading-relaxed text-body">
          {l.answer.map((a, i) => (
            <p key={a} className={i === 0 ? "text-[1.1875rem] text-charcoal" : ""}>
              {a}
            </p>
          ))}
        </section>
        {l.food.length > 0 && (
          <section id="food" className="mt-14 scroll-mt-28">
            <h2 className="h2">Food First</h2>
            <ul className="mt-6 grid gap-x-8 sm:grid-cols-2">
              {l.food.map((f, i) => (
                <li key={f} className="flex gap-4 border-b border-line py-3.5 text-[1rem] text-charcoal">
                  <span className="tnum text-[0.8125rem] font-semibold text-accent">{String(i + 1).padStart(2, "0")}</span>
                  {f}
                </li>
              ))}
            </ul>
          </section>
        )}
        <section id="next" className="mt-14 scroll-mt-28">
          <h2 className="h2">What to do next</h2>
          <div className="mt-6 flex flex-wrap gap-2">
            <Link className="btn" href={l.tool.href} data-magnetic>
              {l.tool.label}
            </Link>
            {goal && (
              <Link className="btn btn-outline" href={`/goals/${goal.id}`}>
                If a product fits: {goal.label}
              </Link>
            )}
          </div>
        </section>
        <Disclaimer className="wrap-text mt-12" />
      </WithRail>
    </article>
  );
}
