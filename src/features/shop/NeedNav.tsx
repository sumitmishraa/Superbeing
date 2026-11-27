import Image from "next/image";
import { NEEDS, PRODUCTS, type NeedId } from "@/data/products";
import { packAlt, packSrc } from "@/lib/media";

/**
 * "Shop by need": a rail of neutral cards where the pack itself carries the colour. Each shows the
 * need, how many formulas it holds and the question it answers. Tapping the active card clears it.
 */

const RAIL = NEEDS.map((n) => {
  const list = PRODUCTS.filter((p) => p.need === n.id);
  const hero = list.find((p) => p.status === "live") ?? list[0];
  return { need: n, count: list.length, live: list.filter((p) => p.status === "live").length, hero };
}).filter((r) => r.count > 0);

export function NeedNav({ need, onChange }: { need: NeedId | ""; onChange: (need: NeedId | null) => void }) {
  return (
    <nav aria-label="Shop by need" className="no-scrollbar -mx-[var(--gutter)] flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-[var(--gutter)] px-[var(--gutter)] pb-2">
      <button
        type="button"
        onClick={() => onChange(null)}
        aria-pressed={!need}
        className="group relative flex w-[9.5rem] shrink-0 snap-start sm:w-[11.5rem] flex-col justify-between rounded-3xl bg-charcoal p-5 text-left text-snow transition-transform duration-300 hover:-translate-y-1 aria-pressed:ring-2 aria-pressed:ring-sky-2 aria-pressed:ring-offset-2 aria-pressed:ring-offset-snow"
      >
        <span className="text-[0.75rem] tracking-[0.14em] text-snow/60 uppercase">Everything</span>
        <span>
          <span className="font-display block text-[1.75rem] leading-none font-bold tracking-[-0.03em]">All formulas</span>
          <span className="mt-2 block text-[0.8125rem] text-snow/70">{PRODUCTS.length} formulas, every dose printed</span>
        </span>
      </button>
      {RAIL.map(({ need: n, count, live, hero }) => {
        const on = need === n.id;
        return (
          <button
            key={n.id}
            type="button"
            onClick={() => onChange(on ? null : n.id)}
            aria-pressed={on}
            className="group relative flex w-[9.5rem] shrink-0 snap-start sm:w-[11.5rem] flex-col overflow-hidden rounded-3xl border border-line bg-off text-left transition-[transform,border-color] duration-300 hover:-translate-y-1 hover:border-charcoal/30 aria-pressed:border-charcoal aria-pressed:bg-snow"
          >
            <span className="relative block aspect-[5/4] w-full">
              <Image src={packSrc(hero, "front")} alt={packAlt(hero)} fill sizes="184px" className="object-contain p-3 transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.06] group-hover:-rotate-2" />
            </span>
            <span className="block px-4 pb-4">
              <span className="font-display block text-[1.125rem] leading-tight font-bold tracking-[-0.02em] text-charcoal">{n.short}</span>
              <span className="mt-1 block text-[0.75rem] text-graphite">
                {live} live{count > live ? ` · ${count - live} soon` : ""}
              </span>
            </span>
            {on && <span className="absolute top-3 right-3 rounded-full bg-charcoal px-2 py-0.5 text-[0.6875rem] text-snow">Selected</span>}
          </button>
        );
      })}
    </nav>
  );
}
