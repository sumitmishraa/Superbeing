"use client";

import Image from "next/image";
import Link from "next/link";
import { formatINR } from "@/data/products";
import { ROUTINE_OFF, routinePrice, routineProducts, type Routine } from "@/data/routines";
import { packAlt, plinthSrc } from "@/lib/media";
import { MONTHLY_OFF } from "@/lib/pricing";
import { RoutineAddButton } from "./RoutineAddButton";

/**
 * Compact routine offer for product pages and the cart: both bottles, MRP against the routine price,
 * the saving, and "Add the routine" (adds only what is missing from the cart).
 * `highlight` is the product the shopper is looking at; the other one is marked as its partner.
 */
export function RoutineCard({ routine, highlight, source = "routine-card", className = "" }: { routine: Routine; highlight?: string; source?: string; className?: string }) {
  const products = routineProducts(routine);
  const { mrp, price, saves } = routinePrice(routine);
  return (
    <article className={`rounded-2xl bg-surface p-4 ring-1 ring-line sm:p-5 ${className}`} aria-labelledby={`rc-${routine.id}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 id={`rc-${routine.id}`} className="font-display text-[1.125rem] leading-tight font-semibold text-charcoal">
          <Link href={`/routines/${routine.id}`} className="hover:text-accent">
            {routine.name}
          </Link>
        </h3>
        <span className="rounded-full bg-save-soft px-2 py-0.5 text-[0.75rem] font-semibold text-save">
          {Math.round(ROUTINE_OFF * 100)}% off the pair
        </span>
      </div>
      <p className="mt-1 text-[0.8125rem] leading-snug text-graphite">{routine.tagline}</p>

      <ul className="mt-3 grid grid-cols-2 gap-2.5">
        {products.map((p) => {
          const on = highlight === p.slug;
          return (
            <li key={p.slug} className="min-w-0">
              <Link href={`/products/${p.slug}`} className={`relative block aspect-square overflow-hidden rounded-xl ring-1 ${on ? "ring-2 ring-charcoal" : "ring-line"}`}>
                <Image src={plinthSrc(p)} alt={packAlt(p)} fill sizes="(min-width:1024px) 10rem, 40vw" className="object-cover" />
                {highlight && (
                  <span className="absolute top-2 left-2 rounded-full bg-surface/90 px-2 py-0.5 text-[0.6875rem] font-semibold text-charcoal">{on ? "This one" : "Pairs with"}</span>
                )}
              </Link>
              <p className="mt-1.5 truncate text-[0.8125rem] font-medium text-charcoal">{p.name}</p>
              <p className="tnum text-[0.75rem] text-graphite">{formatINR(p.price)}</p>
            </li>
          );
        })}
      </ul>

      <p className="tnum mt-3 flex flex-wrap items-baseline gap-x-2 text-charcoal">
        <strong className="text-[1.25rem]">{formatINR(price)}</strong>
        <span className="text-[0.875rem] text-graphite line-through">{formatINR(mrp)}</span>
        <span className="text-[0.8125rem] font-semibold text-save">Save {formatINR(saves)}</span>
      </p>
      <RoutineAddButton routine={routine} source={source} className="mt-3 w-full" />
      <p className="mt-2 text-[0.75rem] leading-snug text-graphite">Applied in the cart when both are one-time purchases. Monthly lines save {Math.round(MONTHLY_OFF * 100)}% instead.</p>
    </article>
  );
}
