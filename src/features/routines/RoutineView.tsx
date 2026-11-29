"use client";

// A client component on purpose: the global [data-split]/[data-stagger] entrances (Providers) must not
// run while part of this tree is hydrated and part is still waiting for a client chunk.
import Image from "next/image";
import Link from "next/link";
import { FREE_SHIPPING_AT, formatINR } from "@/data/products";
import { ROUTINE_BY_ID, ROUTINE_OFF, routinePrice, routineProducts } from "@/data/routines";
import { packAlt, plinthSrc } from "@/lib/media";
import { MONTHLY_OFF } from "@/lib/pricing";
import { Icon } from "@/components/ui";
import { CapsuleOrFormula } from "./CapsuleOrFormula";
import { RoutineAddButton } from "./RoutineAddButton";
import { sharedActives } from "./overlap";

/**
 * One routine: two capsules that belong together, 10% off when both are bought one-time.
 * Hero with both bottles and the real saving, what each product does (its own claims only), how the
 * two fit into a day, what is inside each capsule, any actives on both labels, and the questions
 * people ask before buying a pair.
 */
export function RoutineView({ id }: { id: string }) {
  const r = ROUTINE_BY_ID[id];
  const [a, b] = routineProducts(r);
  const { mrp, price, saves } = routinePrice(r);
  const shared = sharedActives(a, b);
  const shipsFree = price >= FREE_SHIPPING_AT;
  const off = Math.round(ROUTINE_OFF * 100);
  const monthlyOff = Math.round(MONTHLY_OFF * 100);
  const short = (n: string) => n.replace("™", "");
  const warnings = [...new Set([...a.safety, ...b.safety])];

  const faq: [string, string][] = [
    [
      "Does the routine saving stack with monthly delivery?",
      `No. Monthly lines already save ${monthlyOff}% each, so a monthly pair is not counted as a routine. The ${off}% routine saving applies when both are one-time purchases.`,
    ],
    ["Can I buy just one?", `Yes. ${short(a.name)} and ${short(b.name)} are each sold on their own at MRP. The ${off}% applies only when both are in your cart as one-time purchases.`],
    ["Do I need a code?", "No. The saving is applied in the cart as soon as both are there. Codes do not add on top: the cart keeps whichever saves you more."],
    [
      "Is delivery free?",
      shipsFree
        ? `Yes. The routine comes to ${formatINR(price)}, above the ${formatINR(FREE_SHIPPING_AT)} free-delivery line.`
        : `Delivery is free on orders of ${formatINR(FREE_SHIPPING_AT)} or more.`,
    ],
  ];

  return (
    <>
      <section className="wrap section-tight" aria-labelledby="routine-h">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-6" data-stagger>
            {[a, b].map((p) => (
              <Link key={p.slug} href={`/products/${p.slug}`} className="group block">
                <span className="relative block aspect-square overflow-hidden rounded-[1.5rem] ring-1 ring-line">
                  <Image src={plinthSrc(p)} alt={packAlt(p)} fill priority sizes="(min-width:1024px) 22rem, 45vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                </span>
                <span className="mt-2 block text-[0.875rem] font-medium text-charcoal">{p.name}</span>
                <span className="tnum block text-[0.8125rem] text-graphite">{formatINR(p.price)}</span>
              </Link>
            ))}
          </div>
          <div className="lg:col-span-6">
            <h1 id="routine-h" className="page-title text-balance" data-split>
              {r.name}
            </h1>
            <p className="lead mt-4">{r.tagline}</p>
            <p className="tnum mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-charcoal">
              <strong className="text-[2rem] leading-none">{formatINR(price)}</strong>
              <span className="text-[1rem] text-graphite">
                MRP <span className="line-through">{formatINR(mrp)}</span>
              </span>
              <span className="rounded-full bg-save-soft px-2.5 py-0.5 text-[0.8125rem] font-semibold text-save">Save {formatINR(saves)}</span>
            </p>
            <p className="mt-2 text-[0.875rem] text-graphite">
              Both bottles, 30 days each. {off}% off the pair, applied in the cart.{shipsFree ? " Ships free." : ""}
            </p>
            <RoutineAddButton routine={r} source="routine-page" withPrice className="mt-6 w-full !min-h-14 sm:w-auto sm:min-w-[18rem]" />
            <p className="mt-3 text-[0.8125rem] text-graphite">
              Prefer monthly?{" "}
              <Link href="/subscribe" className="link-u">
                Subscribe and save {monthlyOff}% on each
              </Link>
              , with a WhatsApp heads-up before every dispatch.
            </p>
          </div>
        </div>
      </section>

      <section className="bg-off" aria-labelledby="routine-what-h">
        <div className="wrap section-tight">
          <h2 id="routine-what-h" className="h2">
            What each one does
          </h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2" data-stagger>
            {[a, b].map((p) => (
              <div key={p.slug} className="rounded-2xl bg-surface p-5 ring-1 ring-line sm:p-6">
                <p className="font-display text-[1.25rem] font-semibold text-charcoal">{p.name}</p>
                <p className="mt-1 text-[0.9375rem] text-body">{p.tagline}</p>
                <ul className="mt-4 space-y-2 border-t border-line pt-4">
                  {p.claims.map((c) => (
                    <li key={c} className="flex gap-2 text-[0.9375rem] text-charcoal">
                      <Icon.Check className="mt-0.5 size-4 shrink-0 text-veg" />
                      {c}
                    </li>
                  ))}
                </ul>
                <Link href={`/products/${p.slug}`} className="link-u mt-4 inline-block text-[0.875rem]">
                  Full label and details
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap section-tight" aria-labelledby="routine-day-h">
        <h2 id="routine-day-h" className="h2">
          Both, in one day
        </h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-2">
          {[a, b].map((p, i) => (
            <li key={p.slug} className="grid grid-cols-[2.5rem_1fr] gap-4 border-t border-line pt-4">
              <span className="tnum font-display text-[1.75rem] leading-none font-bold text-accent">{i + 1}</span>
              <span>
                <span className="block font-semibold text-charcoal">{p.name}</span>
                <span className="mt-1 block text-body">{p.howToTake}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-off" aria-labelledby="routine-inside-h">
        <div className="wrap section-tight">
          <h2 id="routine-inside-h" className="h2">
            Inside each capsule
          </h2>
          <p className="lead mt-3">Every active, with the dose printed on its label.</p>
          <div className="mt-8 grid gap-8 lg:grid-cols-2">
            {[a, b].map((p) => (
              <div key={p.slug}>
                <p className="mb-3 font-display text-[1.125rem] font-semibold text-charcoal">{p.name}</p>
                <CapsuleOrFormula p={p} compact />
              </div>
            ))}
          </div>
        </div>
      </section>

      {shared.length > 0 && (
        <section className="wrap section-tight" aria-labelledby="routine-shared-h">
          <h2 id="routine-shared-h" className="h-section">
            On both labels
          </h2>
          <p className="mt-2 max-w-[60ch] text-[0.9375rem] text-body">
            These actives are in both products. Taken together, your daily amount is the sum. If you already take another supplement with any of them, check the
            totals with your doctor.
          </p>
          <div className="mt-4 max-w-2xl overflow-x-auto">
          <table className="tnum w-full min-w-[22rem] text-left text-[0.8125rem] sm:text-[0.875rem]">
            <thead className="text-graphite">
              <tr className="border-b border-line">
                <th className="py-2 pr-3 font-medium">Active</th>
                <th className="py-2 pr-3 font-medium">{short(a.name)}</th>
                <th className="py-2 pr-3 font-medium">{short(b.name)}</th>
                <th className="py-2 font-medium">Together</th>
              </tr>
            </thead>
            <tbody>
              {shared.map((s) => (
                <tr key={s.name} className="border-b border-line text-charcoal">
                  <td className="py-2 pr-3">{s.name}</td>
                  <td className="py-2 pr-3">{s.doses[0]}</td>
                  <td className="py-2 pr-3">{s.doses[1]}</td>
                  <td className="py-2 font-semibold">{s.total ?? "See labels"}</td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </section>
      )}

      <section className="wrap-narrow section" aria-labelledby="routine-faq-h">
        <h2 id="routine-faq-h" className="h2">
          Before you add both
        </h2>
        <div className="mt-6 divide-y divide-line border-y border-line">
          {faq.map(([q, ans]) => (
            <details key={q} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-charcoal [&::-webkit-details-marker]:hidden">
                {q}
                <Icon.Plus className="size-5 shrink-0 transition-transform group-open:rotate-45" />
              </summary>
              <p className="mt-2 text-body">{ans}</p>
            </details>
          ))}
          <details className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-charcoal [&::-webkit-details-marker]:hidden">
              Label warnings for both
              <Icon.Plus className="size-5 shrink-0 transition-transform group-open:rotate-45" />
            </summary>
            <ul className="mt-2 space-y-1.5 text-[0.875rem] text-body">
              {warnings.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          </details>
        </div>
        <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
          <RoutineAddButton routine={r} source="routine-page-end" withPrice />
          <span className="text-[0.875rem] text-graphite">
            Or buy one:{" "}
            <Link href={`/products/${a.slug}`} className="link-u">
              {short(a.name)}
            </Link>{" "}
            ·{" "}
            <Link href={`/products/${b.slug}`} className="link-u">
              {short(b.name)}
            </Link>
          </span>
        </div>
      </section>
    </>
  );
}
