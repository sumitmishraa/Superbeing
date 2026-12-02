"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { FREE_SHIPPING_AT, doseCount, formatINR, type Product } from "@/data/products";
import { doseFor, etaLabel, ingredientImage } from "@/lib/media";
import { useHydrated, type PackOption } from "@/lib/store";
import { COD_FEE, MONTHLY_OFF, packDays, packLabel, packPrice, packRate, packTotal, perDayLabel, unitPrice } from "@/lib/pricing";
import { AddToCart, BuyNow, Icon, PackSizePicker, VegMark, WishlistButton } from "@/components/ui";
import { BRAND } from "@/lib/site";
import { whatsappLink } from "@/lib/whatsapp-link";
import { routineFor } from "@/data/routines";
import { RoutineCard } from "@/features/routines/RoutineCard";
import { Accordion } from "./Accordion";
import { DoseLabel } from "./DoseLabel";
import { NotifyForm } from "./NotifyForm";

/**
 * Product text column (v8 CRO pass): name, price and the buy controls first; then key ingredients,
 * the routine pairing and four short answers. Everything a shopper needs to decide sits above the fold
 * on a phone; the detail (benefit ring, capsule, full label) follows below the gallery.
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
              className={`relative block size-14 rounded-xl bg-off transition-[outline-color] duration-200 outline outline-1 -outline-offset-1 ${active === i ? "outline-charcoal" : "outline-transparent"}`}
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
    <div className="mt-5 space-y-1.5 rounded-2xl bg-off p-4 text-[0.875rem] leading-snug" role="note" aria-label="Safety and allergens">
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
  /** Bottles chosen (1, 2 or 3; always 1 on monthly delivery). */
  qty: number;
  setQty: (n: number) => void;
  /** What the chosen line costs: all bottles after the pack saving, or one monthly pack. */
  price: number;
};

/**
 * 1 / 2 / 3 bottles (v8, after Trimacare's course packs). Every pill states its real total, its per-day
 * cost and what it saves; two bottles already cross the free-delivery line.
 */
function PackPicker({ p, qty, setQty }: { p: Product; qty: number; setQty: (n: number) => void }) {
  return (
    <div>
      <p className="label mb-2">How many bottles?</p>
      <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Number of bottles">
        {[1, 2, 3].map((n) => {
          const total = packTotal(p, n);
          const rate = packRate(n);
          return (
            <button key={n} type="button" role="radio" aria-checked={qty === n} onClick={() => setQty(n)} className="pack-pill">
              {n === 3 && <span className="absolute -top-2.5 right-2 rounded-full bg-save px-2 py-0.5 text-[0.6875rem] font-semibold text-white">Best value</span>}
              <span className="text-[0.9375rem] font-semibold text-charcoal">
                {n} {n === 1 ? "bottle" : "bottles"}
              </span>
              <span className="tnum text-[0.9375rem] text-charcoal">{formatINR(total)}</span>
              <span className="tnum text-[0.75rem] text-graphite">{perDayLabel(total / (p.days * n))}</span>
              <span className={`text-[0.75rem] leading-tight font-semibold ${rate ? "text-save" : "text-graphite"}`}>
                {rate ? `Save ${Math.round(rate * 100)}% · free delivery` : `${p.days} days`}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * One-time (default) or monthly auto-delivery. The saving is shown in rupees against the real MRP.
 * Billing runs on UPI Autopay; a WhatsApp alert before each dispatch lets the customer skip or pause.
 */
function PurchaseOptions({ p, option, subscribe, setSubscribe }: { p: Product; option: PackOption; subscribe: boolean; setSubscribe: (v: boolean) => void }) {
  const mrp = packPrice(p, option);
  const monthly = unitPrice(p, option, true);
  const opt = (on: boolean) =>
    `relative flex w-full cursor-pointer gap-3 rounded-2xl border p-3.5 text-left transition-colors active:scale-[0.99] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent ${on ? "border-charcoal bg-surface shadow-[var(--shadow-soft)]" : "border-line bg-transparent hover:border-graphite"}`;
  const dot = (on: boolean) => `mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2 ${on ? "border-charcoal" : "border-graphite/60"}`;
  return (
    <fieldset className="grid gap-2">
      <legend className="sr-only">How would you like to buy?</legend>
      <label className={opt(!subscribe)}>
        <input type="radio" name={`buy-${p.slug}`} className="sr-only" checked={!subscribe} onChange={() => setSubscribe(false)} />
        <span className={dot(!subscribe)} aria-hidden>
          {!subscribe && <span className="size-2.5 rounded-full bg-charcoal" />}
        </span>
        <span className="font-semibold text-charcoal">Buy once</span>
      </label>
      <label className={opt(subscribe)}>
        <input type="radio" name={`buy-${p.slug}`} className="sr-only" checked={subscribe} onChange={() => setSubscribe(true)} />
        <span className={dot(subscribe)} aria-hidden>
          {subscribe && <span className="size-2.5 rounded-full bg-charcoal" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-baseline justify-between gap-x-3">
            <span className="font-semibold text-charcoal">Monthly delivery</span>
            <span className="tnum text-charcoal">
              <strong>{formatINR(monthly)}</strong>/month <span className="text-[0.8125rem] text-graphite line-through">{formatINR(mrp)}</span>
            </span>
          </span>
          <span className="mt-1 inline-block rounded-full bg-save-soft px-2 py-0.5 text-[0.75rem] font-semibold text-save">
            Save {Math.round(MONTHLY_OFF * 100)}% · {formatINR(mrp - monthly)} every month
          </span>
          {subscribe && <span className="mt-1.5 block text-[0.8125rem] text-graphite">WhatsApp heads-up 3 days before each dispatch. Reply to skip, pause or cancel.</span>}
        </span>
      </label>
    </fieldset>
  );
}

/** Pack choice, how to buy, Add to cart + Buy now, then the reassurance a first order needs. */
function BuyControls({ p, option, setOption, subscribe, setSubscribe, qty, setQty, price, buyRef }: BuyState & { p: Product; buyRef: React.Ref<HTMLDivElement> }) {
  const hydrated = useHydrated();
  // The date depends on the visitor's clock, so it is only filled in after hydration.
  const eta = hydrated ? etaLabel() : "";
  const lineQty = subscribe ? 1 : qty;
  return (
    <div className="mt-5 space-y-4">
      {p.trialPack && <PackSizePicker product={p} option={option} onChange={setOption} />}
      {!subscribe && !p.trialPack && <PackPicker p={p} qty={qty} setQty={setQty} />}
      <PurchaseOptions p={p} option={option} subscribe={subscribe} setSubscribe={setSubscribe} />

      <div ref={buyRef} className="grid grid-cols-2 gap-2">
        <AddToCart product={p} qty={lineQty} option={option} subscribe={subscribe} withPrice={price} className="!min-h-14 w-full !px-3 !text-[1rem]" />
        <BuyNow product={p} qty={lineQty} subscribe={subscribe} className="!min-h-14 w-full !px-3 !text-[1rem]" />
      </div>

      <ul className="space-y-2 text-[0.9375rem] text-charcoal">
        <li className="flex items-center gap-2">
          <Icon.Truck className="size-5 shrink-0 text-accent" />
          <span>
            Get it by <strong className="font-semibold">{eta || "3 to 5 days"}</strong>
            {" · "}
            {lineQty >= 2 || price >= FREE_SHIPPING_AT ? <span className="font-semibold text-save">Free delivery</span> : <>Free delivery on 2+ bottles</>}
          </span>
        </li>
        <li className="flex items-center gap-2">
          <Icon.Check className="size-5 shrink-0 text-veg" /> Pay by UPI or card, or cash on delivery (+{formatINR(COD_FEE)})
        </li>
      </ul>

      <ul className="flex flex-wrap gap-1.5 text-[0.75rem] font-medium text-charcoal" aria-label="Why you can trust this label">
        {["Every dose printed on the label", p.diet === "veg" ? "Vegetarian capsule" : null, BRAND.fssai ? `FSSAI Lic. ${BRAND.fssai}` : "FSSAI-licensed manufacturer"]
          .filter(Boolean)
          .map((t) => (
            <li key={t} className="rounded-full bg-off px-2.5 py-1 ring-1 ring-line">
              {t}
            </li>
          ))}
      </ul>

      {/* One quiet row for questions, so nobody leaves the page to ask. */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-3 text-[0.875rem]">
        <span className="text-graphite">Questions?</span>
        <a href={whatsappLink(`Hi Superbeing, I have a question about ${p.name}`)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 font-medium text-accent hover:underline">
          <Icon.Chat className="size-4" /> WhatsApp us
        </a>
        <Link href={`/guide?q=${encodeURIComponent(`Is ${p.name} right for me?`)}`} className="font-medium text-accent hover:underline">
          Ask SuperGuide
        </Link>
        <span className="ml-auto flex items-center gap-1.5">
          <WishlistButton slug={p.slug} name={p.name} className="!size-9 rounded-full border border-line" />
          <span className="text-graphite">Save</span>
        </span>
      </div>
    </div>
  );
}

/** `buyRef` marks the buy buttons so the page can show the sticky bar once they scroll away. */
export function BuyBox({ p, buyRef, ...buy }: BuyState & { p: Product; buyRef: React.Ref<HTMLDivElement> }) {
  const live = p.status === "live";
  const keys = live ? p.keyIngredients.slice(0, 4) : [];
  const many = !buy.subscribe && buy.qty > 1;
  const mrp = packPrice(p, buy.option) * (buy.subscribe ? 1 : buy.qty);

  return (
    <div className="md:col-span-6">
      {live && (
        <p className="hidden items-center gap-2 text-[0.875rem] text-accent md:flex">
          <Icon.Flask className="size-4" /> {doseCount(p)} actives, every dose on the label
        </p>
      )}
      <h1 className="mt-2 font-display text-[clamp(1.875rem,1.2rem+2.4vw,3.25rem)] leading-[1] font-bold tracking-[-0.035em] text-balance">{p.name}</h1>
      <p className="mt-2 text-[1rem] text-body">{live ? p.tagline : p.format}</p>
      {live && (
        <p className="tnum mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-charcoal">
          <span className="text-[1.75rem] font-semibold">{formatINR(buy.price)}</span>
          {(buy.subscribe || many) && <span className="text-[1rem] text-graphite line-through">{formatINR(mrp)}</span>}
          {(buy.subscribe || many) && <span className="rounded-full bg-save-soft px-2 py-0.5 text-[0.8125rem] font-semibold text-save">You save {formatINR(mrp - buy.price)}</span>}
          <span className="w-full text-[0.875rem] text-graphite">
            {buy.subscribe ? "per month" : many ? `${buy.qty} bottles` : "MRP"}, incl. of all taxes · {perDayLabel(buy.price / (packDays(p, buy.option) * (buy.subscribe ? 1 : buy.qty)))} · {packLabel(p, buy.option)} a bottle
          </span>
        </p>
      )}

      {live && <BuyControls p={p} buyRef={buyRef} {...buy} />}
      {live && routineFor(p.slug) && <RoutineCard routine={routineFor(p.slug)!} highlight={p.slug} source="pdp" className="mt-6" />}

      {live && keys.length > 0 && <KeyIngredients p={p} keys={keys} />}

      {!live && <p className="mt-6 max-w-[52ch] text-[1rem] leading-snug">{p.availabilityNote ?? "This formula is in label review. We will share its full label when it is ready."}</p>}

      {live && (
        <div className="mt-6 border-t border-line">
          <Accordion title="Full label" id="label">
            <DoseLabel product={p} />
          </Accordion>
          <Accordion title="How to take">
            <p className="text-[1rem] leading-snug">{p.howToTake}</p>
            <p className="mt-2 text-[0.875rem] text-graphite">{p.serve}.</p>
          </Accordion>
          <Accordion title="Can I take it with my medicines?">
            <p className="text-[1rem] leading-snug">
              {p.safety.find((s) => /medicine|doctor/i.test(s)) ?? "If you take regular medication, show the full label to your doctor before you start."}
            </p>
          </Accordion>
          <Accordion title="When will I notice anything?">
            <p className="text-[1rem] leading-snug">
              Nutrition works gradually. Take it every day as the label says, alongside good food, for about eight weeks before you judge how it fits your routine.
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
