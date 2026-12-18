"use client";

import { CapsuleArt, Swatch } from "@/components/sb/CapsuleDiagram";
import type { CapsuleGroup } from "@/data/capsules";
import { LOOK_INSIDE } from "@/data/copy/look";

/** The capsule cut open: the drawing, then each group with its actives and label doses. No coating notes. */
export function Inside({ name, slug, groups }: { name: string; slug: string; groups: CapsuleGroup[] }) {
  if (!groups.length) return null;
  const short = name.replace("™", "");
  return (
    <div className="absolute inset-0 overflow-y-auto p-4 md:p-6">
      <CapsuleArt groups={groups} seed={slug} className="mx-auto w-full max-w-[26rem] text-[var(--c-ink)]" title={LOOK_INSIDE.artLabel(short, groups.length - 1)} />
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {groups.map((g) => (
          <li key={g.key} className="c-raised p-4">
            <div className="flex items-center gap-3">
              <Swatch colour={g.colour} />
              <p className="text-[1rem] font-semibold text-charcoal">{g.name}</p>
            </div>
            <ul className="mt-3 space-y-1.5">
              {g.actives.map((a) => (
                <li key={a.name} className="flex items-baseline justify-between gap-3 text-[0.9375rem] text-charcoal">
                  <span>{a.name}</span>
                  {a.dose && <span className="c-num shrink-0 font-semibold">{a.dose}</span>}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <p className="c-note mt-3">{LOOK_INSIDE.dosesNote}</p>
    </div>
  );
}
