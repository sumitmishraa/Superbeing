"use client";

/** Referral (Module 44): "Give 15, Get 15", rewarded only after the friend's first order is delivered. */

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect } from "react";
import { captureAttribution, useApi } from "@/lib/api";
import { track } from "@/lib/analytics";
import { SectionHead, ShareRow } from "@/components/sb/Kit";

export function ReferView() {
  const { data } = useApi<{ code: string; stats: { ordered: number; rewarded: number; total: number }; rules: string[] }>("/api/referral");
  const url = data ? `/r/${data.code}` : "";
  return (
    <div className="wrap max-w-[860px] pt-8 pb-24 md:pt-12">
      <SectionHead as="h1" kicker="Refer a friend" title="Give 15%, get 15%" sub="Share your link. When your friend's first order is delivered, you both save." />
      {data && (
        <>
          <div className="mt-8 rounded-2xl bg-accent p-6 text-snow">
            <p className="text-[0.875rem] opacity-80">Your code</p>
            <p className="tnum font-display text-[2.5rem] font-bold tracking-wider">{data.code}</p>
            <div className="mt-4 [&_.btn-outline]:border-snow [&_.btn-outline]:text-snow">
              <ShareRow text={`I use Superbeing: every dose is on the label. 15% off your first order with my link:`} url={url} story={{ title: "Every dose on the label", lines: [`15% off your first order`, `Code ${data.code}`] }} />
            </div>
          </div>
          <dl className="mt-6 grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-off p-4"><dt className="text-[0.75rem] text-graphite">Friends joined</dt><dd className="tnum font-display text-[1.75rem] font-semibold">{data.stats.total}</dd></div>
            <div className="rounded-xl bg-off p-4"><dt className="text-[0.75rem] text-graphite">Ordered</dt><dd className="tnum font-display text-[1.75rem] font-semibold">{data.stats.ordered}</dd></div>
            <div className="rounded-xl bg-off p-4"><dt className="text-[0.75rem] text-graphite">Rewards earned</dt><dd className="tnum font-display text-[1.75rem] font-semibold">{data.stats.rewarded}</dd></div>
          </dl>
          <ul className="mt-6 list-disc space-y-1 pl-5 text-[0.9375rem]">
            {data.rules.map((r) => <li key={r}>{r}</li>)}
          </ul>
        </>
      )}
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
    <div className="wrap max-w-[720px] py-16 text-center">
      <p className="font-display text-[0.8125rem] font-semibold tracking-[0.1em] text-accent uppercase">A friend sent you</p>
      <h1 className="h-display mt-2">15% off your first order</h1>
      <p className="mx-auto mt-3 max-w-[48ch] text-[1.0625rem]">Superbeing makes formulas for one specific need, with every dose printed on the label. Your discount is saved for checkout.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-2">
        <Link className="btn" href="/find">Find my fit</Link>
        <Link className="btn btn-outline" href="/shop">Shop all</Link>
      </div>
    </div>
  );
}
