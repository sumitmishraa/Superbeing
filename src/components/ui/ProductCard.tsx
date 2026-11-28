"use client";

import Image from "next/image";
import Link from "next/link";
import { NEED_BY_ID, formatINR, type Product } from "@/data/products";
import { doseFor, packAlt, plinthSrc, priceRange } from "@/lib/media";
import { perDayLabel, perServe, unitPrice } from "@/lib/pricing";
import { useStore } from "@/lib/store";
import { Icon } from "./icons";
import { WishlistButton } from "./WishlistButton";

const CARD_IMAGE_SIZES = "(min-width:1280px) 24vw, (min-width:640px) 45vw, 90vw";
const ROUND_ACTION = "grid size-9 place-items-center rounded-full bg-snow text-charcoal shadow-sm hover:text-accent";

/**
 * Product tile (v5): white card, plinth shot that turns to the back of the pack on hover, need tag,
 * wishlist / quick view icons, name, one-line benefit, the lead active with its printed dose, price
 * (the MRP, incl. of all taxes) with price per day and the subscriber price, and an always-visible Add.
 * No stars: there are no verified reviews yet, so none are shown. `featured` adds Quick view beside Add.
 */
export function ProductCard({ product: p, priority, featured }: { product: Product; priority?: boolean; featured?: boolean }) {
  const live = p.status === "live";
  const openQuickShop = useStore((s) => s.setQuickShop);
  const add = useStore((s) => s.addToCart);
  const need = NEED_BY_ID[p.need];
  const lead = p.keyIngredients[0];
  const leadDose = live && lead ? doseFor(p, lead) : null;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-[1.5rem] bg-surface shadow-[var(--shadow-soft)] ring-1 ring-line/60 transition-shadow duration-300 hover:shadow-[var(--shadow-lift)]">
      <div className="relative overflow-hidden bg-[linear-gradient(180deg,#eef3fc,#e3ecfa)]">
        <Link href={`/products/${p.slug}`} className="relative block aspect-square" aria-label={`${p.name}, ${live ? priceRange(p, formatINR) : "coming soon"}`}>
          <Image
            src={plinthSrc(p)}
            alt={packAlt(p)}
            fill
            priority={priority}
            sizes={CARD_IMAGE_SIZES}
            data-pack={p.slug}
            className={`object-cover transition-[transform,opacity] duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.04] ${live ? "group-hover:opacity-0" : ""}`}
          />
          {live && (
            <Image
              src={plinthSrc(p, true)}
              alt=""
              fill
              sizes={CARD_IMAGE_SIZES}
              className="scale-[1.04] object-cover opacity-0 transition-[transform,opacity] duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-100 group-hover:opacity-100"
            />
          )}
        </Link>
        {live ? (
          <span className="absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[0.6875rem] font-semibold text-charcoal shadow-sm backdrop-blur">{need.short}</span>
        ) : (
          <span className="absolute top-3 left-3 rounded-full bg-charcoal px-3 py-1 text-[0.75rem] text-snow">Coming soon</span>
        )}
        <div className="absolute top-3 right-3 flex flex-col gap-2 transition-[transform,opacity] duration-300 lg:translate-x-3 lg:opacity-0 lg:group-focus-within:translate-x-0 lg:group-focus-within:opacity-100 lg:group-hover:translate-x-0 lg:group-hover:opacity-100">
          <WishlistButton slug={p.slug} name={p.name} className="!size-9 rounded-full bg-snow text-charcoal shadow-sm hover:text-accent" />
          {live && (
            <>
              <button type="button" onClick={() => openQuickShop(p.slug)} className={ROUND_ACTION} aria-label={`Quick view ${p.name}`}>
                <Icon.Eye className="size-[18px]" />
              </button>
            </>
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4 pt-3.5">
        <h3 className="font-display text-[1rem] leading-snug font-bold text-charcoal">
          <Link href={`/products/${p.slug}`} className="hover:text-accent">
            {p.name}
          </Link>
        </h3>
        {live && p.tagline && <p className="mt-1 line-clamp-2 text-[0.8125rem] leading-snug text-graphite">{p.tagline}</p>}
        {leadDose && (
          <p className="mt-2.5 inline-flex max-w-full items-center gap-1.5 self-start rounded-full bg-accent-soft px-2.5 py-1 text-[0.75rem] font-medium text-accent-hover">
            <span className="truncate">{lead.replace(/[®™]/g, "")}</span>
            <span className="tnum shrink-0 font-semibold">{leadDose}</span>
          </p>
        )}
        <div className="mt-auto flex items-end justify-between gap-2 pt-4">
          <p className="tnum text-[0.8125rem] leading-tight text-graphite">
            {live ? (
              <>
                <strong className="block text-[1.0625rem] font-semibold text-charcoal">{priceRange(p, formatINR)}</strong>
                MRP · {perDayLabel(perServe(p, "standard"))}
                <span className="block text-save">{formatINR(unitPrice(p, "standard", true))} with Subscribe</span>
              </>
            ) : (
              "Coming soon"
            )}
          </p>
          {live ? (
            <div className="flex shrink-0 gap-1.5">
              {featured && (
                <button type="button" onClick={() => openQuickShop(p.slug)} className="btn btn-sm btn-outline max-sm:hidden">
                  Quick view
                </button>
              )}
              <button type="button" onClick={() => add(p.slug, { option: "standard", open: true })} className="btn btn-sm" aria-label={`Add ${p.name} to cart`}>
                Add
              </button>
            </div>
          ) : (
            <Link href={`/products/${p.slug}`} className="btn btn-sm btn-outline shrink-0">
              Read more
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
