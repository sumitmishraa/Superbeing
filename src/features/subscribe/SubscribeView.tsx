"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { PRODUCTS, formatINR } from "@/data/products";
import { MONTHLY_OFF, perDayLabel, unitPrice } from "@/lib/pricing";
import { plinthSrc, packAlt } from "@/lib/media";
import { useStore } from "@/lib/store";
import { track } from "@/lib/analytics";
import { Icon } from "@/components/ui";

/**
 * Subscribe and save (after Decode Age's subscribe-and-save page): a builder with a running total,
 * then how the WhatsApp alerts work, then the questions people ask before committing.
 * Subscriptions are prepaid with UPI Autopay, so COD does not apply to them. Nothing is pre-selected.
 */

const OFF = Math.round(MONTHLY_OFF * 100);

const STEPS = [
  { t: "Pick your capsules", d: "Any mix of the six. Change it before any dispatch." },
  { t: `${OFF}% off, applied for you`, d: "No code. You approve UPI Autopay once in your UPI app." },
  { t: "Every 30 days, with a heads-up", d: "A WhatsApp message 3 days before each dispatch. Reply to skip or pause." },
];

const FAQ: [string, string][] = [
  ["How does payment work?", "At checkout you approve a UPI Autopay mandate once, in your own UPI app. Each month it charges only that month's order, after the WhatsApp heads-up. You can cancel the mandate from your UPI app at any time, too."],
  ["Can I skip a month or pause?", "Yes. Reply SKIP or PAUSE to the WhatsApp message, or do it from My pantry. There is no fee and no minimum number of deliveries."],
  ["Can I change what's in it?", "Yes. Add, remove or swap products, or change quantities, any time before the dispatch date."],
  ["How do I cancel?", "From My pantry, or reply STOP on WhatsApp. If you cancel before a dispatch date, that order is not charged."],
  ["What if a payment fails?", "We let you know on WhatsApp and hold the dispatch until it goes through. Nothing ships unpaid, and there is no late fee."],
  ["Is cash on delivery available?", "Not for subscriptions, because they renew by UPI Autopay. One-time orders can still be paid by cash on delivery (+₹49)."],
];

/** The WhatsApp heads-up, drawn as a chat so people know exactly what they will get. */
function ChatPreview() {
  const hair = PRODUCTS.find((p) => p.slug === "hair-root") ?? PRODUCTS[0];
  return (
    <div className="mx-auto w-full max-w-[22rem] rounded-[2rem] bg-[#0b141a] p-3 shadow-[var(--shadow-lift)]" aria-label="Example WhatsApp reminder">
      <div className="flex items-center gap-2.5 rounded-t-[1.5rem] bg-[#202c33] px-4 py-3 text-white">
        <span className="grid size-8 place-items-center rounded-full bg-white text-[0.75rem] font-bold text-[#032859]">SB</span>
        <span className="text-[0.875rem] font-semibold">Superbeing Nutrition</span>
      </div>
      <div className="space-y-2 rounded-b-[1.5rem] px-3 py-4">
        <div className="max-w-[85%] rounded-xl rounded-tl-sm bg-[#202c33] px-3 py-2 text-[0.8125rem] leading-snug text-white/90">
          Hi Priya, your {hair.name.replace("™", "")} refill ships on <strong>Friday</strong>. {formatINR(unitPrice(hair, "standard", true))} will be charged by UPI Autopay.
          <span className="mt-1 block text-right text-[0.625rem] text-white/45">9:00 am</span>
        </div>
        <div className="grid max-w-[85%] gap-1">
          {["Ship it", "Skip this month", "Pause"].map((b) => (
            <span key={b} className="rounded-lg bg-[#202c33] py-1.5 text-center text-[0.8125rem] font-medium text-[#53bdeb]">
              {b}
            </span>
          ))}
        </div>
        <div className="ml-auto max-w-[60%] rounded-xl rounded-tr-sm bg-[#005c4b] px-3 py-2 text-[0.8125rem] text-white">
          Ship it
          <span className="mt-1 block text-right text-[0.625rem] text-white/55">9:02 am ✓✓</span>
        </div>
      </div>
    </div>
  );
}

function Builder() {
  const [qty, setQty] = useState<Record<string, number>>({});
  const addToCart = useStore((s) => s.addToCart);
  const router = useRouter();
  const lines = PRODUCTS.filter((p) => (qty[p.slug] ?? 0) > 0);
  const mrp = lines.reduce((n, p) => n + p.price * qty[p.slug], 0);
  const total = lines.reduce((n, p) => n + unitPrice(p, "standard", true) * qty[p.slug], 0);
  const set = (slug: string, n: number) => setQty((q) => ({ ...q, [slug]: Math.max(0, Math.min(4, n)) }));

  const proceed = () => {
    for (const p of lines) addToCart(p.slug, { qty: qty[p.slug], option: "standard", subscribe: true, open: false });
    track("subscribe_builder", { lines: lines.length, total });
    router.push("/cart");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <ul className="grid gap-3 sm:grid-cols-2 lg:col-span-8 xl:grid-cols-3">
        {PRODUCTS.map((p) => {
          const n = qty[p.slug] ?? 0;
          const sub = unitPrice(p, "standard", true);
          return (
            <li key={p.slug} className={`flex flex-col rounded-2xl bg-surface p-3 ring-1 transition-shadow ${n ? "ring-2 ring-charcoal" : "ring-line"}`}>
              <Link href={`/products/${p.slug}`} className="relative block aspect-square overflow-hidden rounded-xl bg-off">
                <Image src={plinthSrc(p)} alt={packAlt(p)} fill sizes="(min-width:1280px) 18rem, (min-width:640px) 45vw, 90vw" className="object-cover" />
              </Link>
              <p className="mt-3 font-display text-[1rem] leading-tight font-semibold text-charcoal">{p.name}</p>
              <p className="mt-1 text-[0.8125rem] text-graphite">{p.tagline}</p>
              <div className="mt-auto flex items-end justify-between gap-2 pt-3">
                <span className="tnum leading-tight">
                  <strong className="text-charcoal">{formatINR(sub)}</strong>
                  <span className="ml-1.5 text-[0.8125rem] text-graphite line-through">{formatINR(p.price)}</span>
                  <span className="block text-[0.75rem] text-graphite">
                    {perDayLabel(sub / p.days)} · {p.packCount}
                  </span>
                </span>
                {n === 0 ? (
                  <button type="button" onClick={() => set(p.slug, 1)} className="btn btn-sm btn-dark" aria-label={`Add ${p.name} to your subscription`}>
                    Add
                  </button>
                ) : (
                  <span className="flex items-center rounded-full ring-1 ring-charcoal">
                    <button type="button" onClick={() => set(p.slug, n - 1)} className="grid size-8 place-items-center" aria-label={`One less ${p.name}`}>
                      <Icon.Minus className="size-4" />
                    </button>
                    <span className="tnum w-5 text-center text-[0.875rem] font-semibold" aria-live="polite">
                      {n}
                    </span>
                    <button type="button" onClick={() => set(p.slug, n + 1)} className="grid size-8 place-items-center" aria-label={`One more ${p.name}`}>
                      <Icon.Plus className="size-4" />
                    </button>
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <aside className="lg:col-span-4" aria-label="Your subscription">
        <div className="rounded-2xl bg-surface p-5 ring-1 ring-line lg:sticky lg:top-[calc(var(--sticky-top,var(--header-h))+1rem)]">
          <p className="font-display text-[1.25rem] font-semibold text-charcoal">Your subscription</p>
          {lines.length === 0 ? (
            <p className="mt-3 text-[0.9375rem] text-graphite">Add one or more capsules to see your monthly total.</p>
          ) : (
            <ul className="mt-3 space-y-2 border-b border-line pb-3 text-[0.875rem]">
              {lines.map((p) => (
                <li key={p.slug} className="flex justify-between gap-3">
                  <span className="text-charcoal">
                    {qty[p.slug]} × {p.name.replace("™", "")}
                  </span>
                  <span className="tnum">{formatINR(unitPrice(p, "standard", true) * qty[p.slug])}</span>
                </li>
              ))}
            </ul>
          )}
          <dl className="tnum mt-3 space-y-1.5 text-[0.875rem]">
            <div className="flex justify-between">
              <dt className="text-graphite">Subtotal at MRP</dt>
              <dd>{formatINR(mrp)}</dd>
            </div>
            <div className="flex justify-between text-save">
              <dt>Subscriber saving ({OFF}%)</dt>
              <dd>{mrp ? `−${formatINR(mrp - total)}` : formatINR(0)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-graphite">Delivery</dt>
              <dd>Free</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-2 text-[1.0625rem] font-semibold text-charcoal">
              <dt>Every 30 days</dt>
              <dd>{formatINR(total)}</dd>
            </div>
          </dl>
          <button type="button" onClick={proceed} disabled={!lines.length} className="btn mt-5 w-full">
            Continue to checkout
          </button>
          <p className="mt-3 text-[0.75rem] leading-snug text-graphite">Pays by UPI Autopay. WhatsApp heads-up 3 days before each dispatch. Skip, pause or cancel anytime.</p>
        </div>
      </aside>
    </div>
  );
}

/** Home band: subscribe-and-save and bulk orders, side by side. */
export function WaysToBuy() {
  return (
    <section className="wrap section" aria-labelledby="ways-h">
      <p className="eyebrow">Ways to buy</p>
      <h2 id="ways-h" className="h2 mt-2">
        For your routine, or for your whole team.
      </h2>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {[
          {
            href: "/subscribe",
            img: "/media/v6/subscribe.webp",
            alt: "Hands opening a plain cardboard delivery box on a sunny kitchen counter",
            kicker: `Subscribe and save ${OFF}%`,
            title: "Every 30 days, with a WhatsApp heads-up first.",
            cta: "Build your subscription",
          },
          {
            href: "/bulk",
            img: "/media/v6/bulk.webp",
            alt: "Plain white cartons stacked on an office table, a team talking in the background",
            kicker: "Bulk and business orders",
            title: "For gyms, clinics, offices and stores. GST invoice included.",
            cta: "Get a quote",
          },
        ].map((c) => (
          <Link key={c.href} href={c.href} className="group relative isolate flex min-h-[22rem] flex-col justify-end overflow-hidden rounded-[1.75rem] p-6 text-white sm:min-h-[26rem] sm:p-8">
            <Image src={c.img} alt={c.alt} fill sizes="(min-width:768px) 50vw, 100vw" className="-z-10 object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
            <span aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-[#021d42]/85 via-[#021d42]/35 to-transparent" />
            <span className="text-[0.75rem] font-semibold tracking-[0.14em] text-white/80 uppercase">{c.kicker}</span>
            <span className="mt-2 max-w-[24ch] font-display text-[clamp(1.5rem,1.1rem+1.2vw,2.125rem)] leading-[1.08] font-bold">{c.title}</span>
            <span className="mt-5 inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-3 text-[0.9375rem] font-semibold text-[#032859]">
              {c.cta} <Icon.ChevronRight className="size-4" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function SubscribeView() {
  return (
    <>
      <section className="relative isolate overflow-hidden" aria-labelledby="sub-h">
        <Image src="/media/v6/subscribe.webp" alt="" fill priority sizes="100vw" className="-z-10 object-cover object-[70%_50%]" />
        <span aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-[#021d42]/90 via-[#021d42]/60 to-transparent" />
        <div className="wrap section text-white">
          <p className="text-[0.75rem] font-semibold tracking-[0.14em] text-white/80 uppercase">Subscribe and save {OFF}%</p>
          <h1 id="sub-h" className="mt-3 max-w-[16ch] font-display text-white text-[clamp(2.25rem,1.4rem+3vw,4rem)] leading-[1.02] font-bold tracking-[-0.035em]">
            Your routine, delivered every 30 days.
          </h1>
          <p className="mt-5 max-w-[46ch] text-[1.0625rem] leading-relaxed text-white/85">
            {OFF}% off every pack, a WhatsApp heads-up before each dispatch, and nothing to remember. Skip, pause or cancel whenever you like.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#build" className="btn">
              Build your subscription
            </a>
            <a href="#alerts" className="btn btn-light">
              How the alerts work
            </a>
          </div>
        </div>
      </section>

      <section className="wrap section-tight" aria-label="How it works">
        <ol className="grid gap-4 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s.t} className="rounded-2xl bg-surface p-6 ring-1 ring-line">
              <span className="tnum font-display text-[2rem] leading-none font-bold text-accent">0{i + 1}</span>
              <h2 className="mt-4 font-display text-[1.25rem] font-semibold text-charcoal">{s.t}</h2>
              <p className="mt-2 text-body">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="build" className="wrap section-tight scroll-mt-28" aria-labelledby="build-h">
        <h2 id="build-h" className="h2">
          Build your subscription
        </h2>
        <p className="lead mt-3">Subscriber prices are shown against the MRP. Delivery is free on every subscription order.</p>
        <div className="mt-8">
          <Builder />
        </div>
      </section>

      <section id="alerts" className="scroll-mt-20 bg-night text-snow" aria-labelledby="alerts-h">
        <div className="wrap section grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="eyebrow !text-sky-2">WhatsApp alerts</p>
            <h2 id="alerts-h" className="h2 mt-3 !text-snow">
              Nothing ships <em className="font-serif font-normal text-sky-2">without a heads-up.</em>
            </h2>
            <ol className="mt-8 space-y-5">
              {[
                ["Day 0", "You order and approve UPI Autopay once."],
                ["Day 27", "WhatsApp: the date, the amount, and buttons to ship, skip or pause."],
                ["Day 30", "Charged and dispatched. The tracking link arrives on WhatsApp."],
                ["After that", "Same again every 30 days, until you change it."],
              ].map(([d, t]) => (
                <li key={d} className="grid grid-cols-[6.5rem_1fr] gap-4 border-t border-white/12 pt-4">
                  <span className="tnum font-display font-semibold text-sky-2">{d}</span>
                  <span className="text-white/85">{t}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="lg:col-span-6">
            <ChatPreview />
            <p className="mt-3 text-center text-[0.75rem] text-white/50">Example message. Alerts go only to customers who opt in.</p>
          </div>
        </div>
      </section>

      <section className="wrap-narrow section" aria-labelledby="sub-faq-h">
        <h2 id="sub-faq-h" className="h2">
          Before you subscribe
        </h2>
        <div className="mt-6 divide-y divide-line border-y border-line">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-charcoal [&::-webkit-details-marker]:hidden">
                {q}
                <Icon.Plus className="size-5 shrink-0 transition-transform group-open:rotate-45" />
              </summary>
              <p className="mt-2 text-body">{a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
