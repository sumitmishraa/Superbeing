import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/ui";

/**
 * "Made for real days": a six-picture grid of everyday Indian routines (where other stores show an
 * Instagram feed), each linking to the shop. Illustrative lifestyle photos, not customers or reviews.
 */

const PICTURES = [
  { src: "/media/v5/day-family.webp", alt: "A grandmother and her daughter laughing over chai" },
  { src: "/media/v5/day-cycle.webp", alt: "A man cycling to work on a tree-lined road" },
  { src: "/media/v5/day-yoga.webp", alt: "A woman stretching on a yoga mat at home" },
  { src: "/media/v5/day-pantry.webp", alt: "Friends laughing together on a sofa" },
  { src: "/media/v5/need-hydration.webp", alt: "A man drinking water mid-run at sunrise" },
  { src: "/media/v5/need-stress.webp", alt: "A woman with tea on her balcony in the morning" },
];

export function RealDays() {
  return (
    <section className="wrap section-tight" aria-labelledby="days-title">
      <div className="flex items-center gap-6">
        <span className="h-px flex-1 bg-line" />
        <h2 id="days-title" className="h2 !text-[clamp(1.5rem,1.1rem+1.4vw,2.25rem)]">
          Made for real days
        </h2>
        <span className="h-px flex-1 bg-line" />
      </div>
      <div className="mt-8 grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-6" data-stagger>
        {PICTURES.map((picture, k) => (
          <Link key={k} href="/shop" className="group relative block aspect-square overflow-hidden rounded-[1.5rem]" aria-label="Shop all products">
            <Image src={picture.src} alt={picture.alt} fill sizes="(min-width:768px) 16vw, 50vw" className="object-cover transition-transform duration-700 group-hover:scale-110" />
            <span className="absolute inset-0 grid place-items-center bg-accent/0 text-snow opacity-0 transition-all duration-300 group-hover:bg-night/45 group-hover:opacity-100">
              <Icon.Bag className="size-7" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
