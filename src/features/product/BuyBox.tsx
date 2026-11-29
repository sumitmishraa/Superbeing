"use client";

import Image from "next/image";
import { useState } from "react";
import { FREE_SHIPPING_AT, doseCount, formatINR, type Product } from "@/data/products";
import { doseFor, etaLabel, ingredientImage } from "@/lib/media";
import { useHydrated, type PackOption } from "@/lib/store";
import { MONTHLY_OFF, packDays, packLabel, packPrice, perDayLabel, unitPrice } from "@/lib/pricing";
import { AddToCart, Icon, PackSizePicker, VegMark, WishlistButton } from "@/components/ui";
import { BRAND } from "@/lib/site";
import { routineFor } from "@/data/routines";
import { RoutineCard } from "@/features/routines/RoutineCard";
import { Accordion } from "./Accordion";
import { DoseLabel } from "./DoseLabel";
import { NotifyForm } from "./NotifyForm";

/**
 * Product text column: name and price, key ingredients, claims, the full label, the safety box,
 * then either the buy controls (live) or the Notify me form (coming soon).
 */

/** Up to four key-ingredient tiles; hovering or tapping one shows its dose per serve. */
function KeyIngredients({ p, keys }: { p: Product; keys: string[] }) {
  const [active, setActive] = useState(0);
  return (
    <div className="mt-6">
      <ul className="flex flex-wrap gap-2" aria-label="Key ingredients">
        {keys.map((k, i) => (
          <li key={k}>
            <button
              type="button"
              onPointerEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
              aria-pressed={active === i}
              aria-label={`${k}${doseFor(p, k) ? `, ${doseFor(p, k)} per serve` : ""}`}
              className={`relative block size-14 bg-off transition-[outline-color] duration-200 outline outline-1 -outline-offset-1 ${active === i ? "outline-charcoal" : "outline-transparent"}`}
            >
              <Image src={ingredientImage(k)} alt="" fill sizes="56px" className="object-contain p-1.5" />
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[0.875rem]" aria-live="polite">
        {keys[active]}
        {doseFor(p, keys[active]) ? <span className="tnum text-graphite"> · {doseFor(p, keys[active])} per serve</span> : null}
      </p>
    </div>
  );
}

/** Veg mark, allergens, front-of-pack warning and safety lines. Always shown, live or not. */
function SafetyNote({ p }: { p: Product }) {
  return (
    <div className="mt-5 space-y-1.5 bg-off p-4 text-[0.875rem] leading-snug" role="note" aria-label="Safety and allergens">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <VegMark diet={p.diet} />
        {p.allergens.length > 0 && <span>Allergens: {p.allergens.join(", ")}</span>}
      </div>
      {p.frontOfPackNote && <p className="font-semibold">{p.frontOfPackNote}.</p>}
      {p.status === "live" && p.safety.map((s) => <p key={s}>{s}</p>)}
      <p className="text-graphite">Food supplement. Not for medicinal use. Do not exceed the stated serve.</p>
    </div>
  );
}

type BuyState = {
  option: PackOption;
  setOption: (o: PackOption) => void;
  subscribe: boolean;
  setSubscribe: (v: boolean) => void;
  /** Price of one pack with the chosen option and monthly saving. */
  price: number;
};

/**
 * One-time or monthly auto-delivery, as two clear choices (after Decode Age's subscribe-and-save).
 * The saving is shown in rupees against the real MRP. Billing runs on UPI Autopay; the WhatsApp alert
 * before each dispatch lets the customer skip or pause with one reply.
 */
function PurchaseOptions({ p, option, subscribe, setSubscribe }: { p: Product; option: PackOption; subscribe: boolean; setSubscribe: (v: boolean) => void }) {
  const mrp = packPrice(p, option);
  const monthly = unitPrice(p, option, true);
  const opt = (on: boolean) =>
    `relative flex w-full cursor-pointer gap-3 rounded-2xl border p-4 text-left transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent ${on ? "border-charcoal bg-surface shadow-[var(--shadow-soft)]" : "border-line bg-transparent hover:border-graphite"}`;
  const dot = (on: boolean) => `mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2 ${on ? "border-charcoal" : "border-graphite/60"}`;
  return (
    <fieldset className="grid gap-2.5">
      <legend className="sr-only">How would you like to buy?</legend>
      <label className={opt(subscribe)}>
        <input type="radio" name={`buy-${p.slug}`} className="sr-only" checked={subscribe} onChange={() => setSubscribe(true)} />
        <span className={dot(subscribe)} aria-hidden>
          {subscribe && <span className="size-2.5 rounded-full bg-charcoal" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-baseline justify-between gap-x-3">
            <span className="font-semibold text-charcoal">Monthly auto-delivery</span>
            <span className="tnum text-charcoal">
              <strong className="text-[1.0625rem]">{formatINR(monthly)}</strong> <span className="text-[0.8125rem] text-graphite line-through">{formatINR(mrp)}</span>
            </span>
          </span>
          <span className="mt-1 inline-block rounded-full bg-save-soft px-2 py-0.5 text-[0.75rem] font-semibold text-save">
            Save {formatINR(mrp - monthly)} every month ({Math.round(MONTHLY_OFF * 100)}% off)
          </span>
          <span className="mt-1 block text-[0.75rem] text-graphite md:hidden">WhatsApp heads-up first · skip or cancel anytime</span>
          <span className="mt-2 hidden gap-1 text-[0.8125rem] text-body md:grid">
            <span className="flex gap-2"><Icon.Check className="mt-0.5 size-4 shrink-0 text-veg" /> WhatsApp alert 3 days before each dispatch. Reply to skip or pause.</span>
            <span className="flex gap-2"><Icon.Check className="mt-0.5 size-4 shrink-0 text-veg" /> Pays itself with UPI Autopay. Change or cancel anytime.</span>
            <span className="flex gap-2"><Icon.Check className="mt-0.5 size-4 shrink-0 text-veg" /> Free delivery, every month.</span>
          </span>
        </span>
      </label>
      <label className={opt(!subscribe)}>
        <input type="radio" name={`buy-${p.slug}`} className="sr-only" checked={!subscribe} onChange={() => setSubscribe(false)} />
        <span className={dot(!subscribe)} aria-hidden>
          {!subscribe && <span className="size-2.5 rounded-full bg-charcoal" />}
        </span>
        <span className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-3">
          <span className="font-semibold text-charcoal">One-time purchase</span>
          <strong className="tnum text-[1.0625rem] text-charcoal">{formatINR(mrp)}</strong>
        </span>
      </label>
    </fieldset>
  );
}

/** Delivery estimate, pack size, monthly option, Add to cart and Save to wishlist. */
function BuyControls({ p, option, setOption, subscribe, setSubscribe, price, buyRef }: BuyState & { p: Product; buyRef: React.Ref<HTMLDivElement> }) {
  const hydrated = useHydrated();
  // The date depends on the visitor's clock, so it is only filled in after hydration.
  const eta = hydrated ? etaLabel() : "";
  return (
    <div className="mt-4 space-y-3 md:mt-5 md:space-y-4">
      {p.trialPack && <PackSizePicker product={p} option={option} onChange={setOption} />}
      <PurchaseOptions p={p} option={option} subscribe={subscribe} setSubscribe={setSubscribe} />
      <div className="flex items-stretch gap-2">
        <div className="hidden min-w-[150px] flex-1 flex-col justify-center rounded-xl border border-charcoal px-4 py-3 text-[0.875rem] text-charcoal sm:flex">
          <span className="flex items-center gap-2 font-semibold">
            <Icon.Truck className="size-4 text-accent" /> Free delivery
          </span>
          <span className="text-graphite">from {formatINR(FREE_SHIPPING_AT)}: any two bottles</span>
        </div>
        <div ref={buyRef} className="flex flex-[1.4]">
          <AddToCart product={p} option={option} subscribe={subscribe} withPrice={price} className="!min-h-16 w-full !text-[1.0625rem]" />
        </div>
      </div>
      <p className="flex flex-wrap items-center gap-2 text-[0.9375rem] text-charcoal">
        <Icon.Truck className="size-5" /> Get it by <span className="underline">{eta || "in 3 to 5 days"}</span>
        <span className="text-[0.8125rem] text-graphite">(estimate)</span>
      </p>
      <p className="flex items-center gap-2 text-[0.9375rem] text-charcoal">
        <Icon.Check className="size-5 text-veg" /> UPI or card, or cash on delivery (+₹49)
      </p>
      <ul className="flex flex-wrap gap-1.5 text-[0.75rem] font-medium text-charcoal" aria-label="Why you can trust this label">
        {["Every dose printed on the label", "Vegetarian HPMC capsule", BRAND.fssai ? `FSSAI Lic. ${BRAND.fssai}` : "Made by an FSSAI Central-licensed manufacturer"].map((t) => (
          <li key={t} className="rounded-full bg-off px-2.5 py-1 ring-1 ring-line">
            {t}
          </li>
        ))}
      </ul>
      <div className="flex items-center gap-2">
        <WishlistButton slug={p.slug} name={p.name} className="!size-10 rounded-full border border-line" />
        <span className="text-[0.875rem]">Save to wishlist</span>
      </div>
    </div>
  );
}

/** `buyRef` marks the buy controls so the page can show the sticky bar once they scroll away. */
export function BuyBox({ p, buyRef, ...buy }: BuyState & { p: Product; buyRef: React.Ref<HTMLDivElement> }) {
  const live = p.status === "live";
  const keys = live ? p.keyIngredients.slice(0, 4) : [];

  return (
    <div className="md:col-span-6">
      {live && (
        <p className="hidden items-center gap-2 text-[0.875rem] text-accent md:flex">
          <Icon.Flask className="size-4" /> {doseCount(p)} actives, every dose on the label
        </p>
      )}
      <h1 className="mt-2 font-display text-[clamp(1.875rem,1.2rem+2.4vw,3.25rem)] leading-[1] font-bold tracking-[-0.035em] text-balance">{p.name}</h1>
      {live && (
        <p className="tnum mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-charcoal">
          <span className="text-[1.75rem] font-semibold">{formatINR(buy.price)}</span>
          {buy.subscribe ? (
            <span className="text-[0.9375rem] text-graphite">
              MRP <span className="line-through">{formatINR(packPrice(p, buy.option))}</span> · {perDayLabel(buy.price / packDays(p, buy.option))} · {packLabel(p, buy.option)}
            </span>
          ) : (
            <span className="text-[0.9375rem] text-graphite">
              MRP, incl. of all taxes · {perDayLabel(buy.price / packDays(p, buy.option))} · {packLabel(p, buy.option)}
            </span>
          )}
        </p>
      )}
      <p className="mt-2 text-[0.9375rem]">{live ? p.tagline : p.format}</p>

      {/* Buy controls sit straight under the price, so Add to cart is on the first screen. Detail follows. */}
      {live && <BuyControls p={p} buyRef={buyRef} {...buy} />}
      {live && routineFor(p.slug) && <RoutineCard routine={routineFor(p.slug)!} highlight={p.slug} source="pdp" className="mt-5" />}

      {live && keys.length > 0 && <KeyIngredients p={p} keys={keys} />}

      {live ? (
        <>
          <p className="mt-6 text-[0.9375rem]">{p.format}</p>
          <ul className="mt-3 space-y-1 text-[0.875rem]">
            {p.claims.map((c) => (
              <li key={c} className="flex gap-2">
                <span aria-hidden>•</span>
                {c}
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="mt-6 max-w-[52ch] text-[1rem] leading-snug">{p.availabilityNote ?? "This formula is in label review. We will share its full label when it is ready."}</p>
      )}

      {live && (
        <div className="mt-6 border-t border-line">
          <Accordion title="Full label" id="label">
            <DoseLabel product={p} />
          </Accordion>
          <Accordion title="How to take">
            <p className="text-[1rem] leading-snug">{p.howToTake}</p>
            <p className="mt-2 text-[0.875rem] text-graphite">{p.serve}.</p>
          </Accordion>
          <Accordion title="Why it is different">
            <p className="text-[1rem] leading-snug">{p.difference}</p>
          </Accordion>
          <Accordion title="Can I take it with my medicines?">
            <p className="text-[1rem] leading-snug">
              {p.safety.find((s) => /medicine|doctor/i.test(s)) ?? "If you take regular medication, show the full label to your doctor before you start."}
            </p>
          </Accordion>
          <Accordion title="When will I notice anything?">
            <p className="text-[1rem] leading-snug">
              Nutrition works gradually. Take it every day as the label says, alongside good food, for about eight weeks before you judge how it fits your routine. A
              monthly subscription keeps you stocked without thinking about it.
            </p>
          </Accordion>
        </div>
      )}

      <SafetyNote p={p} />

      {!live && (
        <div className="mt-8">
          <NotifyForm slug={p.slug} />
        </div>
      )}
    </div>
  );
}
