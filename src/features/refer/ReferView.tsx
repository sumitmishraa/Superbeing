"use client";

/** Referral (Module 44): "Give 15, Get 15", rewarded only after the friend's first order is delivered. */

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import { captureAttribution, useApi } from "@/lib/api";
import { track } from "@/lib/analytics";
import { ShareRow } from "@/components/sb/Kit";
import { PageHeader, RailAsk, RailProducts, WithRail } from "@/components/sb/PageHeader";

export function ReferView() {
  const { data } = useApi<{ code: string; stats: { ordered: number; rewarded: number; total: number }; rules: string[] }>("/api/referral");
  const url = data ? `/r/${data.code}` : "";
  return (
    <div className="pb-24">
      <PageHeader crumbs={[{ href: "/", label: "Home" }, { label: "Refer a friend" }]} title="Give 15%, get 15%" lead="Share your link. When your friend's first order is delivered, you both save." />
      <WithRail
        className="mt-10 md:mt-14"
        rail={
          <>
            <RailProducts title="What your friend can try" />
            <RailAsk topic="referrals" />
          </>
        }
      >
        {data ? (
          <>
            <div className="relative isolate overflow-hidden rounded-[1.75rem] bg-night p-6 text-snow md:p-10">
              <span aria-hidden className="mega-crop absolute -right-4 -bottom-10 -z-10 text-snow/[0.06]">
                15%
              </span>
              <p className="text-[0.9375rem] text-snow/70">Your code</p>
              <p className="tnum mt-1 font-display text-[clamp(2.5rem,1.5rem+3vw,4.5rem)] leading-none font-bold tracking-wider">{data.code}</p>
              <div className="mt-6 [&_.btn-outline]:text-snow [&_.btn-outline]:[box-shadow:inset_0_0_0_1.5px_rgb(255_255_255/.5)]">
                <ShareRow text={`I use Superbeing: every dose is on the label. 15% off your first order with my link:`} url={url} story={{ title: "Every dose on the label", lines: [`15% off your first order`, `Code ${data.code}`] }} />
              </div>
            </div>
            <dl className="mt-8 grid grid-cols-3 border-y border-line">
              {(
                [
                  ["Friends joined", data.stats.total],
                  ["Ordered", data.stats.ordered],
                  ["Rewards earned", data.stats.rewarded],
                ] as const
              ).map(([k, v], i) => (
                <div key={k} className={`py-6 ${i ? "border-l border-line pl-4 sm:pl-8" : ""}`}>
                  <dt className="text-[0.8125rem] text-graphite">{k}</dt>
                  <dd className="tnum mt-1 font-display text-[clamp(2rem,1.4rem+2vw,3.25rem)] leading-none font-bold text-charcoal">{v}</dd>
                </div>
              ))}
            </dl>
            <h2 className="h2 mt-14">How it works</h2>
            <ol className="mt-6 border-t border-line">
              {data.rules.map((r, i) => (
                <li key={r} className="flex gap-5 border-b border-line py-4 text-[0.9375rem] text-body">
                  <span className="tnum font-display font-semibold text-accent">{String(i + 1).padStart(2, "0")}</span>
                  {r}
                </li>
              ))}
            </ol>
          </>
        ) : (
          <div className="h-72 animate-pulse rounded-[1.75rem] bg-off" aria-busy="true" aria-label="Loading your referral code" />
        )}
      </WithRail>
    </div>
  );
}

/** /r/[code]: the friend's landing page. Stores the referral for checkout and explains the offer. */
export function RefLanding() {
  const { code } = useParams<{ code: string }>();
  useEffect(() => {
    captureAttribution(`?ref=${encodeURIComponent(code)}`);
    track("referral_click", {});
  }, [code]);
  return (
    <div className="wrap-narrow py-16 text-center">
      <p className="font-display text-[1rem] font-semibold text-accent">A friend sent you</p>
      <h1 className="page-title mt-3" data-split>15% off your first order</h1>
      <p className="mx-auto mt-3 max-w-[48ch] text-[1.0625rem]">Superbeing makes formulas for one specific need, with every dose printed on the label. Your discount is saved for checkout.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-2">
        <Link className="btn" href="/find">Find my fit</Link>
        <Link className="btn btn-outline" href="/shop">Shop all</Link>
      </div>
    </div>
  );
}
