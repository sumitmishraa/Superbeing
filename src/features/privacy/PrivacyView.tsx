"use client";

/** Privacy centre (Module 59): consent, what we store, why you see things, personalisation off, clear history. */

import Link from "next/link";
import { api, useMe, type Me } from "@/lib/api";
import { setTier, useTier } from "@/lib/quality";
import { PageHeader, RailAsk, RailContents, WithRail } from "@/components/sb/PageHeader";
import { useState } from "react";

const CONTENTS = [
  { id: "choices", label: "Your choices" },
  { id: "why", label: "Why am I seeing this?" },
  { id: "device", label: "Clear your data" },
  { id: "accessibility", label: "Accessibility" },
  { id: "rights", label: "A human review" },
];

export function PrivacyView() {
  const { data, setData } = useMe();
  const tier = useTier();
  const [note, setNote] = useState<string | null>(null);
  const patch = async (body: Record<string, unknown>, msg: string) => {
    setData(await api<Me>("/api/me", { method: "PATCH", body }));
    setNote(msg);
  };
  const c = data?.consent;
  return (
    <div className="pb-24">
      <PageHeader
        crumbs={[{ href: "/", label: "Home" }, { label: "Privacy centre" }]}
        title="You decide what we remember"
        lead="Recommendations work without any of this. Turning personalisation on only saves the preferences you choose, and turning it off deletes them."
      />
      <WithRail className="mt-12 md:mt-16" contents={<RailContents items={CONTENTS} />} rail={<RailAsk title="Questions about your data?" topic="my data and privacy" />}>
        <section id="choices" className="scroll-mt-28">
          <h2 className="h2">Your choices</h2>
          {c ? (
            <div className="mt-6 divide-y divide-line border-y border-line">
              {(
                [
                  ["personalisation", "Personalise my recommendations", "Remember goals, preferred format, budget and products you said no to, so Give Me One and Today fit you."],
                  ["analytics", "Help improve the site", "Anonymous usage events (which tools are used, where people get stuck). First-party only, never sold."],
                  ["whatsapp", "Refill reminders on WhatsApp", "Only when something is about to run out. Never promotions unless you also tick the next box."],
                  ["marketing", "Offers and launches", "Occasional emails or WhatsApp messages about new products and offers."],
                ] as const
              ).map(([k, title, body]) => (
                <label key={k} className="flex cursor-pointer items-start gap-4 py-5">
                  <input type="checkbox" className="mt-1 size-5 accent-[var(--accent)]" checked={c[k]} onChange={(e) => patch({ consent: { [k]: e.target.checked } }, "Saved.")} />
                  <span>
                    <span className="font-display text-[1.125rem] font-semibold text-charcoal">{title}</span>
                    <span className="mt-0.5 block max-w-[60ch] text-[0.9375rem] text-graphite">{body}</span>
                  </span>
                </label>
              ))}
            </div>
          ) : (
            <div className="mt-6 h-64 animate-pulse rounded-2xl bg-off" aria-busy="true" aria-label="Loading your choices" />
          )}
          {note && (
            <p className="mt-3 text-[0.875rem] text-save" role="status">
              {note}
            </p>
          )}
        </section>

        <section id="why" className="mt-14 scroll-mt-28">
          <h2 className="h2">Why am I seeing this?</h2>
          <p className="wrap-text mt-4 text-[1rem] leading-relaxed text-body">
            Product suggestions come only from what you tell us in that moment (a goal, a format, a body area or a question) plus, if you turned personalisation on, your saved preferences and pantry. We don&apos;t use
            location tracking, contacts, or data bought from others, and we never infer health conditions.
          </p>
          {data?.profile && (
            <p className="wrap-text mt-4 rounded-2xl bg-off p-4 text-[0.875rem]">
              Saved now: goals {data.profile.goals.join(", ") || "none"} · format {data.profile.format ?? "any"} · budget {data.profile.budgetPerDay ? `₹${data.profile.budgetPerDay}/day` : "not set"} · said no to {data.profile.rejected.length}{" "}
              product(s).
            </p>
          )}
        </section>

        <section id="device" className="mt-14 scroll-mt-28">
          <h2 className="h2">Clear your data</h2>
          <p className="wrap-text mt-4 text-body">Remove what we learned from your recommendations, or wipe the chat, stack and routine drafts kept in this browser.</p>
          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" className="btn btn-sm btn-outline" onClick={() => patch({ action: "clear-history" }, "Recommendation history cleared.")}>
              Clear recommendation history
            </button>
            <button
              type="button"
              className="btn btn-sm btn-outline"
              onClick={() => (localStorage.removeItem("sb-guide"), localStorage.removeItem("sb-stack"), localStorage.removeItem("sb-flow"), setNote("Chat, stack and routine drafts removed from this device."))}
            >
              Clear what&apos;s on this device
            </button>
          </div>
        </section>

        <section id="accessibility" className="mt-14 scroll-mt-28">
          <h2 className="h2">Accessibility</h2>
          <p className="mt-4 text-[0.9375rem] text-body">
            3D, motion and data use. Current: <strong className="text-charcoal">{tier === "full" ? "full 3D" : tier === "lite" ? "light 3D" : tier === "motion" ? "animation only" : "2D, no motion"}</strong>.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {(
              [
                ["full", "Full 3D"],
                ["lite", "Light 3D"],
                ["motion", "Low-data"],
                ["static", "2D, reduced motion"],
              ] as const
            ).map(([t, label]) => (
              <button key={t} type="button" className={`pill-option ${tier === t ? "!bg-charcoal !text-snow" : ""}`} aria-pressed={tier === t} onClick={() => setTier(t)}>
                {label}
              </button>
            ))}
            <button type="button" className="pill-option" onClick={() => setTier(null)}>
              Automatic
            </button>
          </div>
        </section>

        <section id="rights" className="mt-14 scroll-mt-28">
          <h2 className="h2">A human review</h2>
          <p className="wrap-text mt-4 text-body">
            Want a human to review a decision or delete your account?{" "}
            <Link href="/contact" className="link-u">
              Write to us from the contact page
            </Link>{" "}
            and we&apos;ll do it within 7 days.
          </p>
        </section>
      </WithRail>
    </div>
  );
}
