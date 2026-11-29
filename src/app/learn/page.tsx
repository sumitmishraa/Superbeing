import type { Metadata } from "next";
import Link from "next/link";
import { LEARN } from "@/data/truth/learn";
import { pageMeta } from "@/lib/site";
import { PageHeader, RailAsk, RailProducts, WithRail } from "@/components/sb/PageHeader";

export const metadata: Metadata = pageMeta({ title: "Learn", description: "Straight answers to the nutrition questions people actually ask. Food first, then tools, then products only if relevant.", path: "/learn" });

export default function Page() {
  return (
    <div className="pb-24">
      <PageHeader
        crumbs={[{ href: "/", label: "Home" }, { label: "Learn" }]}
        title="Straight answers to the questions people actually ask."
        lead="Food first, then the free tools, and a product only if it is relevant. No miracle claims."
        aside={
          <p className="text-[0.9375rem] text-graphite">
            <span className="tnum block font-display text-[3.5rem] leading-none font-extrabold tracking-[-0.05em] text-charcoal" data-count>
              {LEARN.length}
            </span>
            plain-language answers, each with a food-first list and the tool that helps.
          </p>
        }
      />
      <WithRail
        className="mt-12 md:mt-16"
        rail={
          <>
            <RailAsk topic="nutrition" />
            <RailProducts title="If a product fits" />
          </>
        }
      >
        <ol className="border-t border-line" data-batch>
          {LEARN.map((l, i) => (
            <li key={l.slug} className="border-b border-line">
              <Link href={"/learn/" + l.slug} className="group grid grid-cols-[2.5rem_minmax(0,1fr)] gap-4 py-7 sm:grid-cols-[3.5rem_minmax(0,1fr)_auto] sm:gap-6">
                <span className="tnum pt-1.5 font-display text-[0.9375rem] font-semibold text-accent">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className="block font-display text-[clamp(1.25rem,1rem+0.9vw,1.875rem)] leading-tight font-bold tracking-[-0.025em] text-charcoal transition-colors group-hover:text-accent">{l.question}</span>
                  <span className="mt-2 block max-w-[68ch] text-[0.9375rem] text-body">{l.short}</span>
                </span>
                <span aria-hidden className="hidden size-11 place-items-center self-center rounded-full ring-1 ring-line transition-colors group-hover:bg-charcoal group-hover:text-snow group-hover:ring-charcoal sm:grid">
                  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </WithRail>
    </div>
  );
}
