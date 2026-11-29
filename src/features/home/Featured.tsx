import Link from "next/link";
import { LIVE_PRODUCTS } from "@/data/products";
import { Carousel, Icon, ProductCard } from "@/components/ui";

/** Slide widths: two-ish on phones, three on laptops, four from 1440px and five from 1680px. */
const PER_VIEW =
  "basis-[72%] sm:basis-[45%] lg:basis-[calc((100%-2.5rem)/3)] wide:basis-[calc((100%-3.75rem)/4)] 3xl:basis-[calc((100%-5rem)/5)]";

/** "Shop the range": the live products in a carousel, each with Quick shop. */
export function Featured() {
  return (
    <section className="wrap section" aria-labelledby="feat-title">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <h2 id="feat-title" className="h2" data-split>
          Shop the range
        </h2>
        <Link href="/shop" className="group inline-flex items-center gap-2 font-display text-[1rem] font-semibold text-charcoal" data-magnetic>
          <span className="tnum" data-count>
            {LIVE_PRODUCTS.length} formulas
          </span>
          <span className="grid size-10 place-items-center rounded-full bg-charcoal text-snow transition-transform group-hover:translate-x-1">
            <Icon.ChevronRight className="size-4" />
          </span>
        </Link>
      </div>
      <div className="mt-10" data-rise>
        <Carousel label="Featured products" perView={PER_VIEW}>
          {LIVE_PRODUCTS.slice(0, 10).map((p) => (
            <ProductCard key={p.slug} product={p} featured />
          ))}
        </Carousel>
      </div>
    </section>
  );
}
