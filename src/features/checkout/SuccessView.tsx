"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { PRODUCT_BY_SLUG, formatINR } from "@/data/products";
import { partnerOf, ROUTINE_OFF, routineFor } from "@/data/routines";
import { packAlt, packSrc, plinthSrc } from "@/lib/media";
import { api } from "@/lib/api";
import { track } from "@/lib/analytics";
import { useHydrated, useStore } from "@/lib/store";

interface ServerOrder {
  id: string;
  status: string;
  payment: string;
  paymentStatus: string;
  prepaidAmount: number;
  total: number;
  lines: { slug: string; option: string; qty: number; subscribe: boolean; unitPrice: number }[];
}

const PAY_COPY: Record<string, string> = {
  paid: "Paid in full.",
  pending: "Payment is being confirmed.",
  "cod-due": "You pay when it arrives.",
  "partially-paid": "Part paid now, the rest when it arrives.",
};

/**
 * /checkout/success?order=: thanks, how it was paid (from the server order, not a guess), the packs,
 * and one post-purchase offer: the routine partner at 10% off, added to this same order in one tap
 * while it is still being packed (CRO brief). The purchase is recorded once for revenue per visitor.
 */
export function SuccessView() {
  const sp = useSearchParams();
  const orders = useStore((s) => s.orders);
  const hydrated = useHydrated();
  const local = hydrated ? (orders.find((o) => o.id === sp.get("order")) ?? orders[0]) : undefined;
  const [server, setServer] = useState<ServerOrder | null>(null);
  const [addon, setAddon] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [addonMsg, setAddonMsg] = useState("");
  const localId = local?.id;
  const localTotal = local?.total ?? 0;
  const localItems = local ? local.lines.reduce((n, l) => n + l.qty, 0) : 0;

  useEffect(() => {
    if (!localId) return;
    api<{ order: ServerOrder }>(`/api/orders/${localId}`)
      .then((r) => setServer(r.order))
      .catch(() => setServer(null));
    try {
      const key = `sb-purchase-${localId}`;
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, "1");
        track("purchase", { order: localId, value: localTotal, items: localItems });
      }
    } catch {
      /* ignore */
    }
  }, [localId, localTotal, localItems]);

  const lines = server?.lines ?? local?.lines ?? [];
  const total = server?.total ?? local?.total ?? 0;
  const partner = lines
    .filter((l) => !l.subscribe && l.option === "standard")
    .map((l) => partnerOf(l.slug))
    .find((p) => p && !lines.some((x) => x.slug === p.slug));
  const offerPrice = partner ? Math.round(partner.price * (1 - ROUTINE_OFF)) : 0;
  const routine = partner ? routineFor(partner.slug) : undefined;
  const canAdd = !!partner && server?.status === "placed" && addon !== "done";

  const accept = async () => {
    if (!server || !partner || addon === "busy") return;
    setAddon("busy");
    try {
      const r = await api<{ order: ServerOrder }>(`/api/orders/${server.id}`, { body: { action: "addon", slug: partner.slug } });
      setServer(r.order);
      setAddon("done");
      setAddonMsg(`${partner.name.replace("™", "")} is in your order. ${r.order.paymentStatus === "partially-paid" ? `Pay ${formatINR(offerPrice)} when it arrives.` : "It ships in the same box."}`);
      track("upsell_accept", { order: server.id, slug: partner.slug, value: offerPrice });
    } catch (e) {
      setAddon("error");
      setAddonMsg(e instanceof Error ? e.message : "Couldn't add it. Your order is unchanged.");
    }
  };

  const payLine = server ? (PAY_COPY[server.paymentStatus] ?? "") : "";

  return (
    <div className="wrap grid gap-10 pt-10 pb-24 md:grid-cols-12 md:gap-8 md:pt-16">
      <div className="md:col-span-6">
        <h1 className="page-title">Order placed</h1>
        <p className="mt-6 max-w-[46ch] text-[1.0625rem] leading-snug">
          {local ? (
            <>
              Thank you, {local.address.name.split(" ")[0]}. Order <span className="tnum">{local.id}</span> for <span className="tnum">{formatINR(total)}</span> is confirmed.{" "}
              {payLine} We will send delivery updates to {local.address.phone}.
            </>
          ) : (
            "Thank you. Your order is confirmed."
          )}
        </p>
        {local?.giftNote && (
          <p className="mt-4 max-w-[44ch] rounded-lg bg-off px-4 py-3 text-[0.9375rem]">
            <span className="label block">Gift note</span>
            {local.giftNote}
          </p>
        )}

        {partner && (canAdd || addon === "done" || addon === "error") && (
          <section className="mt-8 overflow-hidden rounded-2xl bg-off ring-1 ring-line" aria-label="Add to this order">
            <div className="flex gap-4 p-4">
              <span className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-surface">
                <Image src={plinthSrc(partner)} alt="" fill sizes="96px" className="object-cover" />
              </span>
              <div className="min-w-0">
                <p className="font-display text-[1.125rem] leading-tight font-semibold text-charcoal">
                  {addon === "done" ? "Added to your order" : `Complete the ${routine?.name ?? "routine"}`}
                </p>
                <p className="mt-1 text-[0.875rem] leading-snug text-body">
                  {addon === "idle" || addon === "busy"
                    ? `Add ${partner.name.replace("™", "")} to this same box for ${formatINR(offerPrice)} (10% off ${formatINR(partner.price)}). One tap, no new checkout.`
                    : addonMsg}
                </p>
              </div>
            </div>
            {canAdd && (
              <button type="button" onClick={accept} disabled={addon === "busy"} aria-busy={addon === "busy"} className="btn w-full !rounded-none">
                {addon === "busy" ? "Adding…" : `Add it for ${formatINR(offerPrice)}`}
              </button>
            )}
          </section>
        )}

        <div className="mt-8 flex flex-wrap gap-2">
          {local && (
            <Link href={"/track/" + local.id} className="btn">
              Track this order
            </Link>
          )}
          <Link href="/pantry" className="btn btn-outline">
            See it in my pantry
          </Link>
          <Link href="/shop" className="btn btn-off">
            Keep shopping
          </Link>
        </div>
      </div>
      {lines.length > 0 && (
        <ul className="md:col-span-5 md:col-start-8">
          {lines.map((l) => {
            const p = PRODUCT_BY_SLUG[l.slug];
            if (!p) return null;
            return (
              <li key={l.slug + l.option} className="flex items-center gap-4 py-2">
                <span className="relative block h-[96px] w-[78px] shrink-0 bg-off">
                  <Image src={packSrc(p)} alt={packAlt(p)} fill sizes="78px" className="object-contain p-2" />
                </span>
                <span className="flex-1 text-[1rem]">
                  {p.name}
                  <span className="block text-[0.8125rem] text-graphite">
                    Quantity {l.qty}
                    {l.subscribe ? " · Monthly" : ""}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
