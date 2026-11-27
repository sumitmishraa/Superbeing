"use client";

/**
 * Predictive cart (Module 35): before checkout, compares the cart with the pantry and recent orders
 * and suggests Remove / Downsize / Delay / Consolidate / Continue, plus overlap and "add this now to
 * save a delivery". Advice only: nothing changes unless the shopper taps it.
 */

import { useEffect, useState } from "react";
import { PRODUCT_BY_SLUG } from "@/data/products";
import { predictiveCart, type PantryLike } from "@/engines/advisor";
import { api } from "@/lib/api";
import { track } from "@/lib/analytics";
import { useStore, type CartLine } from "@/lib/store";
import { Verdict } from "@/components/sb/Kit";

type Result = ReturnType<typeof predictiveCart>;

export function PredictiveCart({ lines }: { lines: CartLine[] }) {
  const [res, setRes] = useState<Result | null>(null);
  const remove = useStore((s) => s.removeLine);
  const add = useStore((s) => s.addToCart);
  const key = lines.map((l) => l.slug + l.option).join();

  useEffect(() => {
    let live = true;
    Promise.all([
      api<{ items: { slug: string | null; status: string; refill: { remaining: number } }[] }>("/api/pantry").catch(() => ({ items: [] })),
      api<{ orders: { placedAt: string; lines: { slug: string }[] }[] }>("/api/orders").catch(() => ({ orders: [] })),
    ]).then(([p, o]) => {
      if (!live) return;
      const pantry: PantryLike[] = p.items.filter((i) => i.status === "active" && i.slug).map((i) => ({ slug: i.slug!, remainingServings: i.refill.remaining }));
      const recent = o.orders.flatMap((x) => x.lines.map((l) => ({ slug: l.slug, at: x.placedAt })));
      setRes(predictiveCart(lines, pantry, recent));
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  if (!res) return null;
  const advice = res.lines.filter((l) => l.advice !== "continue");
  if (!advice.length && !res.overlaps.length && !res.addToSaveShipment.length) return null;
  return (
    <section className="rounded-2xl border border-line p-4" aria-labelledby="pc-h">
      <h2 id="pc-h" className="font-display text-[1.125rem] font-semibold text-charcoal">Before you check out</h2>
      <ul className="mt-3 space-y-3">
        {advice.map((a) => {
          const line = lines.find((l) => l.slug === a.slug);
          return (
            <li key={a.slug} className="flex flex-wrap items-start justify-between gap-2 text-[0.9375rem]">
              <span>
                <Verdict tone={a.advice === "remove" ? "warn" : "neutral"}>{a.advice[0].toUpperCase() + a.advice.slice(1)}</Verdict>
                <span className="ml-2 font-medium text-charcoal">{PRODUCT_BY_SLUG[a.slug]?.name}</span>
                <span className="block text-[0.8125rem] text-graphite">{a.reason}</span>
              </span>
              {line && (a.advice === "remove" || a.advice === "consolidate" || a.advice === "delay") && (
                <button type="button" className="btn btn-sm btn-outline" onClick={() => (remove(line.slug, line.option), track("predictive_cart", { advice: a.advice, slug: a.slug }))}>
                  {a.advice === "delay" ? "Remove for now" : "Remove"}
                </button>
              )}
              {line && a.advice === "downsize" && (
                <button type="button" className="btn btn-sm btn-outline" onClick={() => (remove(line.slug, line.option), add(line.slug, { option: "trial", open: false }), track("predictive_cart", { advice: "downsize", slug: a.slug }))}>
                  Switch to trial
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {res.overlaps.length > 0 && (
        <p className="mt-3 text-[0.875rem]">
          Shared across your cart: {res.overlaps.map((o) => `${o.label}${o.total ? ` (${o.total}/day)` : ""}`).join(", ")}.{res.review.needed ? " Worth checking with a professional." : ""}
        </p>
      )}
      {res.addToSaveShipment.length > 0 && (
        <div className="mt-3 rounded-xl bg-save-soft p-3 text-[0.875rem] text-save">
          {res.addToSaveShipment.map((s) => PRODUCT_BY_SLUG[s]?.name).join(", ")} runs out within ten days. Add it now to save a separate delivery.
          <button type="button" className="ml-2 underline" onClick={() => res.addToSaveShipment.forEach((s) => add(s, { open: false }))}>
            Add
          </button>
        </div>
      )}
    </section>
  );
}
