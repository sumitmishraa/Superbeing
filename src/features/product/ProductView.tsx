"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { NEED_BY_ID, PRODUCTS, PRODUCT_BY_SLUG, type Product } from "@/data/products";
import { packTotal, unitPrice } from "@/lib/pricing";
import { useStore, type PackOption } from "@/lib/store";
import { Carousel, Icon, ProductCard } from "@/components/ui";
import { Gallery } from "./Gallery";
import { BuyBox } from "./BuyBox";
import { CapsuleDiagram } from "@/components/sb/CapsuleDiagram";
import { BenefitRing } from "@/features/home/BenefitRing";
import { capsuleGroups } from "@/data/capsules";
import { DoseSummary } from "./DoseSummary";
import { StickyBuyBar } from "./StickyBuyBar";
import { BeforeIBuy, PincodeCheck, TwinSection, usePdpView } from "./TruthSections";

/**
 * The product page, composed from the pieces in this folder. Owns the shared buy state (pack size,
 * monthly delivery) so the main buy box and the sticky bar always add the same thing.
 */

/** Same-need products first, then other live products: eight in all. */
function relatedTo(p: Product) {
  const sameNeed = PRODUCTS.filter((x) => x.need === p.need && x.slug !== p.slug);
  const otherLive = PRODUCTS.filter((x) => x.need !== p.need && x.status === "live");
  return [...sameNeed, ...otherLive].slice(0, 8);
}

function Breadcrumb({ p }: { p: Product }) {
  return (
    <div className="band-grey max-md:hidden">
      <nav aria-label="Breadcrumb" className="wrap crumbs flex flex-wrap items-center gap-2 py-4">
        <Link href="/" className="text-charcoal hover:text-accent">
          Home
        </Link>
        <Icon.ChevronRight className="size-3.5" />
        <Link href={`/shop?need=${p.need}`} className="text-charcoal hover:text-accent">
          {NEED_BY_ID[p.need].name}
        </Link>
        <Icon.ChevronRight className="size-3.5" />
        <span aria-current="page">{p.name}</span>
      </nav>
    </div>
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

  useEffect(() => pushRecent(p.slug), [p.slug, pushRecent]);
  usePdpView(p);

  // The sticky buy bar appears once the main buy controls have scrolled up out of view.
  useEffect(() => {
    if (!buy.current || !live) return;
    // Show the sticky bar whenever the main Add to cart is off screen, including below the fold on first load.
    const io = new IntersectionObserver(([e]) => setShowBar(!e.isIntersecting), { threshold: 0 });
    io.observe(buy.current);
    return () => io.disconnect();
  }, [live]);

  return (
    <div className={showBar ? "pb-24 lg:pb-20" : ""}>
      <Breadcrumb p={p} />

      {/* Each product page takes its need's colour as a soft field behind the gallery and buy box. */}
      <div className="grain" style={{ background: `linear-gradient(180deg, color-mix(in oklab, ${NEED_BY_ID[p.need].colour} 10%, var(--off)) 0%, var(--snow) 70%)` }}>
        <section className="wrap relative z-[2] grid gap-5 pt-4 pb-16 md:grid-cols-12 md:gap-10 md:pt-10">
          <Gallery p={p} />
          <BuyBox p={p} buyRef={buy} option={option} setOption={setOption} subscribe={subscribe} setSubscribe={setSubscribe} qty={qty} setQty={setQty} price={price} />
        </section>
      </div>

      {live && (
        <div className="wrap -mt-8 pb-6 md:w-1/2 md:ml-auto">
          <PincodeCheck p={p} />
        </div>
      )}
      {/* v8 CRO pass: six sections after the buy box (was thirteen). ScienceLayers, TwinSection, Infographic,
          TruthPanel and Perspectives are parked in TruthSections/Infographic until their data is final. */}
      {live && <BenefitRing product={p} />}
      {live && p.capsule && (
        <div id="capsule" className="wrap section-tight scroll-mt-28">
          <CapsuleDiagram groups={capsuleGroups(p)} seed={p.slug} productName={p.name} />
        </div>
      )}
      {/* Kept on request (2 Dec): the 3D pack model. */}
      {live && <TwinSection p={p} />}
      {live && <DoseSummary p={p} />}
      {live && <BeforeIBuy p={p} />}

      <section className="wrap pb-24" aria-labelledby="same-h">
        <h2 id="same-h" className="sec-title" data-rise>
          You may also like
        </h2>
        <div className="mt-10">
          <Carousel label="You may also like">
            {relatedTo(p).map((x) => (
              <ProductCard key={x.slug} product={x} />
            ))}
          </Carousel>
        </div>
      </section>

      {live && <StickyBuyBar p={p} option={option} subscribe={subscribe} qty={lineQty} price={price} visible={showBar} />}
    </div>
  );
}
