"use client";

// A client component on purpose: the global [data-split]/[data-rise] entrances (Providers) must not
// run while part of this tree is hydrated and part is still waiting for a client chunk.
import Image from "next/image";
import Link from "next/link";
import { FREE_SHIPPING_AT, PRODUCT_BY_SLUG, formatINR } from "@/data/products";
import { LANDING_BY_SLUG, keyDoses } from "@/data/landing";
import { partnerOf, routineFor, routinePrice } from "@/data/routines";
import { CONTACT_FAQ } from "@/features/contact/faq";
import { CapsuleOrFormula } from "@/features/routines/CapsuleOrFormula";
import { COD_FEE, DELIVERY_FEE, MONTHLY_OFF, perDayLabel, perServe, unitPrice } from "@/lib/pricing";
import { DISCLAIMER } from "@/lib/compliance";
import { packAlt, packSrc, plinthSrc } from "@/lib/media";
import { whatsappLink } from "@/lib/whatsapp-link";
import { Icon } from "@/components/ui";
import { LpButton, LpStickyBar } from "./LandingActions";

/**
 * A paid-traffic landing page for one ad angle, in advertorial order: the hook in the ad's words,
 * the shopper's day, how the formula is built, the questions people ask first, proof matched to the
 * claim, what happens if it isn't right, then the offer. Desktop keeps a sticky buy rail on the right;
 * phones get a buy bar once the hook's buttons scroll away. Copy lives in src/data/landing.ts.
 */
export function LandingView({ slug }: { slug: string }) {
  const lp = LANDING_BY_SLUG[slug];
  const p = PRODUCT_BY_SLUG[lp.product];
  const routine = lp.cta === "routine" ? routineFor(p.slug) : undefined;
  const partner = routine ? partnerOf(p.slug) : undefined;
  const rp = routine ? routinePrice(routine) : null;
  const name = p.name.replace("™", "");
  const perDay = perDayLabel(perServe(p, "standard"));
  const monthly = unitPrice(p, "standard", true);
  const monthlyOff = Math.round(MONTHLY_OFF * 100);
  const doses = keyDoses(lp, p);
  const returns = CONTACT_FAQ.find((f) => f.id === "returns")?.a;
  const wa = whatsappLink(`Hi, I have a question about ${name} before I buy.`);

  const cta = routine ? "routine" : "product";
  const primaryLabel = rp ? `Add the routine · ${formatINR(rp.price)}` : `Add to cart · ${formatINR(p.price)}`;
  const btn = { lp: lp.slug, product: p.slug, routineId: routine?.id };
  const chips = ["Every dose on the label", "Vegetarian capsule", `Cash on delivery (+₹${COD_FEE})`, "7-day returns on unopened packs"];

  const routineLine =
    rp && partner ? (
      <>
        Pairs with {partner.name}. Both for {formatINR(rp.price)}, save {formatINR(rp.saves)}
        {rp.price >= FREE_SHIPPING_AT ? ", ships free" : ""}.
      </>
    ) : null;

  return (
    <>
      {/* Hook */}
      <section aria-labelledby="lp-h">
        <div className="wrap grid gap-x-12 gap-y-6 pt-6 pb-10 sm:pt-10 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-7 lg:row-start-1 lg:self-end">
            <p className="text-[0.875rem] font-medium text-accent">{p.name}</p>
            <h1 id="lp-h" data-split className="mt-2 font-display text-[clamp(2.25rem,1.2rem+4.2vw,4.75rem)] leading-[0.98] font-bold tracking-[-0.04em] text-balance text-charcoal">
              {lp.hook}
            </h1>
            <p className="lead mt-5 lg:!text-[1.1875rem]" data-rise="0.1">
              {lp.subhook}
            </p>
          </div>

          <div className="relative lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:self-center">
            <div className="relative mx-auto aspect-[4/5] w-[min(70%,19rem)] sm:w-[min(60%,22rem)] lg:w-full lg:max-w-[28rem]">
              <span aria-hidden className="absolute inset-x-[6%] top-[22%] bottom-[3%] rounded-[2rem] bg-off" />
              <Image src={packSrc(p, "front")} alt={packAlt(p)} fill priority sizes="(min-width:1024px) 28rem, 70vw" className="object-contain" data-pack={p.slug} />
            </div>
          </div>

          <div className="lg:col-span-7 lg:row-start-2">
            <p className="tnum flex flex-wrap items-baseline gap-x-3 gap-y-1 text-charcoal">
              <strong className="text-[1.875rem] leading-none">{formatINR(p.price)}</strong>
              <span className="text-[0.9375rem] text-graphite">
                {perDay} · {p.packCount} · MRP incl. of all taxes
              </span>
            </p>
            <div data-lp-hook-cta className="mt-4 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
              <LpButton {...btn} cta={cta} placement="hook" className="!min-h-14 !text-[1rem] sm:min-w-[17rem]">
                {primaryLabel}
              </LpButton>
              {rp && (
                <LpButton {...btn} cta="product" placement="hook" className="btn-outline !min-h-14">
                  Just {name} · {formatINR(p.price)}
                </LpButton>
              )}
            </div>
            {routineLine && <p className="mt-2.5 text-[0.875rem] text-body">{routineLine}</p>}
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[0.8125rem] text-charcoal" aria-label="Why people buy here">
              {chips.map((c) => (
                <li key={c} className="flex items-center gap-1.5">
                  <Icon.Check className="size-4 shrink-0 text-veg" />
                  {c}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <div className="wrap grid gap-x-12 border-t border-line lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          {/* Problem */}
          <section className="section-tight" aria-labelledby="lp-problem-h">
            <h2 id="lp-problem-h" className="sr-only">
              Your day
            </h2>
            <div className="max-w-[62ch] space-y-5" data-stagger>
              {lp.problem.map((para, i) => (
                <p key={i} className={i === 0 ? "font-display text-[clamp(1.25rem,1rem+0.9vw,1.625rem)] leading-snug font-medium text-charcoal" : "text-[1.0625rem] leading-relaxed text-body"}>
                  {para}
                </p>
              ))}
            </div>
          </section>

          {/* Mechanism */}
          <section className="border-t border-line section-tight" aria-labelledby="lp-mech-h">
            <h2 id="lp-mech-h" className="h2" data-split>
              How {name} is <em className="font-serif font-normal">built</em>
            </h2>
            <p className="lead mt-4" data-rise>
              {lp.mechanism}
            </p>
            <div className="mt-8 rounded-[1.75rem] bg-off p-4 ring-1 ring-line sm:p-6">
              <CapsuleOrFormula p={p} />
            </div>
          </section>

          {/* Objections */}
          <section className="border-t border-line section-tight" aria-labelledby="lp-faq-h">
            <h2 id="lp-faq-h" className="h2">
              Questions people ask first
            </h2>
            <div className="mt-6 divide-y divide-line border-y border-line">
              {lp.objections.map((o) => (
                <details key={o.q} className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[1.0625rem] font-semibold text-charcoal [&::-webkit-details-marker]:hidden">
                    {o.q}
                    <Icon.Plus className="size-5 shrink-0 transition-transform group-open:rotate-45" />
                  </summary>
                  <p className="mt-2 max-w-[62ch] text-body">{o.a}</p>
                </details>
              ))}
              <details className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[1.0625rem] font-semibold text-charcoal [&::-webkit-details-marker]:hidden">
                  What does the label warn about?
                  <Icon.Plus className="size-5 shrink-0 transition-transform group-open:rotate-45" />
                </summary>
                <ul className="mt-2 max-w-[62ch] space-y-1.5 text-[0.9375rem] text-body">
                  {p.safety.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </details>
            </div>
          </section>

          {/* Proof matched to the claim */}
          <section className="border-t border-line section-tight" aria-labelledby="lp-proof-h">
            <h2 id="lp-proof-h" className="h2">
              Printed on the label
            </h2>
            <div className="mt-8 grid gap-8 md:grid-cols-2 md:items-start">
              <div className="rounded-xl border-2 border-charcoal bg-surface p-4 text-charcoal">
                <p className="font-display text-[1.125rem] font-bold">{p.name}</p>
                <p className="border-b-4 border-charcoal pb-2 text-[0.8125rem] text-graphite">Per day (two capsules)</p>
                <ul>
                  {doses.map((d) => (
                    <li key={d.name} className="flex items-baseline justify-between gap-4 border-b border-line py-2 text-[0.9375rem]">
                      <span>{d.name}</span>
                      <span className="tnum shrink-0 font-bold">{d.dose}</span>
                    </li>
                  ))}
                </ul>
                <Link href={`/products/${p.slug}#label`} className="link-u mt-3 inline-block text-[0.875rem]">
                  See the full label
                </Link>
              </div>
              <div>
                <ul className="flex flex-wrap gap-2" aria-label="Branded ingredients">
                  {p.keyIngredients.map((k) => (
                    <li key={k} className="rounded-full px-3 py-1 text-[0.8125rem] font-medium text-charcoal ring-1 ring-line">
                      {k}
                    </li>
                  ))}
                </ul>
                <ul className="mt-5 space-y-3">
                  {lp.proofPoints.map((pt) => (
                    <li key={pt} className="flex gap-2.5 text-[0.9375rem] text-body">
                      <Icon.Check className="mt-0.5 size-4 shrink-0 text-veg" />
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Risk reversal: real policy only */}
          <section className="border-t border-line section-tight" aria-labelledby="lp-risk-h">
            <h2 id="lp-risk-h" className="h2">
              Before you pay
            </h2>
            <dl className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2">
              {returns && (
                <div>
                  <dt className="font-semibold text-charcoal">Returns</dt>
                  <dd className="mt-1 text-body">{returns}</dd>
                </div>
              )}
              <div>
                <dt className="font-semibold text-charcoal">Delivery and payment</dt>
                <dd className="mt-1 text-body">
                  {formatINR(DELIVERY_FEE)} delivery, free from {formatINR(FREE_SHIPPING_AT)}. Pay by UPI or card, or cash on delivery for {formatINR(COD_FEE)} more.
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="font-semibold text-charcoal">Questions first?</dt>
                <dd className="mt-1 text-body">
                  Every dose is printed on the label. Questions before you buy?{" "}
                  <a href={wa} target="_blank" rel="noopener noreferrer" className="link-u">
                    WhatsApp our nutrition team
                  </a>
                  .
                </dd>
              </div>
            </dl>
          </section>

          {/* Offer */}
          <section data-lp-offer className="border-t border-line section-tight" aria-labelledby="lp-offer-h">
            {routine && rp && partner ? (
              <div className="rounded-[1.75rem] bg-surface p-5 ring-1 ring-line sm:p-8">
                <h2 id="lp-offer-h" className="h2">
                  {routine.name}
                </h2>
                <p className="lead mt-3">{routine.tagline}</p>
                <div className="mt-6 grid grid-cols-2 gap-3 sm:max-w-md">
                  {[p, partner].map((x) => (
                    <div key={x.slug}>
                      <span className="relative block aspect-square overflow-hidden rounded-2xl ring-1 ring-line">
                        <Image src={plinthSrc(x)} alt={packAlt(x)} fill sizes="(min-width:640px) 14rem, 40vw" className="object-cover" />
                      </span>
                      <p className="mt-1.5 text-[0.8125rem] font-medium text-charcoal">{x.name}</p>
                      <p className="text-[0.75rem] text-graphite">{x.claims[0]}</p>
                    </div>
                  ))}
                </div>
                <p className="tnum mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-charcoal">
                  <strong className="text-[1.75rem] leading-none">{formatINR(rp.price)}</strong>
                  <span className="text-graphite">
                    MRP <span className="line-through">{formatINR(rp.mrp)}</span>
                  </span>
                  <span className="rounded-full bg-save-soft px-2.5 py-0.5 text-[0.8125rem] font-semibold text-save">Save {formatINR(rp.saves)}</span>
                </p>
                <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
                  <LpButton {...btn} cta="routine" placement="offer" className="!min-h-14 sm:min-w-[16rem]">
                    Add the routine
                  </LpButton>
                  <LpButton {...btn} cta="product" placement="offer" className="btn-outline !min-h-14">
                    Just {name} · {formatINR(p.price)}
                  </LpButton>
                </div>
                <p className="mt-3 text-[0.8125rem] text-graphite">The routine saving is applied in the cart when both are one-time purchases.</p>
                <MonthlyNote monthly={monthly} off={monthlyOff} />
              </div>
            ) : (
              <div className="grid gap-6 rounded-[1.75rem] bg-surface p-5 ring-1 ring-line sm:grid-cols-[12rem_1fr] sm:items-center sm:p-8">
                <span className="relative mx-auto block aspect-square w-40 overflow-hidden rounded-2xl ring-1 ring-line sm:w-full">
                  <Image src={plinthSrc(p)} alt={packAlt(p)} fill sizes="12rem" className="object-cover" />
                </span>
                <div>
                  <h2 id="lp-offer-h" className="h2">
                    {p.name}
                  </h2>
                  <p className="lead mt-2">{p.tagline}</p>
                  <p className="tnum mt-4 text-charcoal">
                    <strong className="text-[1.75rem]">{formatINR(p.price)}</strong>{" "}
                    <span className="text-graphite">
                      {perDay} · {p.packCount}
                    </span>
                  </p>
                  <LpButton {...btn} cta="product" placement="offer" className="mt-4 !min-h-14 w-full sm:w-auto sm:min-w-[16rem]">
                    Add to cart · {formatINR(p.price)}
                  </LpButton>
                  <MonthlyNote monthly={monthly} off={monthlyOff} />
                </div>
              </div>
            )}
          </section>

          <p className="pb-10 text-[0.75rem] leading-relaxed text-graphite">{DISCLAIMER}</p>
        </div>

        {/* Desktop buy rail */}
        <aside className="hidden lg:col-span-4 lg:block" aria-label={`Buy ${p.name}`}>
          <div className="sticky top-[calc(var(--sticky-top,var(--header-h))+1.5rem)] my-10 rounded-2xl bg-surface p-5 ring-1 ring-line">
            <div className="flex items-center gap-3">
              <span className="relative block size-16 shrink-0 overflow-hidden rounded-xl ring-1 ring-line">
                <Image src={plinthSrc(p)} alt="" fill sizes="64px" className="object-cover" />
              </span>
              <span className="min-w-0">
                <span className="block font-display font-semibold leading-tight text-charcoal">{p.name}</span>
                <span className="tnum block text-[0.875rem] text-graphite">
                  {formatINR(p.price)} · {perDay}
                </span>
              </span>
            </div>
            <ul className="mt-4 space-y-1.5 border-t border-line pt-4 text-[0.875rem] text-charcoal">
              {p.claims.map((c) => (
                <li key={c} className="flex gap-2">
                  <Icon.Check className="mt-0.5 size-4 shrink-0 text-veg" />
                  {c}
                </li>
              ))}
            </ul>
            <LpButton {...btn} cta={cta} placement="rail" className="mt-5 w-full">
              {primaryLabel}
            </LpButton>
            {rp && (
              <>
                <LpButton {...btn} cta="product" placement="rail" className="btn-outline mt-2 w-full">
                  Just {name} · {formatINR(p.price)}
                </LpButton>
                <p className="mt-2.5 text-[0.8125rem] leading-snug text-body">{routineLine}</p>
              </>
            )}
            <p className="mt-4 text-[0.75rem] leading-snug text-graphite">
              {chips.join(" · ")}. Monthly: {formatINR(monthly)} a bottle ({monthlyOff}% off).
            </p>
          </div>
        </aside>
      </div>

      <LpStickyBar title={rp ? `${routine?.name}: ${formatINR(rp.price)}` : p.name} price={rp ? `Save ${formatINR(rp.saves)} on the pair` : `${formatINR(p.price)} · ${perDay}`}>
        <LpButton {...btn} cta={cta} placement="sticky" className="btn-sm !min-h-11 !px-5">
          {rp ? "Add the routine" : "Add to cart"}
        </LpButton>
      </LpStickyBar>
    </>
  );
}

function MonthlyNote({ monthly, off }: { monthly: number; off: number }) {
  return (
    <p className="mt-5 border-t border-line pt-4 text-[0.875rem] leading-relaxed text-body">
      Taking it every month? Subscribe for {formatINR(monthly)} a bottle ({off}% off), with a WhatsApp heads-up before each dispatch. Skip, pause or cancel anytime.{" "}
      <Link href="/subscribe" className="link-u">
        How monthly works
      </Link>
    </p>
  );
}
