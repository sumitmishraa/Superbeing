"use client";

import { useState } from "react";
import { formatINR } from "@/data/products";
import type { Quote } from "@/lib/pricing";
import type { CartLine } from "@/lib/store";
import { Icon } from "@/components/ui";
import { LineItem } from "@/features/cart/LineItem";
import { OffersSheet } from "@/features/cart/OffersSheet";

/**
 * Checkout's order column (v8): the order, folded to one line on phones and open on desktop, and the
 * offers box. Upsells and progress bars stay in the cart, so nothing here pulls attention from paying.
 */
export function OrderSummary({ lines, bill }: { lines: CartLine[]; bill: Quote }) {
  const [open, setOpen] = useState(false);
  return (
    <aside className="min-w-0 space-y-4 lg:col-span-5 lg:col-start-8 lg:row-start-1" aria-label="Your order">
      <div className="rounded-xl border border-line">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="co-lines"
          className="flex min-h-14 w-full items-center justify-between gap-3 px-3.5 text-left"
        >
          <span className="text-[0.9375rem] font-medium text-charcoal">
            Your order · <span className="tnum">{bill.count}</span> {bill.count === 1 ? "bottle" : "bottles"}
            {bill.savings.total > 0 && <span className="ml-2 text-[0.8125rem] font-semibold text-save">You save {formatINR(bill.savings.total)}</span>}
          </span>
          <span className="flex items-center gap-2">
            <span className="tnum text-[0.9375rem] font-semibold text-charcoal" title="Total to pay, including delivery and any fees">
              {formatINR(bill.total)}
            </span>
            <Icon.Chevron className={`size-4 transition-transform lg:hidden ${open ? "rotate-180" : ""}`} />
          </span>
        </button>
        <ul id="co-lines" className={`border-t border-line px-3.5 ${open ? "block" : "hidden lg:block"}`}>
          {lines.map((l) => (
            <LineItem key={l.slug + l.option} line={l} compact />
          ))}
        </ul>
      </div>
      <OffersSheet bill={bill} />
    </aside>
  );
}
