"use client";

/** Privacy centre (Module 59): consent, what we store, why you see things, personalisation off, clear history. */

import { api, useMe, type Me } from "@/lib/api";
import { setTier, useTier } from "@/lib/quality";
import { SectionHead } from "@/components/sb/Kit";
import { useState } from "react";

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
    <div className="wrap max-w-[860px] pt-8 pb-24 md:pt-12">
      <SectionHead as="h1" kicker="Privacy centre" title="You decide what we remember" sub="Recommendations work without any of this. Turning personalisation on only saves the preferences you choose, and turning it off deletes them." />
      {c && (
        <div className="mt-8 space-y-4">
          {([
            ["personalisation", "Personalise my recommendations", "Remember goals, preferred format, budget and products you said no to, so Give Me One and Today fit you."],
            ["analytics", "Help improve the site", "Anonymous usage events (which tools are used, where people get stuck). First-party only, never sold."],
            ["whatsapp", "Refill reminders on WhatsApp", "Only when something is about to run out. Never promotions unless you also tick the next box."],
            ["marketing", "Offers and launches", "Occasional emails or WhatsApp messages about new products and offers."],
          ] as const).map(([k, title, body]) => (
            <label key={k} className="flex items-start gap-3 rounded-2xl border border-line p-4">
              <input type="checkbox" className="mt-1 size-5 accent-[var(--accent)]" checked={c[k]} onChange={(e) => patch({ consent: { [k]: e.target.checked } }, "Saved.")} />
              <span><span className="font-medium text-charcoal">{title}</span><span className="block text-[0.875rem] text-graphite">{body}</span></span>
            </label>
          ))}
        </div>
      )}
      <section className="mt-10 rounded-2xl bg-off p-5">
        <h2 className="h-section">Why am I seeing this?</h2>
        <p className="mt-2 text-[0.9375rem]">Product suggestions come only from what you tell us in that moment (a goal, a format, a body area or a question) plus, if you turned personalisation on, your saved preferences and pantry. We don&apos;t use location tracking, contacts, or data bought from others, and we never infer health conditions.</p>
        {data?.profile && (
          <p className="mt-3 text-[0.875rem]">Saved now: goals {data.profile.goals.join(", ") || "none"} · format {data.profile.format ?? "any"} · budget {data.profile.budgetPerDay ? `₹${data.profile.budgetPerDay}/day` : "not set"} · said no to {data.profile.rejected.length} product(s).</p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          <button type="button" className="btn btn-sm btn-outline" onClick={() => patch({ action: "clear-history" }, "Recommendation history cleared.")}>Clear recommendation history</button>
          <button type="button" className="btn btn-sm btn-outline" onClick={() => (localStorage.removeItem("sb-guide"), localStorage.removeItem("sb-stack"), localStorage.removeItem("sb-flow"), setNote("Chat, stack and routine drafts removed from this device."))}>Clear what&apos;s on this device</button>
        </div>
      </section>
      <section className="mt-6 rounded-2xl border border-line p-5">
        <h2 className="h-section">Accessibility</h2>
        <p className="mt-1 text-[0.9375rem]">3D, motion and data use. Current: {tier === "full" ? "full 3D" : tier === "lite" ? "light 3D" : tier === "motion" ? "animation only" : "2D, no motion"}.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {([["full", "Full 3D"], ["lite", "Light 3D"], ["motion", "Low-data"], ["static", "2D, reduced motion"]] as const).map(([t, label]) => (
            <button key={t} type="button" className={`pill-option ${tier === t ? "!bg-charcoal !text-snow" : ""}`} aria-pressed={tier === t} onClick={() => setTier(t)}>{label}</button>
          ))}
          <button type="button" className="pill-option" onClick={() => setTier(null)}>Automatic</button>
        </div>
      </section>
      <p className="mt-6 text-[0.875rem] text-graphite">Want a human to review a decision or delete your account? Write to us from the contact page and we&apos;ll do it within 7 days.</p>
      {note && <p className="mt-3 text-[0.875rem] text-save" role="status">{note}</p>}
    </div>
  );
}
