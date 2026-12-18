"use client";

/** Product Passport (Module 37): what the QR on a pack opens. Batch, dates, versions, maker, tests, authenticity. */

import Link from "next/link";
import { PRODUCTS } from "@/data/products";
import { BARCODE_FOR, batchFor, RECYCLING, STORAGE } from "@/data/truth/operations";
import { ROUTINE_META } from "@/data/truth/graph";
import { SampleBadge, Verdict } from "@/components/sb/Kit";
import { PageHeader, RailAsk, RailProducts, WithRail } from "@/components/sb/PageHeader";

export function PassportView({ sku, batch }: { sku: string; batch: string }) {
  const p = PRODUCTS.find((x) => x.code.toLowerCase() === sku.toLowerCase());
  const b = batchFor(sku, batch);
  if (!p || !b)
    return (
      <div className="pb-24">
        <PageHeader
          crumbs={[{ href: "/", label: "Home" }, { label: "Product passport" }]}
          title="We can't verify this code"
          lead="The SKU or batch doesn't match any batch we've released. If you bought this pack, please send us a photo of the label so we can check it."
        >
          <Verdict tone="stop">Not verified</Verdict>
        </PageHeader>
        <WithRail className="mt-10" rail={<RailAsk title="Send us a photo of the label" topic={`checking a pack, code ${sku} ${batch}`} />}>
          <p className="wrap-text text-body">The code is printed beside the batch number on the bottom of the bottle. Check each character, then scan the QR again, or message us and we will check it by hand.</p>
        </WithRail>
      </div>
    );
  const expired = b.expiry < new Date().toISOString().slice(0, 10);
  const facts: [string, string][] = [
    ["SKU", p.code],
    ["Batch", b.batch],
    ["Manufactured", b.mfgDate],
    ["Best before", b.expiry],
    ["Formula version", b.formulaVersion],
    ["Packaging version", b.packagingVersion],
    ["Manufacturer", b.manufacturer],
    ["FSSAI licence", b.fssaiLicence],
    ["Barcode", BARCODE_FOR[p.slug] ?? "Pending"],
    ["How to take", ROUTINE_META[p.slug]?.note ?? p.howToTake],
  ];
  return (
    <div className="pb-24">
      <PageHeader crumbs={[{ href: "/", label: "Home" }, { label: "Product passport" }]} title={p.name}>
        <div className="flex flex-wrap items-center gap-2">
          {/* v9 honesty fix: an example record never shows a "Genuine" verdict or "Passed" tests. */}
          {b.demo ? (
            <Verdict tone="warn">Example record, not a real batch</Verdict>
          ) : (
            <Verdict tone={b.release === "released" && !expired ? "good" : "warn"}>{b.release === "released" ? (expired ? "Genuine · past expiry" : "Genuine · released batch") : "Batch in quarantine (not yet released)"}</Verdict>
          )}
          <SampleBadge />
        </div>
        {b.demo && (
          <p className="mt-4 max-w-[60ch] text-[0.9375rem] text-body">
            This page shows how a pack&apos;s passport will look. The dates, licence and test results below are examples. Real batch records replace them before the first pack ships.
          </p>
        )}
      </PageHeader>
      <WithRail
        className="mt-10 md:mt-14"
        rail={
          <>
            <RailProducts slugs={[p.slug]} title="This formula" />
            <div className="flex flex-wrap gap-2">
              <Link className="btn" href={`/products/${p.slug}`}>
                See every dose
              </Link>
              <Link className="btn btn-outline" href={`/pantry`}>
                Add to my pantry
              </Link>
            </div>
            <RailAsk topic={`batch ${b.batch} of ${p.name}`} />
          </>
        }
      >
        <dl className="grid border-t border-line text-[0.9375rem] sm:grid-cols-2" data-stagger>
          {facts.map(([k, v]) => (
            <div key={k} className="border-b border-line py-4 sm:odd:pr-8">
              <dt className="text-[0.8125rem] font-medium text-accent">{k}</dt>
              <dd className="tnum mt-0.5 text-charcoal">{v}</dd>
            </div>
          ))}
        </dl>
        <h2 className="h2 mt-14">Release testing for this batch</h2>
        <ul className="mt-6 divide-y divide-line border-y border-line">
          {b.tests.map((t) => (
            <li key={t.name} className="flex items-center justify-between py-4 text-[0.9375rem]">
              {t.name}
              <Verdict tone={b.demo ? "warn" : t.status === "passed" ? "good" : "warn"}>{b.demo ? "Example" : t.status === "passed" ? "Passed" : "Pending"}</Verdict>
            </li>
          ))}
        </ul>
        <div className="mt-10 grid gap-8 sm:grid-cols-2">
          <p className="text-body">
            <span className="block font-display text-[1.125rem] font-semibold text-charcoal">Storage</span>
            {STORAGE[p.shape]}
          </p>
          <p className="text-body">
            <span className="block font-display text-[1.125rem] font-semibold text-charcoal">Recycling</span>
            {RECYCLING[p.shape]}
          </p>
        </div>
      </WithRail>
    </div>
  );
}
