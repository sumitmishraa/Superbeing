import Link from "next/link";
import { LIVE_PRODUCTS, PRODUCT_BY_SLUG } from "@/data/products";
import { Icon, ProductCard } from "@/components/ui";

/** One formula per line (him, her, everyone), so the three cards speak to every visitor. */
const PICKS = ["massbuild", "women-monthly-nutrition", "stresscalm-nutrition"];

/**
 * "Shop the range" (v8.1): three formulas and a "See all six" tile in one row on desktop (a swipe row on
 * phones). Showing all six took two scrolls; the shop has the full range one tap away.
 */
export function Featured() {
  const picks = PICKS.map((s) => PRODUCT_BY_SLUG[s]).filter((p) => p && p.status === "live");
  return (
    <section className="wrap section" aria-labelledby="feat-title">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 id="feat-title" className="h2" data-split>
          Shop the range
        </h2>
        <Link href="/shop" className="group inline-flex items-center gap-2 font-display text-[1rem] font-semibold text-charcoal">
          Shop all {LIVE_PRODUCTS.length}
          <span className="grid size-10 place-items-center rounded-full bg-charcoal text-snow transition-transform group-hover:translate-x-1">
            <Icon.ChevronRight className="size-4" />
          </span>
        </Link>
      </div>
      <ul className="no-scrollbar -mx-[var(--gutter)] mt-8 flex snap-x snap-mandatory gap-3 overflow-x-auto px-[var(--gutter)] pb-2 md:mx-0 md:mt-10 md:grid md:grid-cols-4 md:gap-5 md:overflow-visible md:px-0" data-batch>
        {picks.map((p) => (
          <li key={p.slug} className="w-[68vw] max-w-[18rem] shrink-0 snap-start md:w-auto md:max-w-none">
            <ProductCard product={p} />
          </li>
        ))}
        <li className="w-[68vw] max-w-[18rem] shrink-0 snap-start md:w-auto md:max-w-none">
          <Link
            href="/shop"
            className="group flex h-full min-h-72 flex-col justify-between rounded-[1.5rem] p-6 text-white transition-transform active:scale-[0.99]"
            style={{ background: "linear-gradient(160deg, var(--fact-a), var(--fact-b))" }}
          >
            <span className="text-[0.875rem] font-semibold text-sky-2">All {LIVE_PRODUCTS.length} formulas</span>
            <span>
              <span className="block font-display text-[1.75rem] leading-tight font-semibold">Skin, strength, stress, hair, veg gaps and her cycle.</span>
              <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-[0.9375rem] font-semibold text-charcoal transition-transform group-hover:translate-x-1">
                See all {LIVE_PRODUCTS.length} <Icon.ChevronRight className="size-4" />
              </span>
            </span>
          </Link>
        </li>
      </ul>
    </section>
  );
}
