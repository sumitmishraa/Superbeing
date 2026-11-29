import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/ui";

/**
 * "Sound familiar?": the problems we exist for, in the visitor's own words, each a real-life photo
 * that leads to the goal page (food first, then the formula if it fits). Questions, not claims.
 * The photos run edge to edge and wipe in; each question sits under its photo, not over it.
 */

const PROBLEMS = [
  { q: "More hair in the brush?", goal: "hair", img: "/media/v5/problem-hair.webp", alt: "A woman pulling a clump of shed hair from her brush" },
  { q: "Lying awake at 2am?", goal: "wind-down", img: "/media/v5/problem-sleep.webp", alt: "A man awake in bed at night, looking at the ceiling" },
  { q: "Training hard, recovering slowly?", goal: "strength", img: "/media/v6/need-muscle.webp", alt: "A man resting on a bench between sets in a quiet gym" },
  { q: "Running on empty by 4pm?", goal: "daily-basics", img: "/media/v5/problem-energy.webp", alt: "A tired man at his desk in the afternoon, rubbing his eyes" },
  { q: "Skin feeling dry or sun-stressed?", goal: "skin", img: "/media/v6/need-skin.webp", alt: "A man patting his face dry with a towel by a bathroom window" },
];

export function ProblemStrip() {
  return (
    <section aria-labelledby="problems-title" className="section overflow-hidden">
      <div className="wrap grid items-end gap-6 lg:grid-cols-12">
        <h2 id="problems-title" className="font-display text-[clamp(2.75rem,1.2rem+5.2vw,6.5rem)] leading-[0.9] font-bold tracking-[-0.05em] text-charcoal lg:col-span-7" data-split>
          Sound familiar?
        </h2>
        <p className="lead lg:col-span-4 lg:col-start-9" data-rise>
          Most supplements try to do everything. Ours start from one everyday problem and do one job, at a dose you can read on the front of the pack.
        </p>
      </div>

      <ul className="no-scrollbar mt-10 flex snap-x snap-mandatory scroll-px-[var(--gutter)] gap-3 overflow-x-auto px-[var(--gutter)] pb-2 md:mt-14 md:grid md:grid-cols-5 md:gap-4 md:overflow-visible">
        {PROBLEMS.map((p, i) => (
          <li key={p.goal} className="w-[72vw] shrink-0 snap-start sm:w-[44vw] md:w-auto">
            <Link href={`/goals/${p.goal}`} className="group block">
              <span className={`relative block aspect-[3/4] overflow-hidden rounded-[1.25rem] bg-off ${i % 2 ? "md:mt-12" : ""}`} data-reveal="clip">
                <Image src={p.img} alt={p.alt} fill sizes="(min-width: 768px) 20vw, 72vw" className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-out)] group-hover:scale-[1.05]" />
              </span>
              <span className="mt-4 flex items-start justify-between gap-3 border-t border-line pt-4">
                <span className="font-display text-[1.1875rem] leading-tight font-semibold text-charcoal transition-colors group-hover:text-accent">{p.q}</span>
                <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-charcoal text-snow transition-transform duration-300 group-hover:translate-x-1">
                  <Icon.ChevronRight className="size-4" />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
