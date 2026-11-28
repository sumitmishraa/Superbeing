import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/ui";

/**
 * "Sound familiar?": the problems we exist for, in the visitor's own words, each a real-life photo
 * that leads to the goal page (food first, then the formula if it fits). Questions, not claims.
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
    <section aria-labelledby="problems-title" className="wrap section">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow" data-rise>
            The problem we solve
          </p>
          <h2 id="problems-title" className="h2 mt-3 max-w-[16ch]" data-rise>
            Sound <span className="font-serif text-cobalt">familiar?</span>
          </h2>
        </div>
        <p className="lead max-w-[26rem]" data-rise>
          Most supplements try to do everything. Ours start from one everyday problem and do one job, at a dose you can read on the front of the pack.
        </p>
      </div>

      <ul className="no-scrollbar -mx-[var(--gutter)] mt-10 flex snap-x snap-mandatory scroll-px-[var(--gutter)] gap-3 overflow-x-auto px-[var(--gutter)] pb-2 md:mx-0 md:grid md:grid-cols-5 md:overflow-visible md:px-0" data-stagger>
        {PROBLEMS.map((p) => (
          <li key={p.goal} className="w-[72vw] shrink-0 snap-start sm:w-[44vw] md:w-auto">
            <Link href={`/goals/${p.goal}`} className="group relative block aspect-[3/4] overflow-hidden rounded-[1.75rem] bg-off">
              <Image src={p.img} alt={p.alt} fill sizes="(min-width: 768px) 20vw, 72vw" className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-out)] group-hover:scale-[1.06]" />
              <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,transparent_45%,rgb(2_29_66/0.85))]" />
              <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
                <span className="font-display text-[1.25rem] leading-tight font-semibold text-white">{p.q}</span>
                <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-full bg-white/90 text-charcoal transition-transform duration-300 group-hover:translate-x-1 group-hover:bg-surface">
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
