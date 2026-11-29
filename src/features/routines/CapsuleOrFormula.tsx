import type { Product } from "@/data/products";
import { capsuleGroups, type CapsuleDesign } from "@/data/capsules";
import { CapsuleArt, Swatch } from "@/components/sb/CapsuleDiagram";

/**
 * What is inside one product's capsule: the cutaway and a legend of each group (powder, beads) with
 * the label dose of every active. Products without a bead design (Women Monthly Nutrition) show
 * their formula groups instead. Shared by the landing pages and the routine pages.
 */
export function CapsuleOrFormula({ p, compact = false }: { p: Product & { capsule?: CapsuleDesign }; compact?: boolean }) {
  const groups = capsuleGroups(p);
  const name = p.name.replace("™", "");

  if (!groups.length) {
    return (
      <div>
        <ul className={`grid gap-3 ${compact ? "" : "sm:grid-cols-2"}`}>
          {p.formula.map((g) => (
            <li key={g.group} className="rounded-2xl bg-surface p-4 ring-1 ring-line">
              <p className="font-semibold text-charcoal">{g.group}</p>
              <ul className="mt-2 space-y-1.5 border-t border-line pt-2">
                {g.items.map((it) => (
                  <li key={it.name} className="flex items-baseline justify-between gap-3 text-[0.8125rem]">
                    <span className="text-body">{it.name}</span>
                    <span className="tnum shrink-0 font-semibold text-charcoal">{it.dose}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-[0.75rem] text-graphite">A single-fill vegetarian capsule. Doses are per day (two capsules).</p>
      </div>
    );
  }

  const beads = groups.filter((g) => g.kind === "bead").length;
  return (
    <div>
      <div className="text-charcoal">
        <CapsuleArt groups={groups} seed={p.slug} className="mx-auto w-full max-w-[34rem]" title={`Cutaway of the ${name} capsule: a powder and ${beads} bead groups`} />
      </div>
      <ul className={`mt-4 grid gap-3 ${compact ? "" : "sm:grid-cols-2"}`}>
        {groups.map((g) => (
          <li key={g.key} className="rounded-2xl bg-surface p-4 ring-1 ring-line">
            <div className="flex items-center gap-3">
              <Swatch colour={g.colour} className="size-6" />
              <span className="min-w-0">
                <span className="block text-[0.9375rem] leading-tight font-semibold text-charcoal">{g.roleLabel === "Dissolves first" ? g.name : g.roleLabel}</span>
                <span className="block text-[0.75rem] text-graphite">{g.note}</span>
              </span>
            </div>
            <ul className="mt-3 space-y-1.5 border-t border-line pt-3">
              {g.actives.map((a) => (
                <li key={a.name} className="flex items-baseline justify-between gap-3 text-[0.8125rem]">
                  <span className="text-body">{a.name}</span>
                  {a.dose && (
                    <span className="tnum shrink-0 font-semibold text-charcoal">
                      {a.dose}
                      {a.shared && <span className="ml-1 text-[0.6875rem] font-medium text-graphite">split</span>}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[0.75rem] text-graphite">
        Doses are per day (two capsules). &ldquo;Split&rdquo; means the dose is shared between groups. Bead roles describe how the capsule is designed.
      </p>
    </div>
  );
}
