"use client";

/**
 * One line of a prepared plan: the pack photo, the product, one reason, the per-day cost, a quantity
 * stepper and a remove action. Used by Get me sorted and by SuperGuide's prepared card. Pass no
 * `onQty` / `onRemove` to show the line read-only. Styles live in src/app/care/sorted.css.
 */

import Image from "next/image";
import type { Product } from "@/data/products";
import { VegMark } from "@/components/ui";
import { packAlt, plinthSrc } from "@/lib/media";
import { SORTED_CARD as T } from "@/data/copy/sorted";

export function PlanCard({
  product,
  reason,
  qty,
  onQty,
  onRemove,
  subscribe = false,
  perDay,
  tone = "field",
  showMode = true,
  children,
}: {
  product: Product;
  reason?: string;
  qty: number;
  onQty?: (qty: number) => void;
  onRemove?: () => void;
  subscribe?: boolean;
  /** Per-day label such as "₹50/day". */
  perDay?: string;
  /** Surface step: `field` on a raised surface, `raised` on a field. */
  tone?: "field" | "raised";
  /** Show "One time" / "Monthly" next to the per-day figure. */
  showMode?: boolean;
  /** Extra actions under the line (for example an Add button). */
  children?: React.ReactNode;
}) {
  return (
    <article className={`s-plan ${tone === "raised" ? "c-raised" : "c-field"}`} aria-label={product.name}>
      <div className="s-plan-pic c-media" data-parallax>
        <Image src={plinthSrc(product)} alt={packAlt(product)} fill sizes="96px" className="object-cover" />
      </div>
      <div className="s-plan-body">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <h3 className="c-h3 s-plan-name">{product.name}</h3>
          <VegMark diet={product.diet} withText={false} />
        </div>
        {reason && <p className="c-text s-plan-reason">{reason}</p>}
        <p className="c-note mt-1 flex flex-wrap gap-x-3">
          {perDay && (
            <span className="c-num font-medium text-charcoal" data-perday>
              {perDay}
            </span>
          )}
          {showMode && <span>{subscribe ? T.monthly : T.once}</span>}
        </p>
        {(onQty || onRemove) && (
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
            {onQty ? (
              <div role="group" aria-label={T.quantity(product.name)} className="s-step">
                <button type="button" aria-label={T.fewer} disabled={qty <= 1} onClick={() => onQty(qty - 1)}>
                  <span aria-hidden>&minus;</span>
                </button>
                <output aria-live="polite" className="c-num">
                  {qty}
                </output>
                <button type="button" aria-label={T.more} disabled={qty >= 9} onClick={() => onQty(qty + 1)}>
                  <span aria-hidden>+</span>
                </button>
              </div>
            ) : (
              <span className="c-note c-num">{T.qty(qty)}</span>
            )}
            {onRemove && (
              <button type="button" className="c-link s-remove" onClick={onRemove} aria-label={T.remove(product.name)}>
                {T.removeLabel}
              </button>
            )}
          </div>
        )}
        {children && <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">{children}</div>}
      </div>
    </article>
  );
}
