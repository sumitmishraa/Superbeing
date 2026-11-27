import { LIVE_PRODUCTS } from "@/data/products";
import { Carousel, ProductCard } from "@/components/ui";

/** "Shop the range": the first ten live products in a carousel, each with Quick shop. */
export function Featured() {
  return (
    <section className="wrap section" aria-labelledby="feat-title">
      <p className="eyebrow" data-rise>
        Bestsellers
      </p>
      <h2 id="feat-title" className="h2 mt-3" data-rise>
        Shop the range
      </h2>
      <div className="mt-10">
        <Carousel label="Featured products">
          {LIVE_PRODUCTS.slice(0, 10).map((p) => (
            <ProductCard key={p.slug} product={p} featured />
          ))}
        </Carousel>
      </div>
    </section>
  );
}
