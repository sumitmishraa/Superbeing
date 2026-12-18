"use client";

import Link from "next/link";
import { formatINR, type Product } from "@/data/products";
import {
  useHydrated,
  useStore,
  type CartLine,
  type PackOption,
} from "@/lib/store";
import {
  OFFER_BY_CODE,
  bestOffer,
  packDays,
  packLabel,
  packPrice,
  packRate,
  packTotal,
  perDayLabel,
  quote,
  unitPrice,
} from "@/lib/pricing";
import {
  AddToCart,
  BuyNow,
  PackSizePicker,
  WishlistButton,
} from "@/components/ui";
import {
  Segmented,
  Reveal,
  Slip,
  SlipHead,
  SlipRow,
  SlipTotal,
} from "@/components/care";
import { etaLabel } from "@/lib/media";
import { whatsappLink } from "@/lib/whatsapp-link";
import { PDP } from "@/data/copy/pdp";
import { NotifyForm } from "./NotifyForm";
import { PincodeCheck } from "./TruthSections";
import { SafetyNote } from "./pdp/Sections";
import { dayLabel, safeTagline, slipFor, topClaims } from "./pdp/helpers";

/**
 * The slim buy column (v10): what it is and what it does for me, the price, two plain ways to buy, the
 * buttons, then the live slip that sums up the current choice. Everything else (doses, how to take,
 * safety, questions) lives below the fold in the tabbed sections.
 */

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

/** Two plain ways to buy. Buy once is the default; monthly is only ever chosen by the shopper. */
function PurchaseCards({
  p,
  option,
  subscribe,
  setSubscribe,
  qty,
  setQty,
}: BuyState & { p: Product }) {
  const hydrated = useHydrated();
  const monthly = unitPrice(p, option, true);
  const mrp = packPrice(p, option);
  const name = `buy-${p.slug}`;
  const next = hydrated ? dayLabel(packDays(p, option)) : "";
  return (
    <fieldset className="grid gap-2.5">
      <legend className="sr-only">{PDP.buy.fieldLegend}</legend>

      <div className="c-choice flex-col !gap-3.5">
        <label className="flex cursor-pointer gap-3.5">
          <input
            type="radio"
            name={name}
            className="sr-only"
            checked={!subscribe}
            onChange={() => setSubscribe(false)}
          />
          <span className="c-tick" aria-hidden />
          <span className="min-w-0 flex-1">
            <span className="block text-[1.0625rem] font-semibold">
              {PDP.buy.once.title}
            </span>
            <span className="c-note block">{PDP.buy.once.note}</span>
          </span>
        </label>
        {!subscribe && !p.trialPack && (
          <Segmented
            className="w-full"
            label={PDP.buy.bottlesLabel}
            value={qty}
            onChange={setQty}
            options={[1, 2, 3].map((n) => {
              const rate = packRate(n);
              return {
                value: n,
                label: PDP.buy.bottle(n),
                sub: rate
                  ? PDP.buy.bottleSave(Math.round(rate * 100))
                  : PDP.buy.bottleDays(p.days),
                aria: `${PDP.buy.bottle(n)}, ${formatINR(packTotal(p, n))}${rate ? `, ${PDP.buy.bottleSave(Math.round(rate * 100))}` : ""}`,
              };
            })}
          />
        )}
      </div>

      <label className="c-choice cursor-pointer">
        <input
          type="radio"
          name={name}
          className="sr-only"
          checked={subscribe}
          onChange={() => setSubscribe(true)}
        />
        <span className="c-tick" aria-hidden />
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-baseline justify-between gap-x-3">
            <span className="text-[1.0625rem] font-semibold">
              {PDP.buy.monthly.title}
            </span>
            <span className="c-num">
              <strong className="font-semibold">{formatINR(monthly)}</strong>
              <span className="opacity-80"> a month</span>
            </span>
          </span>
          <span className="c-note block">
            {PDP.buy.monthly.off} (was {formatINR(mrp)}). {PDP.buy.monthly.note}
          </span>
          {subscribe && (
            <span className="c-note c-enter mt-1.5 block" aria-live="polite">
              {PDP.buy.monthly.onePack}.{" "}
              {next ? PDP.buy.monthly.next(next) : PDP.buy.monthly.nextFallback}
            </span>
          )}
        </span>
      </label>
    </fieldset>
  );
}

/** The first-order code the bag will apply for this shopper, if any (same rule the bag uses). */
function useFirstCode(line: CartLine): string | null {
  const hydrated = useHydrated();
  const first = useStore((s) => s.orders.length === 0);
  return hydrated && first ? (bestOffer([line], true)?.code ?? null) : null;
}

/** The page's live thing: the current choice written out as a printed slip. Totals come from quote(), as in the bag. */
function LiveSlip({
  p,
  option,
  subscribe,
  qty,
  price,
}: BuyState & { p: Product }) {
  const hydrated = useHydrated();
  const s = slipFor(p, { option, subscribe, qty }, price);
  const line: CartLine = { slug: p.slug, option, qty: s.bottles, subscribe };
  const code = useFirstCode(line);
  const q = quote([line], code);
  const eta = hydrated ? etaLabel() : PDP.slip.soon;
  const runsOut = hydrated ? dayLabel(s.days) : PDP.slip.thirtyDays(s.days);
  const row = (label: string, amount: number) => (
    <SlipRow
      label={label}
      value={<span className="c-num">{`- ${formatINR(amount)}`}</span>}
      emphasis="save"
    />
  );
  return (
    <div className="c-field p-3 sm:p-4">
      <Slip label={PDP.slip.head}>
        <SlipHead>{PDP.slip.head}</SlipHead>
        <SlipRow
          label={`${p.name}, ${s.bottles === 1 ? "1 bottle" : `${s.bottles} bottles`}`}
          hint={packLabel(p, option)}
          value={<span className="c-num">{formatINR(q.listTotal)}</span>}
        />
        {q.savings.monthly > 0 && row(PDP.slip.monthlySave, q.savings.monthly)}
        {q.savings.pack > 0 && row(PDP.slip.packSave, q.savings.pack)}
        {q.discount > 0 && code && row(PDP.slip.first(code), q.discount)}
        <SlipRow
          label={PDP.slip.delivery}
          hint={q.deliveryFee ? PDP.slip.deliveryHint : undefined}
          value={
            <span className="c-num">
              {q.deliveryFee ? formatINR(q.deliveryFee) : PDP.slip.deliveryFree}
            </span>
          }
          emphasis={q.deliveryFee ? undefined : "save"}
        />
        <div aria-live="polite" aria-atomic="true">
          <SlipTotal label={PDP.slip.total} value={formatINR(q.total)} />
        </div>
        <div className="mt-3">
          <SlipRow
            label={PDP.slip.perDay}
            value={
              <span data-perday>
                {perDayLabel((q.itemTotal - q.discount) / s.days)}
              </span>
            }
          />
          <SlipRow label={PDP.slip.arrives} value={eta} />
          <SlipRow
            label={subscribe ? PDP.slip.nextDelivery : PDP.slip.runsOut}
            value={runsOut}
          />
        </div>
        <p className="c-note mt-2">{PDP.slip.cod}</p>
      </Slip>
    </div>
  );
}

/** `buyRef` marks the buy buttons so the page can show the sticky bar once they scroll away. */
export function BuyBox({
  p,
  buyRef,
  ...buy
}: BuyState & { p: Product; buyRef: React.Ref<HTMLDivElement> }) {
  const live = p.status === "live";
  const hydrated = useHydrated();
  const lineQty = buy.subscribe ? 1 : buy.qty;
  const days = packDays(p, buy.option) * lineQty;
  const eta = hydrated ? etaLabel() : "";
  const claims = live ? topClaims(p) : [];
  const many = !buy.subscribe && buy.qty > 1;
  const mrp = packPrice(p, buy.option) * lineQty;
  const saves = mrp - buy.price;
  const firstCode = useFirstCode({
    slug: p.slug,
    option: buy.option,
    qty: lineQty,
    subscribe: buy.subscribe,
  });
  const firstPct = firstCode
    ? Math.round(OFFER_BY_CODE[firstCode].rate * 100)
    : 0;

  return (
    <div className="flex min-w-0 flex-col gap-5 lg:col-span-5">
      <div>
        <h1 className="c-display pdp-name" data-split>
          {p.name}
        </h1>
        <p className="c-lead mt-3">{live ? safeTagline(p) : p.format}</p>
      </div>

      {live && (
        <p className="c-num flex flex-wrap items-baseline gap-x-3 gap-y-1 text-[var(--c-ink)]">
          <span className="font-display text-[2.25rem] leading-none font-semibold tracking-tight">
            {formatINR(buy.price)}
          </span>
          {(buy.subscribe || many) && saves > 0 && (
            <span className="text-[1.0625rem] text-[var(--c-soft)] line-through">
              {formatINR(mrp)}
            </span>
          )}
          <span className="c-note w-full" data-perday>
            {perDayLabel(buy.price / days)}{" "}
            <span className="text-[var(--c-soft)]">· {PDP.buy.perPack}</span>
          </span>
        </p>
      )}

      {live && claims.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label={PDP.overview.supports}>
          {claims.map((c) => (
            <li key={c} className="c-chip pdp-claim">
              {c}
            </li>
          ))}
        </ul>
      )}

      {live && (
        <div className="flex flex-col gap-4">
          {p.trialPack && (
            <PackSizePicker
              product={p}
              option={buy.option}
              onChange={buy.setOption}
            />
          )}
          <PurchaseCards p={p} {...buy} />
          <div ref={buyRef} className="pdp-buy grid gap-2.5 sm:grid-cols-2">
            <AddToCart
              exact
              product={p}
              qty={lineQty}
              option={buy.option}
              subscribe={buy.subscribe}
              withPrice={buy.price}
              className="!min-h-14 w-full !px-3 !text-[1rem]"
            />
            <BuyNow
              exact
              product={p}
              qty={lineQty}
              option={buy.option}
              subscribe={buy.subscribe}
              className="!min-h-14 w-full !px-3 !text-[1rem]"
            />
          </div>
          <p className="c-note -mt-2 text-center">
            {PDP.buy.addNote}
            {firstPct > 0 && ` ${PDP.buy.firstNote(firstPct)}`}
          </p>
        </div>
      )}

      {live && <LiveSlip p={p} {...buy} />}

      {live && (
        <Reveal
          summary={
            <span>
              {PDP.delivery.row}
              <span className="c-note ml-2 font-normal">
                {eta ? `by ${eta}` : PDP.delivery.check}
              </span>
            </span>
          }
        >
          <PincodeCheck p={p} />
        </Reveal>
      )}

      {live && (
        <>
          <ul
            className="flex flex-wrap gap-x-5 gap-y-1.5 text-[0.9375rem] font-medium text-[var(--c-ink)]"
            aria-label={PDP.trust.join(", ")}
          >
            {PDP.trust.map((t) => (
              <li key={t} className="flex items-center gap-2">
                <span aria-hidden className="size-1.5 rounded-full bg-accent" />
                {t}
              </li>
            ))}
          </ul>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.9375rem]">
            <a
              href={whatsappLink(
                `Hi Superbeing, I have a question about ${p.name}`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="c-link inline-flex min-h-11 items-center"
            >
              {PDP.buy.whatsapp}
            </a>
            <Link
              href={`/guide?q=${encodeURIComponent(`Is ${p.name} right for me?`)}`}
              className="c-link inline-flex min-h-11 items-center"
            >
              {PDP.buy.guide}
            </Link>
            <span className="ml-auto flex items-center gap-1.5">
              <WishlistButton
                slug={p.slug}
                name={p.name}
                className="!size-11 rounded-full bg-[var(--c-field)]"
              />
              <span className="c-note">{PDP.buy.save}</span>
            </span>
          </div>
        </>
      )}

      {!live && (
        <>
          <div>
            <h2 className="c-h3">{PDP.soon.title}</h2>
            <p className="c-text mt-2 max-w-[52ch]">
              {p.availabilityNote ?? PDP.soon.text}
            </p>
          </div>
          <NotifyForm slug={p.slug} />
          <SafetyNote p={p} />
        </>
      )}
    </div>
  );
}
