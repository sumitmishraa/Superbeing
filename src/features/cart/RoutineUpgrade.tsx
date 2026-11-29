"use client";

import Image from "next/image";
import { useState } from "react";
import { FREE_SHIPPING_AT, formatINR } from "@/data/products";
import { ROUTINES, routinePrice, routineProducts } from "@/data/routines";
import { plinthSrc } from "@/lib/media";
import { quote } from "@/lib/pricing";
import { useStore, type CartLine } from "@/lib/store";
import { track } from "@/lib/analytics";

/**
 * The one-tap cart upgrade from the CRO brief: when the cart holds one half of a routine (one-time),
 * offer the other half at the routine price. Shows the extra cost, the saving, and whether it unlocks
 * free delivery. Real numbers only: the price after upgrading is what quote() will charge.
 */
export function RoutineUpgrade({ lines }: { lines: CartLine[] }) {
  const addToCart = useStore((s) => s.addToCart);
  const coupon = useStore((s) => s.coupon);
  const [busy, setBusy] = useState(false);

  const oneTime = lines.filter((l) => !l.subscribe && l.option === "standard");
  const has = (slug: string) => oneTime.some((l) => l.slug === slug);
  const routine = ROUTINES.find((r) => has(r.slugs[0]) !== has(r.slugs[1]));
  if (!routine) return null;

  const missing = routineProducts(routine).find((p) => !has(p.slug))!;
  const { saves } = routinePrice(routine);
  const now = quote(lines, coupon);
  const after = quote([...lines, { slug: missing.slug, option: "standard", qty: 1, subscribe: false }], coupon);
  const extra = after.total - now.total;
  const unlocksDelivery = now.deliveryFee > 0 && after.deliveryFee === 0;

  const upgrade = () => {
    if (busy) return;
    setBusy(true);
    addToCart(missing.slug, { qty: 1, option: "standard", subscribe: false, open: false });
    track("bundle_upgrade", { routine: routine.id, value: extra });
    window.setTimeout(() => setBusy(false), 600);
  };

  return (
    <section className="overflow-hidden rounded-2xl bg-off ring-1 ring-line" aria-label={`Upgrade to ${routine.name}`}>
      <div className="flex gap-3 p-3.5">
        <span className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-surface">
          <Image src={plinthSrc(missing)} alt="" fill sizes="80px" className="object-cover" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-[1rem] leading-tight font-semibold text-charcoal">Make it the {routine.name}</p>
          <p className="mt-1 text-[0.8125rem] leading-snug text-body">
            Add {missing.name.replace("™", "")} and save {formatINR(saves)} on the pair.
            {unlocksDelivery ? " Delivery becomes free too." : ""}
          </p>
          <p className="tnum mt-1.5 text-[0.8125rem] text-graphite">
            +{formatINR(extra)} to your order{unlocksDelivery ? ` (free delivery from ${formatINR(FREE_SHIPPING_AT)})` : ""}
          </p>
        </div>
      </div>
      <button type="button" onClick={upgrade} disabled={busy} aria-busy={busy} className="btn w-full !rounded-none">
        {busy ? "Adding…" : `Upgrade for ${formatINR(extra)}`}
      </button>
    </section>
  );
}
