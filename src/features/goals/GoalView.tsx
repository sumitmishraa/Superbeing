"use client";

/** Goal page (Module 2 consumer goals; also an SEO/AEO landing page): question → one pick → Food First → all options. */

import Link from "next/link";
import { PRODUCT_BY_SLUG } from "@/data/products";
import { GOAL_BY_ID } from "@/data/truth/goals";
import { whatsappLink } from "@/lib/whatsapp-link";
import { recommendableSlug } from "@/lib/compliance";
import { GiveMeOne } from "@/components/sb/GiveMeOne";
import { ClaimList, Disclaimer, ProductMini, SectionHead } from "@/components/sb/Kit";
import { PageHeader } from "@/components/sb/PageHeader";

export function GoalView({ id }: { id: string }) {
  const g = GOAL_BY_ID[id];
  const live = g.slugs.filter(recommendableSlug).map((s) => PRODUCT_BY_SLUG[s]);
  const soon = g.slugs.filter((s) => PRODUCT_BY_SLUG[s] && !recommendableSlug(s)).map((s) => PRODUCT_BY_SLUG[s]);
  return (
    <div className="pb-20">
      <PageHeader crumbs={[{ href: "/", label: "Home" }, { href: "/find", label: "Goals" }, { label: g.label }]} title={g.label} lead={g.question}>
        <GiveMeOne input={{ goal: g.id }} cta={`Give me one for ${g.label.toLowerCase()}`} />
      </PageHeader>

      <section className="wrap grid gap-10 py-14 lg:grid-cols-2">
        <div>
          <SectionHead kicker="Food First" title="Try these before (or with) any product" />
          <ul className="mt-5 space-y-2 text-[1rem]">
            {g.food.map((f) => (
              <li key={f} className="flex gap-2">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                {f}
              </li>
            ))}
          </ul>
          <p className="label mt-6">Habits that help</p>
          <ul className="mt-2 space-y-2">
            {g.habits.map((h) => (
              <li key={h} className="flex gap-2">
                <span className="mt-2 size-1.5 shrink-0 rounded-full bg-charcoal" />
                {h}
              </li>
            ))}
          </ul>
        </div>
        <div className="space-y-4">
          <SectionHead kicker="If you want a product" title={live.length === 1 ? "Our formula for this" : `${live.length} options, compared honestly`} />
          {live.map((p) => (
            <div key={p.slug} className="space-y-3">
              <ProductMini slug={p.slug} trial />
              <div className="pl-1">
                <ClaimList product={p} max={3} />
              </div>
            </div>
          ))}
          {live.length > 1 && (
            <Link href={`/compare?skus=${live.map((p) => p.slug).join(",")}`} className="btn btn-outline">
              Compare them side by side
            </Link>
          )}
          {soon.length > 0 && <p className="text-[0.875rem] text-graphite">Coming soon: {soon.map((p) => p.name).join(", ")}.</p>}
        </div>
      </section>

      <section className="wrap">
        <div className="rounded-2xl bg-off p-6">
          <h2 className="h-section">Do I even need a product for this?</h2>
          <p className="mt-2 max-w-[70ch]">Often, no. Start with the food and habits above for two to three weeks. If you already take something, <a className="link-u" href={whatsappLink("Hi Superbeing, I already take a supplement. Can you check it against yours?")} target="_blank" rel="noopener noreferrer">ask us on WhatsApp</a> before you add anything. If you have a health condition or take medication, talk to your doctor first.</p>
        </div>
        <Disclaimer className="mt-6" />
      </section>
    </div>
  );
}
