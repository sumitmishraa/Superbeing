"use client";

/** Interactive compare (P0 "compare"): pick up to three, see format, timing, every active, overlap and price per day. */

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { LIVE_PRODUCTS, PRODUCT_BY_SLUG, formatINR } from "@/data/products";
import { ROUTINE_META, TRUTH_BY_SLUG } from "@/data/truth/graph";
import { NUTRIENTS, formatAmount, type NutrientKey } from "@/data/truth/nutrients";
import { analyzeStack, itemFromSlug, type StackItem } from "@/engines/overlap";
import { recommendableSlug } from "@/lib/compliance";
import { perDayLabel, perServe } from "@/lib/pricing";
import { ClaimList, ShareRow } from "@/components/sb/Kit";
import { useEffect } from "react";
import { track } from "@/lib/analytics";

export function CompareView() {
  const sp = useSearchParams();
  const router = useRouter();
  const slugs = (sp.get("skus") ?? "").split(",").filter(recommendableSlug).slice(0, 3);
  const products = slugs.map((s) => PRODUCT_BY_SLUG[s]);
  const set = (next: string[]) => router.replace(`/compare?skus=${next.join(",")}`, { scroll: false });
  useEffect(() => {
    if (slugs.length > 1) track("compare_use", { slugs });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slugs.join()]);

  const keys = [...new Set(slugs.flatMap((s) => Object.keys(TRUTH_BY_SLUG[s].perDay) as NutrientKey[]))].filter((k) => !["premix", "piperine", "other"].includes(k));
  const analysis = slugs.length > 1 ? analyzeStack(slugs.map((s) => itemFromSlug(s)).filter((x): x is StackItem => !!x)) : null;
  const shared = new Set(analysis?.overlaps.map((o) => o.key));

  return (
    <div className="wrap pt-8 pb-24 md:pt-12">
      <h1 className="h-display">Compare</h1>
      <p className="mt-2 max-w-[60ch]">Up to three products. Same rows for each, every dose as labelled, and what they share.</p>
      <div className="mt-6 flex flex-wrap gap-2">
        {LIVE_PRODUCTS.map((p) => {
          const on = slugs.includes(p.slug);
          return (
            <button key={p.slug} type="button" aria-pressed={on} disabled={!on && slugs.length >= 3} onClick={() => set(on ? slugs.filter((s) => s !== p.slug) : [...slugs, p.slug])} className={`pill-option disabled:opacity-40 ${on ? "!bg-charcoal !text-snow" : ""}`}>
              {p.name}
            </button>
          );
        })}
      </div>

      {products.length === 0 ? (
        <p className="mt-10 text-graphite">Choose products above to compare them.</p>
      ) : (
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[640px] border-separate border-spacing-0 text-left text-[0.9375rem]">
            <thead>
              <tr>
                <th className="sticky left-0 w-40 bg-snow p-3" />
                {products.map((p) => (
                  <th key={p.slug} className="p-3 align-bottom">
                    <Link href={`/products/${p.slug}`} className="font-display text-[1.125rem] font-semibold text-charcoal hover:text-accent">{p.name}</Link>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ["Claims (as approved)", (s: string) => <ClaimList product={PRODUCT_BY_SLUG[s]} />],
                ["Format", (s: string) => PRODUCT_BY_SLUG[s].format],
                ["When", (s: string) => ROUTINE_META[s]?.note ?? PRODUCT_BY_SLUG[s].howToTake],
                ["Moments a day", (s: string) => String(ROUTINE_META[s]?.actions ?? 1)],
                ["Pack", (s: string) => `${PRODUCT_BY_SLUG[s].packCount} · ${formatINR(PRODUCT_BY_SLUG[s].price)}`],
                ["Price per day", (s: string) => <span className="tnum font-semibold">{perDayLabel(perServe(PRODUCT_BY_SLUG[s], "standard"))}</span>],
                ["Trial pack", (s: string) => (PRODUCT_BY_SLUG[s].trialPack ? `${PRODUCT_BY_SLUG[s].trialPack!.packCount} · ${formatINR(PRODUCT_BY_SLUG[s].trialPack!.price)}` : "—")],
                ["Diet", (s: string) => PRODUCT_BY_SLUG[s].diet],
                ["Warnings", (s: string) => <span className="text-[0.8125rem]">{PRODUCT_BY_SLUG[s].safety.join(" ") || "—"}</span>],
              ].map(([label, cell]) => (
                <tr key={label as string}>
                  <th scope="row" className="sticky left-0 border-t border-line bg-snow p-3 align-top text-[0.8125rem] font-medium text-graphite">{label as string}</th>
                  {slugs.map((s) => (
                    <td key={s} className="border-t border-line p-3 align-top">{(cell as (s: string) => React.ReactNode)(s)}</td>
                  ))}
                </tr>
              ))}
              <tr>
                <th colSpan={products.length + 1} className="border-t border-line bg-off p-3 text-left font-display font-semibold text-charcoal">Actives per day</th>
              </tr>
              {keys.map((k) => (
                <tr key={k}>
                  <th scope="row" className="sticky left-0 border-t border-line bg-snow p-3 text-[0.8125rem] font-medium text-charcoal">
                    {NUTRIENTS[k].label}
                    {shared.has(k) && <span className="ml-1 rounded bg-accent-soft px-1 text-[0.6875rem] text-accent">shared</span>}
                  </th>
                  {slugs.map((s) => {
                    const v = TRUTH_BY_SLUG[s].perDay[k];
                    return <td key={s} className="tnum border-t border-line p-3">{v ? formatAmount(v.amount, v.unit) : <span className="text-line">—</span>}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {products.length > 1 && (
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link className="btn" href={`/together?skus=${slugs.join(",")}`}>Can I take these together?</Link>
          <ShareRow text="Comparing these on Superbeing:" url={`/compare?skus=${slugs.join(",")}`} />
        </div>
      )}
    </div>
  );
}
