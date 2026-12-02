"use client";

import { useState } from "react";
import { PRODUCTS, formatINR } from "@/data/products";
import { STATES, placeForPin } from "@/features/checkout/address";
import { whatsappLink } from "@/lib/api";
import { track } from "@/lib/analytics";
import { Icon } from "@/components/ui";
import { PageHeader } from "@/components/sb/PageHeader";

/**
 * Bulk and business orders (after Deconstruct's bulk-order enquiry, made more useful):
 * who it is for, how it works, then one form that also takes the products and quantities, so the
 * team can quote straight away. Volume prices are quoted per order; no tiers are promised here.
 */

const MIN = 10;

const BUYERS: { id: string; t: string; d: string }[] = [
  { id: "corporate", t: "Corporate wellness", d: "Monthly packs for your team, billed to the company with GST." },
  { id: "gym", t: "Gyms and trainers", d: "Stock MassBuild and StressCalm for members, with every dose on the label." },
  { id: "clinic", t: "Clinics and dietitians", d: "Formulas you can recommend, with full labels and safety notes to hand." },
  { id: "retail", t: "Stores and pharmacies", d: "Resell the range. Fresh batches, expiry printed on every bottle." },
  { id: "gifting", t: "Gifting", d: "Festive or onboarding gifts, shipped to one address or many." },
];

const HOW = [
  ["Tell us what you need", "Products, quantities and where it goes. Two minutes."],
  ["Get a quote", "On WhatsApp or email, usually within one working day."],
  ["GST invoice", "Raised in your company's name, with your GSTIN."],
  ["Dispatched with tracking", "To one address or several. COD is not available for bulk orders."],
];

type Line = { slug: string; qty: number };

function BulkForm() {
  const [lines, setLines] = useState<Line[]>([{ slug: PRODUCTS[0].slug, qty: MIN }]);
  const [buyer, setBuyer] = useState("");
  const [pin, setPin] = useState("");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<{ id: string; whatsapp: string } | null>(null);

  const mrp = lines.reduce((n, l) => n + (PRODUCTS.find((p) => p.slug === l.slug)?.price ?? 0) * (l.qty || 0), 0);
  const packs = lines.reduce((n, l) => n + (l.qty || 0), 0);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const body = { ...Object.fromEntries(f.entries()), buyerType: buyer, state, city, pin, lines };
    setBusy(true);
    setError(null);
    try {
      const r = await fetch("/api/bulk", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const d = (await r.json()) as { ok?: boolean; id?: string; whatsapp?: string; error?: string };
      if (!r.ok || !d.ok) throw new Error(d.error ?? "Something went wrong. Please try again.");
      setDone({ id: d.id!, whatsapp: d.whatsapp! });
      track("bulk_enquiry", { packs, buyer });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  if (done)
    return (
      <div className="rounded-[1.75rem] bg-off p-8 ring-1 ring-line" role="status">
        <Icon.Check className="size-10 text-veg" />
        <h3 className="mt-3 font-display text-[1.5rem] font-bold text-charcoal">Enquiry received.</h3>
        <p className="mt-2 max-w-[48ch] text-body">
          Reference <strong className="tnum text-charcoal">{done.id}</strong>. We will send your quote on WhatsApp or email, usually within one working day. Want to talk now?
        </p>
        <a href={done.whatsapp} target="_blank" rel="noopener noreferrer" className="btn mt-6">
          <Icon.Chat className="size-5" /> Continue on WhatsApp
        </a>
      </div>
    );

  return (
    <form onSubmit={submit} className="grid gap-7 rounded-[1.75rem] bg-off p-5 ring-1 ring-line sm:p-8" noValidate>
      <a
        href={whatsappLink("Hi Superbeing, I'd like a bulk quote.")}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-between gap-3 rounded-2xl bg-surface p-4 ring-1 ring-line transition-transform hover:ring-charcoal active:scale-[0.99]"
      >
        <span>
          <span className="block font-semibold text-charcoal">Prefer to talk?</span>
          <span className="text-[0.875rem] text-graphite">Send us a WhatsApp and we will quote there.</span>
        </span>
        <Icon.Chat className="size-6 shrink-0 text-accent" />
      </a>
      <fieldset>
        <legend className="font-semibold text-charcoal">What kind of buyer are you?</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {[...BUYERS, { id: "other", t: "Something else", d: "" }].map((b) => (
            <label
              key={b.id}
              className={`cursor-pointer rounded-full px-4 py-2 text-[0.875rem] font-medium ring-1 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent ${buyer === b.id ? "bg-charcoal text-snow ring-charcoal" : "bg-surface text-charcoal ring-line hover:ring-charcoal"}`}
            >
              <input type="radio" name="buyerTypeRadio" value={b.id} className="sr-only" checked={buyer === b.id} onChange={() => setBuyer(b.id)} />
              {b.t}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="font-semibold text-charcoal">Products and quantities</legend>
        <p className="mt-1 text-[0.875rem] text-graphite">From {MIN} bottles per product. Mix as many as you like.</p>
        <ul className="mt-3 grid gap-2">
          {lines.map((l, i) => (
            <li key={i} className="grid grid-cols-[1fr_6.5rem_auto] items-center gap-2">
              <label className="field !min-h-[50px]">
                <span className="sr-only">Product {i + 1}</span>
                <select value={l.slug} onChange={(e) => setLines((ls) => ls.map((x, j) => (j === i ? { ...x, slug: e.target.value } : x)))}>
                  {PRODUCTS.map((p) => (
                    <option key={p.slug} value={p.slug}>
                      {p.name.replace("™", "")} · {formatINR(p.price)} MRP
                    </option>
                  ))}
                </select>
              </label>
              <label className="field !min-h-[50px]">
                <span className="sr-only">Quantity for product {i + 1}</span>
                <input type="number" inputMode="numeric" min={MIN} step={1} value={l.qty || ""} onChange={(e) => setLines((ls) => ls.map((x, j) => (j === i ? { ...x, qty: Number(e.target.value) } : x)))} />
              </label>
              <button
                type="button"
                onClick={() => setLines((ls) => (ls.length > 1 ? ls.filter((_, j) => j !== i) : ls))}
                disabled={lines.length === 1}
                className="icon-btn disabled:opacity-30"
                aria-label={`Remove product ${i + 1}`}
              >
                <Icon.Close className="size-5" />
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setLines((ls) => [...ls, { slug: PRODUCTS.find((p) => !ls.some((l) => l.slug === p.slug))?.slug ?? PRODUCTS[0].slug, qty: MIN }])}
            className="btn btn-sm btn-outline"
            disabled={lines.length >= PRODUCTS.length}
          >
            <Icon.Plus className="size-4" /> Add a product
          </button>
          <p className="tnum text-[0.875rem] text-graphite">
            {packs} bottles · MRP value <strong className="text-charcoal">{formatINR(mrp)}</strong>
          </p>
        </div>
      </fieldset>

      <div className="grid gap-3 sm:grid-cols-2">
        <label className="field">
          <span>Business or organisation</span>
          <input name="business" required autoComplete="organization" maxLength={120} />
        </label>
        <label className="field">
          <span>Your name</span>
          <input name="contact" required autoComplete="name" maxLength={80} />
        </label>
        <label className="field">
          <span>Mobile (WhatsApp)</span>
          <input name="phone" type="tel" inputMode="tel" required autoComplete="tel-national" placeholder="98765 43210" />
        </label>
        <label className="field">
          <span>Work email</span>
          <input name="email" type="email" required autoComplete="email" />
        </label>
        <label className="field">
          <span>Delivery PIN code</span>
          <input
            inputMode="numeric"
            maxLength={6}
            required
            value={pin}
            onChange={(e) => {
              const v = e.target.value.replace(/\D/g, "").slice(0, 6);
              setPin(v);
              if (v.length === 6) {
                const place = placeForPin(v);
                if (place.state) setState(place.state);
                if (place.city) setCity(place.city);
              }
            }}
          />
        </label>
        <label className="field">
          <span>City</span>
          <input required value={city} onChange={(e) => setCity(e.target.value)} autoComplete="address-level2" maxLength={60} />
        </label>
        <label className="field">
          <span>State</span>
          <select required value={state} onChange={(e) => setState(e.target.value)}>
            <option value="" disabled>
              Choose a state
            </option>
            {STATES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      </div>
      {/* v8: the optional fields fold away, so the form reads as nine short answers. */}
      <details className="group rounded-2xl bg-surface p-4 ring-1 ring-line">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between font-medium text-charcoal">
          More details (optional): GST invoice, date needed, notes
          <Icon.Chevron className="size-4 transition-transform group-open:rotate-180" />
        </summary>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="field">
            <span>GSTIN (for a GST invoice)</span>
            <input name="gstin" maxLength={15} className="uppercase" placeholder="29ABCDE1234F1Z5" />
          </label>
          <label className="field">
            <span>PAN</span>
            <input name="pan" maxLength={10} className="uppercase" placeholder="ABCDE1234F" />
          </label>
          <label className="field">
            <span>Needed by</span>
            <input name="neededBy" type="date" />
          </label>
          <label className="field sm:col-span-2">
            <span>Anything else</span>
            <textarea name="notes" rows={3} maxLength={800} placeholder="Several delivery addresses, gift notes, a recurring monthly order…" />
          </label>
        </div>
      </details>

      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" className="btn" disabled={busy} aria-busy={busy}>
          {busy ? "Sending…" : "Get my quote"}
        </button>
        <p className="text-[0.8125rem] text-graphite">We only use these details to quote and fulfil this order.</p>
      </div>
    </form>
  );
}

export function BulkView() {
  return (
    <>
      <PageHeader
        id="bulk-h"
        crumbs={[{ href: "/", label: "Home" }, { label: "Bulk orders" }]}
        title="Superbeing for teams, gyms, clinics and stores."
        lead={`Volume pricing from ${MIN} bottles per product, a GST invoice in your company's name, and one person on WhatsApp who looks after your order.`}
        image={{ src: "/media/v6/bulk.webp", alt: "Plain white cartons stacked on an office table, a team talking in the background", position: "65% 50%" }}
      >
        <div className="flex flex-wrap gap-3">
          <a href="#quote" className="btn" data-magnetic>
            Get a quote
          </a>
          <a href={whatsappLink("Hi, I'd like a quote for a bulk order of Superbeing capsules.")} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
            <Icon.Chat className="size-5" /> WhatsApp the team
          </a>
        </div>
      </PageHeader>

      <section className="wrap section" aria-labelledby="who-h">
        <div className="grid gap-10 lg:grid-cols-12">
          <h2 id="who-h" className="h2 lg:col-span-4" data-split>
            Who orders in bulk
          </h2>
          <ul className="border-t border-line lg:col-span-8" data-batch>
            {BUYERS.map((b) => (
              <li key={b.id} className="grid gap-2 border-b border-line py-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] sm:gap-10">
                <p className="font-display text-[clamp(1.375rem,1rem+1vw,2rem)] leading-tight font-bold tracking-[-0.03em] text-charcoal">{b.t}</p>
                <p className="self-center text-[0.9375rem] text-body">{b.d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bleed bg-off" aria-labelledby="how-bulk-h">
        <div className="wrap section-tight">
          <h2 id="how-bulk-h" className="h2" data-split>
            How it works
          </h2>
          <ol className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4" data-stagger>
            {HOW.map(([t, d], i) => (
              <li key={t} className="border-t-2 border-charcoal pt-5">
                <span className="tnum font-display text-[2.75rem] leading-none font-extrabold tracking-[-0.05em] text-accent">0{i + 1}</span>
                <p className="mt-3 font-display text-[1.25rem] font-semibold text-charcoal">{t}</p>
                <p className="mt-1.5 text-[0.9375rem] text-body">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="quote" className="wrap section grid scroll-mt-28 gap-10 lg:grid-cols-12" aria-labelledby="quote-h">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
            <h2 id="quote-h" className="h2" data-split>
              Get a quote
            </h2>
            <p className="lead mt-3">Tell us what you need. We reply with prices, timelines and a proforma invoice.</p>
            <ul className="mt-6 space-y-3 text-[0.9375rem] text-body">
              <li className="flex gap-3">
                <Icon.Check className="mt-0.5 size-5 shrink-0 text-veg" /> Every bottle carries its full label and batch number.
              </li>
              <li className="flex gap-3">
                <Icon.Check className="mt-0.5 size-5 shrink-0 text-veg" /> Mix products in one order.
              </li>
              <li className="flex gap-3">
                <Icon.Check className="mt-0.5 size-5 shrink-0 text-veg" /> Prepaid by bank transfer or UPI.
              </li>
            </ul>
          </div>
        </div>
        <div className="lg:col-span-8">
          <BulkForm />
        </div>
      </section>
    </>
  );
}
