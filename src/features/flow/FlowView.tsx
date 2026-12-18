"use client";

/**
 * Build My Flow (Module 21): Wake → Breakfast → Work → Lunch → Activity → Dinner → Night → Sleep.
 * Drag (or tap, then tap a slot) products into the day. Timing comes only from approved pack
 * instructions; the check flags off-label timing, duplicates and overlaps, and totals the moments
 * and cost per day. Save and share as a link.
 */

import { useEffect, useMemo, useState } from "react";
import { LIVE_PRODUCTS, PRODUCT_BY_SLUG, NEED_BY_ID } from "@/data/products";
import { ROUTINE_META, SLOTS, type Slot } from "@/data/truth/graph";
import { autoPlace, checkFlow, simplify, type Placement } from "@/engines/advisor";
import { api } from "@/lib/api";
import { track } from "@/lib/analytics";
import { recommendableSlug } from "@/lib/compliance";
import { useStore } from "@/lib/store";
import { SectionHead, ShareRow, Verdict } from "@/components/sb/Kit";
import { PageHeader } from "@/components/sb/PageHeader";
import { toolCrumbs } from "@/data/universe";

export function FlowView() {
  const [placements, setPlacements] = useState<Placement[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const [share, setShare] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const addToCart = useStore((s) => s.addToCart);

  useEffect(() => {
    const sp = new URLSearchParams(location.search);
    const code = sp.get("r");
    const skus = (sp.get("skus") ?? "").split(",").filter(recommendableSlug);
    // URL and device storage are read after mount so SSR and hydration match.
    if (code) api<{ routine: { placements: Placement[] } }>(`/api/routines?code=${code}`).then((r) => setPlacements(r.routine.placements)).catch(() => setNote("That shared routine couldn't be found."));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- see above
    else if (skus.length) setPlacements(autoPlace(skus));
    else {
      try {
        setPlacements(JSON.parse(localStorage.getItem("sb-flow") ?? "[]"));
      } catch {
        /* ignore */
      }
    }
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem("sb-flow", JSON.stringify(placements));
    } catch {
      /* ignore */
    }
  }, [placements]);

  const check = useMemo(() => checkFlow(placements), [placements]);
  const place = (slug: string, slot: Slot) => {
    if (placements.some((p) => p.slug === slug && p.slot === slot)) return;
    setPlacements([...placements, { slug, slot }]);
    setPicked(null);
    track("flow_place", { slug, slot });
  };
  const addProduct = (slug: string) => {
    const slots = ROUTINE_META[slug]?.slots ?? ["breakfast"];
    setPlacements([...placements.filter((p) => p.slug !== slug), ...slots.map((slot) => ({ slug, slot }))]);
  };
  const save = async () => {
    const r = await api<{ routine: { shareCode: string } }>("/api/routines", { body: { name: "My routine", placements } });
    setShare(`/flow?r=${r.routine.shareCode}`);
    track("flow_save", { n: placements.length });
  };
  const doSimplify = () => {
    const s = simplify([...new Set(placements.map((p) => p.slug))]);
    setPlacements(s.placements);
    setNote(s.steps.length ? s.steps.join(" ") : `Already as simple as it gets: ${s.after.moments} moment${s.after.moments === 1 ? "" : "s"} a day.`);
    track("simplify", { before: s.before.moments, after: s.after.moments });
  };
  const slugsInDay = [...new Set(placements.map((p) => p.slug))];

  return (
    <div className="pb-24">
      <PageHeader crumbs={toolCrumbs("/flow", "Build my flow")} title="Your day, with nothing doubled up" lead="Add products and we place them where the pack says. Drag or tap to move. Timing only ever comes from the approved instructions." />
      <div className="wrap mt-10 md:mt-14">

      <div className="mt-6 flex flex-wrap gap-2" aria-label="Products">
        {LIVE_PRODUCTS.map((p) => {
          const on = slugsInDay.includes(p.slug);
          return (
            <button
              key={p.slug}
              type="button"
              draggable
              onDragStart={(e) => e.dataTransfer.setData("text/plain", p.slug)}
              onClick={() => (on ? setPicked(picked === p.slug ? null : p.slug) : addProduct(p.slug))}
              className={`pill-option ${picked === p.slug ? "!bg-accent !text-snow" : on ? "!bg-charcoal !text-snow" : ""}`}
              aria-pressed={on}
            >
              <span className="mr-1.5 inline-block size-2 rounded-full" style={{ background: NEED_BY_ID[p.need].colour }} aria-hidden />
              {p.name}
            </button>
          );
        })}
      </div>
      {picked && <p className="mt-2 text-[0.875rem] text-accent" role="status">Now tap a time of day for {PRODUCT_BY_SLUG[picked].name}.</p>}

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <ol className="space-y-2 lg:col-span-7">
          {SLOTS.map((s) => {
            const here = placements.filter((p) => p.slot === s.id);
            return (
              <li
                key={s.id}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  const slug = e.dataTransfer.getData("text/plain");
                  if (slug) place(slug, s.id);
                }}
                onClick={() => picked && place(picked, s.id)}
                className={`flex min-h-16 gap-4 rounded-xl border p-3 transition-colors ${picked ? "cursor-pointer border-accent/60 border-dashed" : "border-line"} ${here.length ? "bg-snow" : "bg-off/60"}`}
              >
                <div className="w-20 shrink-0">
                  <p className="font-display font-semibold text-charcoal">{s.label}</p>
                  <p className="tnum text-[0.75rem] text-graphite">{s.time}</p>
                </div>
                <div className="flex flex-1 flex-wrap gap-2">
                  {here.map((p) => {
                    const issue = check.issues.find((i) => i.slug === p.slug && i.slot === p.slot && i.level === "warn");
                    return (
                      <span key={p.slug} className={`inline-flex items-center gap-1 rounded-full py-1 pr-1 pl-3 text-[0.8125rem] ${issue ? "bg-[#fff4e0] text-[#8a5300]" : "bg-off text-charcoal"}`}>
                        {PRODUCT_BY_SLUG[p.slug]?.name}
                        <button type="button" aria-label={`Remove ${PRODUCT_BY_SLUG[p.slug]?.name} from ${s.label}`} className="grid size-6 place-items-center rounded-full hover:bg-snow" onClick={(e) => (e.stopPropagation(), setPlacements(placements.filter((x) => x !== p)))}>
                          ×
                        </button>
                      </span>
                    );
                  })}
                </div>
              </li>
            );
          })}
        </ol>

        <aside className="space-y-5 lg:col-span-5">
          <dl className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-off p-3"><dt className="text-[0.75rem] text-graphite">Moments</dt><dd className="tnum font-display text-[1.75rem] font-semibold text-charcoal">{check.moments}</dd></div>
            <div className="rounded-xl bg-off p-3"><dt className="text-[0.75rem] text-graphite">Actions</dt><dd className="tnum font-display text-[1.75rem] font-semibold text-charcoal">{check.actions}</dd></div>
            <div className="rounded-xl bg-off p-3"><dt className="text-[0.75rem] text-graphite">Per day</dt><dd className="tnum font-display text-[1.75rem] font-semibold text-charcoal">₹{check.costPerDay}</dd></div>
          </dl>
          {check.analysis.overlaps.length > 0 && (
            <div>
              <Verdict tone={check.analysis.review.needed ? "stop" : "warn"}>{check.analysis.review.needed ? "Worth a professional look" : "Some overlap"}</Verdict>
              <p className="mt-2 text-[0.875rem]">Shared: {check.analysis.overlaps.map((o) => `${o.label}${o.total ? ` (${o.total}/day)` : ""}`).join(", ")}.</p>
            </div>
          )}
          {check.issues.length > 0 && (
            <ul className="space-y-1.5 text-[0.875rem]">
              {check.issues.map((i, k) => (
                <li key={k} className={i.level === "warn" ? "text-[#8a5300]" : "text-graphite"}>
                  <span className="font-medium">{PRODUCT_BY_SLUG[i.slug]?.name}:</span> {i.text}
                </li>
              ))}
            </ul>
          )}
          {note && <p className="rounded-xl bg-save-soft p-3 text-[0.875rem] text-save" role="status">{note}</p>}
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn" disabled={!placements.length} onClick={doSimplify}>One-tap simplify</button>
            <button type="button" className="btn btn-outline" disabled={!placements.length} onClick={save}>Save & share</button>
            <button type="button" className="btn btn-off" disabled={!slugsInDay.length} onClick={() => slugsInDay.forEach((s, i) => addToCart(s, { open: i === slugsInDay.length - 1 }))}>Add all to cart</button>
          </div>
          {share && <ShareRow text="My daily routine on Superbeing:" url={share} story={{ title: "My daily flow", lines: SLOTS.filter((s) => placements.some((p) => p.slot === s.id)).map((s) => `${s.label}: ${placements.filter((p) => p.slot === s.id).map((p) => PRODUCT_BY_SLUG[p.slug].name).join(", ")}`) }} />}
          <button type="button" className="link-u text-[0.875rem]" onClick={() => setPlacements([])}>Clear the day</button>
        </aside>
      </div>
      </div>
    </div>
  );
}
