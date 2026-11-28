"use client";

/**
 * Admin: Superhero stories (approve issues the store-credit code and WhatsApps it) and bulk
 * enquiries. Lint flags are shown so the moderator can reject weight-loss or medical claims.
 */

import { useState } from "react";
import { api, useApi } from "@/lib/api";
import { PRODUCT_BY_SLUG, formatINR } from "@/data/products";

interface StoryRow {
  id: string;
  name: string;
  city: string | null;
  product: string;
  weeks: number;
  story: string;
  phone: string;
  photos: { label: string }[];
  flags: string[];
  status: string;
  rewardCode: string | null;
  createdAt: string;
}
interface Enquiry {
  id: string;
  business: string;
  contact: string;
  phone: string;
  email: string;
  buyerType: string;
  gstin: string | null;
  city: string;
  state: string;
  pin: string;
  lines: { slug: string; qty: number }[];
  neededBy: string | null;
  notes: string | null;
  createdAt: string;
}

const day = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

export function CommunityAdmin() {
  const stories = useApi<{ reward: number; stories: StoryRow[] }>("/api/superhero/moderate");
  const bulk = useApi<{ enquiries: Enquiry[] }>("/api/bulk");
  const [busy, setBusy] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const act = async (id: string, action: "approve" | "reject") => {
    setBusy(id);
    try {
      const r = await api<{ code?: string; whatsapp?: { dryRun: boolean } }>("/api/superhero/moderate", { body: { id, action } });
      setNote(action === "approve" ? `Approved. Credit code ${r.code}${r.whatsapp?.dryRun ? " (WhatsApp not configured: logged only)" : " sent on WhatsApp"}.` : "Rejected.");
      await stories.reload();
    } catch (e) {
      setNote(e instanceof Error ? e.message : "Could not update.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="grid gap-6 xl:grid-cols-2">
      <section className="rounded-2xl border border-line p-4">
        <h3 className="font-display text-[1.125rem] font-semibold text-charcoal">Superhero stories {stories.data && <span className="text-graphite">· ₹{stories.data.reward} credit each</span>}</h3>
        {note && <p className="mt-2 rounded-lg bg-off p-2 text-[0.8125rem]">{note}</p>}
        <ul className="mt-3 space-y-3 text-[0.8125rem]">
          {stories.data?.stories.length ? (
            stories.data.stories.map((s) => (
              <li key={s.id} className="rounded-xl bg-off p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-semibold text-charcoal">
                    {s.name}
                    {s.city ? `, ${s.city}` : ""} · {s.product.replace("™", "")} · {s.weeks} wk
                  </span>
                  <span className="text-graphite">
                    {day(s.createdAt)} · {s.status}
                    {s.rewardCode ? ` · ${s.rewardCode}` : ""}
                  </span>
                </div>
                <p className="mt-1.5 text-body">{s.story}</p>
                {s.photos.length > 0 && (
                  <div className="mt-2 flex gap-2">
                    {s.photos.map((p, n) => (
                      // eslint-disable-next-line @next/next/no-img-element -- admin-only preview streamed from our API
                      <img key={n} src={`/api/superhero/photo?id=${s.id}&n=${n}`} alt={`${s.name} ${p.label}`} className="size-24 rounded-lg object-cover" />
                    ))}
                  </div>
                )}
                {s.flags.length > 0 && <p className="mt-2 font-medium text-[#b3261e]">Check wording: {s.flags.join(", ")}</p>}
                <p className="mt-1 text-graphite">WhatsApp {s.phone}</p>
                {s.status === "pending" && (
                  <div className="mt-2 flex gap-2">
                    <button type="button" className="btn btn-sm" disabled={busy === s.id} onClick={() => act(s.id, "approve")}>
                      Approve and send credit
                    </button>
                    <button type="button" className="btn btn-sm btn-outline" disabled={busy === s.id} onClick={() => act(s.id, "reject")}>
                      Reject
                    </button>
                  </div>
                )}
              </li>
            ))
          ) : (
            <li className="text-graphite">{stories.data ? "No stories yet." : "Loading…"}</li>
          )}
        </ul>
      </section>

      <section className="rounded-2xl border border-line p-4">
        <h3 className="font-display text-[1.125rem] font-semibold text-charcoal">Bulk enquiries</h3>
        <ul className="mt-3 space-y-3 text-[0.8125rem]">
          {bulk.data?.enquiries.length ? (
            bulk.data.enquiries.map((e) => {
              const value = e.lines.reduce((n, l) => n + (PRODUCT_BY_SLUG[l.slug]?.price ?? 0) * l.qty, 0);
              return (
                <li key={e.id} className="rounded-xl bg-off p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-charcoal">
                      {e.business} · {e.buyerType}
                    </span>
                    <span className="text-graphite">
                      {day(e.createdAt)} · MRP value {formatINR(value)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-body">{e.lines.map((l) => `${l.qty} × ${PRODUCT_BY_SLUG[l.slug]?.name.replace("™", "") ?? l.slug}`).join(", ")}</p>
                  <p className="mt-1 text-graphite">
                    {e.contact} · {e.phone} · {e.email} · {e.city}, {e.state} {e.pin}
                    {e.gstin ? ` · GSTIN ${e.gstin}` : ""}
                    {e.neededBy ? ` · needed by ${e.neededBy}` : ""}
                  </p>
                  {e.notes && <p className="mt-1 text-graphite italic">{e.notes}</p>}
                </li>
              );
            })
          ) : (
            <li className="text-graphite">{bulk.data ? "No enquiries yet." : "Loading…"}</li>
          )}
        </ul>
      </section>
    </div>
  );
}
