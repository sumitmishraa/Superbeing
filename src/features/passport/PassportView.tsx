"use client";

/** Product Passport (Module 37): what the QR on a pack opens. Batch, dates, versions, maker, tests, authenticity. */

import Link from "next/link";
import { PRODUCTS } from "@/data/products";
import { BARCODE_FOR, batchFor, RECYCLING, STORAGE } from "@/data/truth/operations";
import { ROUTINE_META } from "@/data/truth/graph";
import { SampleBadge, Verdict } from "@/components/sb/Kit";

export function PassportView({ sku, batch }: { sku: string; batch: string }) {
  const p = PRODUCTS.find((x) => x.code.toLowerCase() === sku.toLowerCase());
  const b = batchFor(sku, batch);
  if (!p || !b)
    return (
      <div className="wrap max-w-[720px] py-16">
        <h1 className="h-display">We can&apos;t verify this code</h1>
        <p className="mt-3">The SKU or batch doesn&apos;t match any batch we&apos;ve released. If you bought this pack, please send us a photo of the label so we can check it.</p>
        <Verdict tone="stop">Not verified</Verdict>
      </div>
    );
  const expired = b.expiry < new Date().toISOString().slice(0, 10);
  return (
    <div className="wrap max-w-[860px] pt-8 pb-24 md:pt-12">
      <p className="font-display text-[0.8125rem] font-semibold tracking-[0.1em] text-accent uppercase">Product passport</p>
      <h1 className="h-display mt-1">{p.name}</h1>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Verdict tone={b.release === "released" && !expired ? "good" : "warn"}>{b.release === "released" ? (expired ? "Genuine · past expiry" : "Genuine · released batch") : "Batch in quarantine (not yet released)"}</Verdict>
        <SampleBadge />
      </div>
      <dl className="mt-8 grid gap-4 rounded-2xl bg-off p-5 text-[0.9375rem] sm:grid-cols-2">
        {[
          ["SKU", p.code],
          ["Batch", b.batch],
          ["Manufactured", b.mfgDate],
          ["Best before", b.expiry],
          ["Formula version", b.formulaVersion],
          ["Packaging version", b.packagingVersion],
          ["Manufacturer", b.manufacturer],
          ["FSSAI licence", b.fssaiLicence],
          ["Barcode", BARCODE_FOR[p.slug] ?? "—"],
          ["How to take", ROUTINE_META[p.slug]?.note ?? p.howToTake],
        ].map(([k, v]) => (
          <div key={k}>
            <dt className="label">{k}</dt>
            <dd className="tnum text-charcoal">{v}</dd>
          </div>
        ))}
      </dl>
      <h2 className="h-section mt-10">Release testing for this batch</h2>
      <ul className="mt-3 divide-y divide-line rounded-2xl border border-line">
        {b.tests.map((t) => (
          <li key={t.name} className="flex items-center justify-between p-3 text-[0.9375rem]">
            {t.name}
            <Verdict tone={t.status === "passed" ? "good" : "warn"}>{t.status === "passed" ? "Passed" : "Pending"}</Verdict>
          </li>
        ))}
      </ul>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <p><span className="label block">Storage</span>{STORAGE[p.shape]}</p>
        <p><span className="label block">Recycling</span>{RECYCLING[p.shape]}</p>
      </div>
      <div className="mt-8 flex flex-wrap gap-2">
        <Link className="btn" href={`/products/${p.slug}`}>See every dose</Link>
        <Link className="btn btn-outline" href={`/pantry`}>Add to my pantry</Link>
      </div>
    </div>
  );
}
