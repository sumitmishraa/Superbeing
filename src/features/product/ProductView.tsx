"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { NEED_BY_ID, PRODUCTS, PRODUCT_BY_SLUG, type Product } from "@/data/products";
import { packDays, packTotal, unitPrice } from "@/lib/pricing";
import { useStore, type PackOption } from "@/lib/store";
import { Carousel, ProductCard } from "@/components/ui";
import { Care, CareHead, NextStep, TrustStrip } from "@/components/care";
import { partnerOf } from "@/data/routines";
import { PDP } from "@/data/copy/pdp";
import { Gallery } from "./Gallery";
import { BuyBox } from "./BuyBox";
import { StickyBuyBar } from "./StickyBuyBar";
import { BeforeIBuy, usePdpView } from "./TruthSections";
import { Faq, HowToTake, Inside, LabelSafety, LookBand, Overview, RoutineBlock, TabBar } from "./pdp/Sections";
import { heldPhoto } from "@/lib/media";

/**
 * The product page (v10 split-stage), composed from the pieces in this folder. Owns the shared buy state
 * (pack size, bottles, monthly delivery) so the buy column, the live slip and the sticky bar always agree.
 */

/** Same-need products first, then other live products: eight in all. The routine partner leads. */
function relatedTo(p: Product) {
  const sameNeed = PRODUCTS.filter((x) => x.need === p.need && x.slug !== p.slug);
  const otherLive = PRODUCTS.filter((x) => x.need !== p.need && x.status === "live");
  const partner = partnerOf(p.slug);
  const rest = [...sameNeed, ...otherLive].filter((x) => x.slug !== partner?.slug);
  return (partner ? [partner, ...rest] : rest).slice(0, 8);
}

function Crumbs({ p }: { p: Product }) {
  return (
    <nav aria-label="Breadcrumb" className="wrap hidden pt-5 text-[0.875rem] text-[var(--c-soft)] md:block">
      <ol className="flex flex-wrap items-center gap-x-2">
        <li>
          <Link href="/" className="hover:text-accent">
            {PDP.crumbHome}
          </Link>
        </li>
        <li aria-hidden>/</li>
        <li>
          <Link href={`/shop?need=${p.need}`} className="hover:text-accent">
            {NEED_BY_ID[p.need].name}
          </Link>
        </li>
        <li aria-hidden>/</li>
        <li aria-current="page" className="text-[var(--c-ink)]">
          {p.name}
        </li>
      </ol>
    </nav>
  );
}

export function ProductView({ slug }: { slug: string }) {
  const p = PRODUCT_BY_SLUG[slug];
  const live = p.status === "live";
  const [option, setOption] = useState<PackOption>("standard");
  const [subscribe, setSubscribe] = useState(false);
  const [qty, setQty] = useState(1);
  const [showBar, setShowBar] = useState(false);
  const buy = useRef<HTMLDivElement>(null);
  const pushRecent = useStore((s) => s.pushRecent);
  // Monthly delivery is one bottle a month; one-time buys can take 2 or 3 bottles at the pack saving.
  const lineQty = subscribe ? 1 : qty;
  const price = subscribe || option === "trial" ? unitPrice(p, option, subscribe) * lineQty : packTotal(p, lineQty);
  const days = packDays(p, option) * lineQty;

  useEffect(() => pushRecent(p.slug), [p.slug, pushRecent]);
  usePdpView(p);

  // The sticky buy bar shows whenever the main buy buttons are off screen. On a phone that includes the
  // first screen (the buttons sit below it); on a desktop it waits until they have scrolled past.
  useEffect(() => {
    if (!buy.current || !live) return;
    const phone = window.matchMedia("(max-width: 1023px)");
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting && (phone.matches || e.boundingClientRect.top < 0)), { threshold: 0 });
    io.observe(buy.current);
    return () => io.disconnect();
  }, [live]);

  const also = relatedTo(p);

  return (
    <Care className={showBar ? "pb-24 lg:pb-20" : ""}>
      <Crumbs p={p} />

      <section className="wrap grid grid-cols-1 gap-6 pt-3 pb-12 lg:grid-cols-12 lg:gap-12 lg:pt-6 lg:pb-16" aria-label={p.name}>
        <Gallery p={p} />
        <BuyBox p={p} buyRef={buy} option={option} setOption={setOption} subscribe={subscribe} setSubscribe={setSubscribe} qty={qty} setQty={setQty} price={price} />
      </section>

      {live && (
        <>
          <TabBar />
          <Overview p={p} />
          <RoutineBlock p={p} />
          <Inside p={p} />
          <HowToTake p={p} />
          <LabelSafety p={p} />
          <Faq p={p}>
            <BeforeIBuy p={p} />
          </Faq>
          <LookBand p={p} />
          <TrustStrip />
        </>
      )}

      <section className="wrap pb-10 md:pb-14" aria-labelledby="same-h">
        <CareHead id="same-h" title={PDP.also.more} />
        <div className="mt-8">
          <Carousel label={PDP.also.more}>
            {also.map((x) => (
              <ProductCard key={x.slug} product={x} />
            ))}
          </Carousel>
        </div>
      </section>

      <NextStep
        title={PDP.next.title}
        text={PDP.next.text}
        href="/get-me-sorted"
        cta={PDP.next.cta}
        secondary={{ href: "/shop", label: PDP.next.secondary }}
        image={live && heldPhoto(p) ? { src: heldPhoto(p)!.src, alt: heldPhoto(p)!.alt } : undefined}
      />

      {live && <StickyBuyBar p={p} option={option} subscribe={subscribe} qty={lineQty} price={price} days={days} visible={showBar} />}
    </Care>
  );
}
