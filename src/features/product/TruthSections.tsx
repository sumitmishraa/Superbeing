"use client";

/**
 * Product-page layers that turn a catalogue page into a truth page:
 * 3 Things to Know + science modes (Module 9), live 3D twin (Module 6), Product Truth Graph
 * (Module 7), ingredient explorer (Module 8), Before I Buy (Module 19), pincode check (Module 32),
 * four separated sources (Module 40), verified reviews (Module 39) and Food First (Module 29).
 */

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { PRODUCT_BY_SLUG, formatINR, type Product } from "@/data/products";
import { GOALS } from "@/data/truth/goals";
import { RECOMMENDABLE, ROUTINE_META, TRUTH_BY_SLUG } from "@/data/truth/graph";
import { CATEGORY_COLOUR, NUTRIENTS } from "@/data/truth/nutrients";
import {
  latestBatch,
  PACK_COMPONENTS,
  RECYCLING,
  STORAGE,
} from "@/data/truth/operations";
import { scienceFor } from "@/data/truth/science";
import { noBuy, type NoBuyResult, type PantryLike } from "@/engines/advisor";
import { api, useApi } from "@/lib/api";
import { track } from "@/lib/analytics";
import { FLAGS } from "@/lib/flags";
import { COD_FEE, perDayLabel } from "@/lib/pricing";
import { PDP } from "@/data/copy/pdp";
import { is3D, useTier, type Tier } from "@/lib/quality";
import { useStore } from "@/lib/store";
import { whatsappLink } from "@/lib/whatsapp-link";
import { SampleBadge, SectionHead, Verdict } from "@/components/sb/Kit";
import { Turntable } from "./Turntable";
import type { TwinMode } from "@/three/Pack";

const Twin3D = dynamic(
  async () => {
    const [{ Stage }, { PackTwin }] = await Promise.all([
      import("@/three/Stage"),
      import("@/three/Pack"),
    ]);
    return function Twin3DInner({
      p,
      mode,
      tier,
    }: {
      p: Product;
      mode: TwinMode;
      tier: Tier;
    }) {
      return (
        <Stage
          tier={tier}
          className="absolute inset-0"
          camera={{ position: [0, 0.15, 2.4], fov: 34 }}
          label={`3D model of ${p.name}. Use the buttons below to change the view.`}
        >
          <PackTwin product={p} mode={mode} tier={tier} />
        </Stage>
      );
    };
  },
  { ssr: false },
);

const Orbit3D = dynamic(
  async () => {
    const [{ Stage }, { IngredientOrbit }] = await Promise.all([
      import("@/three/Stage"),
      import("@/three/Ingredients"),
    ]);
    return function Orbit({
      lines,
      selected,
      onSelect,
      tier,
    }: {
      lines: Parameters<typeof IngredientOrbit>[0]["lines"];
      selected: number | null;
      onSelect: (i: number) => void;
      tier: Tier;
    }) {
      return (
        <Stage
          tier={tier}
          className="absolute inset-0"
          camera={{ position: [0, 0.6, 2.6], fov: 36 }}
          label="Ingredients floating around the pack. The list beside it has the same information."
        >
          <IngredientOrbit
            lines={lines}
            selected={selected}
            onSelect={onSelect}
          />
        </Stage>
      );
    };
  },
  { ssr: false },
);

/* ───────── 3 Things to Know + science modes ───────── */

type Depth = "15s" | "60s" | "full" | "visual";

export function ScienceLayers({ p }: { p: Product }) {
  const s = scienceFor(p.slug);
  const [depth, setDepth] = useState<Depth>("15s");
  const [speaking, setSpeaking] = useState(false);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  if (!s) return null;
  const listen = () => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    const u = new SpeechSynthesisUtterance(
      [s.three.what, s.three.how, s.three.know, ...s.s60.slice(1)].join(" "),
    );
    u.lang = "en-IN";
    u.rate = 0.98;
    u.onend = () => setSpeaking(false);
    synth.speak(u);
    setSpeaking(true);
    track("science_audio", { slug: p.slug });
  };
  const tabs: [Depth, string][] = [
    ["15s", "15-second"],
    ["60s", "60-second science"],
    ["full", "Full science"],
    ["visual", "Visual"],
  ];
  return (
    <section className="wrap py-14" aria-labelledby="know-h">
      <h2 id="know-h" className="sec-title">
        3 things to know
      </h2>
      <ol className="mt-8 grid gap-4 md:grid-cols-3">
        {[
          ["What is it?", s.three.what],
          ["How do I use it?", s.three.how],
          ["What should I know first?", s.three.know],
        ].map(([q, a], i) => (
          <li key={q} className="rounded-2xl bg-off p-5">
            <p className="font-display text-[2rem] leading-none font-semibold text-accent">
              {i + 1}
            </p>
            <p className="mt-3 font-display text-[1.125rem] font-semibold text-charcoal">
              {q}
            </p>
            <p className="mt-1 text-[0.9375rem]">{a}</p>
          </li>
        ))}
      </ol>

      <div className="mt-12 rounded-2xl border border-line p-5 md:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="label">Explain it my way</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="pill-option"
              onClick={listen}
              aria-pressed={speaking}
            >
              {speaking ? "Stop audio" : "Listen"}
            </button>
            <Link
              className="pill-option"
              href={`/guide?q=${encodeURIComponent(`${p.name} ko simple Hindi mein samjhaiye`)}`}
            >
              हिंदी में
            </Link>
          </div>
        </div>
        <div
          role="tablist"
          aria-label="Depth"
          className="no-scrollbar mt-4 flex gap-2 overflow-x-auto"
        >
          {tabs.map(([id, label]) => (
            <button
              key={id}
              role="tab"
              type="button"
              aria-selected={depth === id}
              onClick={() => (
                setDepth(id),
                track("science_depth", { slug: p.slug, depth: id })
              )}
              className={`pill-option shrink-0 ${depth === id ? "!bg-charcoal !text-snow" : ""}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div role="tabpanel" className="mt-5">
          {depth === "15s" && (
            <p className="max-w-[62ch] text-[1.125rem] leading-relaxed text-charcoal">
              {s.s15}
            </p>
          )}
          {depth === "60s" && (
            <div className="max-w-[66ch] space-y-3 text-[1rem]">
              {s.s60.map((t) => (
                <p key={t}>{t}</p>
              ))}
            </div>
          )}
          {depth === "full" && (
            <div className="space-y-5">
              {s.full.map((g) => (
                <div key={g.group}>
                  <p className="label">{g.group}</p>
                  <ul className="mt-2 divide-y divide-line">
                    {g.lines.map((l) => (
                      <li
                        key={l.name}
                        className="grid gap-1 py-2 sm:grid-cols-[1fr_auto]"
                      >
                        <div>
                          <p className="font-medium text-charcoal">{l.name}</p>
                          {l.purpose && (
                            <p className="text-[0.8125rem] text-graphite">
                              {l.purpose}
                            </p>
                          )}
                        </div>
                        <p className="tnum font-semibold text-charcoal sm:text-right">
                          {l.dose}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <p className="text-[0.8125rem] text-graphite">{s.evidenceNote}</p>
            </div>
          )}
          {depth === "visual" && <IngredientExplorer p={p} />}
        </div>
      </div>
    </section>
  );
}

/* ───────── Ingredient explorer ───────── */

export function IngredientExplorer({ p }: { p: Product }) {
  const tier = useTier();
  const node = TRUTH_BY_SLUG[p.slug];
  const lines = useMemo(
    () => node.actives.filter((l) => l.nutrient !== "other" || l.amount),
    [node],
  );
  const [sel, setSel] = useState<number | null>(0);
  const l = sel != null ? lines[sel] : null;
  const info = l ? NUTRIENTS[l.nutrient] : null;
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div className="relative h-[300px] overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_50%_45%,#fff,#f5f4f6)] md:h-[360px]">
        {is3D(tier) ? (
          <Orbit3D
            lines={lines}
            selected={sel}
            onSelect={(i) => (
              setSel(i),
              track("ingredient_tap", { slug: p.slug, i })
            )}
            tier={tier}
          />
        ) : (
          <div className="flex h-full flex-wrap content-center justify-center gap-2 p-6">
            {lines.map((x) => (
              <span
                key={x.name}
                className="rounded-full px-3 py-1 text-[0.8125rem] text-charcoal"
                style={{
                  background:
                    CATEGORY_COLOUR[NUTRIENTS[x.nutrient].category] + "55",
                  fontSize: `${0.75 + Math.min(0.5, Math.log10(Math.max(2, x.amount ?? 10)) * 0.08)}rem`,
                }}
              >
                {x.name.split(/[,(]/)[0]}
              </span>
            ))}
          </div>
        )}
      </div>
      <div>
        <label className="label" htmlFor="ing-pick">
          Ingredient
        </label>
        <select
          id="ing-pick"
          className="mt-2 w-full rounded-lg border border-line bg-snow p-3"
          value={sel ?? 0}
          onChange={(e) => setSel(Number(e.target.value))}
        >
          {lines.map((x, i) => (
            <option key={x.name} value={i}>
              {x.name} · {x.dose}
            </option>
          ))}
        </select>
        {l && info && (
          <dl className="mt-4 space-y-3 text-[0.9375rem]">
            <div>
              <dt className="label">Amount per day</dt>
              <dd className="tnum text-charcoal">
                {l.dose}
                {l.approx ? " (approximate, as labelled)" : ""}
              </dd>
            </div>
            <div>
              <dt className="label">Form</dt>
              <dd>{l.name}</dd>
            </div>
            <div>
              <dt className="label">Where it comes from</dt>
              <dd>{info.source || "Declared on the label"}</dd>
            </div>
            <div>
              <dt className="label">Why it&apos;s in the formula</dt>
              <dd>
                {info.purpose || `Part of the ${l.group.toLowerCase()} group.`}
              </dd>
            </div>
            <div>
              <dt className="label">Works alongside</dt>
              <dd>
                {node.actives
                  .filter((x) => x.group === l.group && x.name !== l.name)
                  .map((x) => x.name.split(/[,(]/)[0])
                  .join(", ") || "The rest of the formula"}
              </dd>
            </div>
            <div>
              <dt className="label">Evidence</dt>
              <dd className="text-graphite">
                Ingredient research references are being compiled by our science
                team.
              </dd>
            </div>
            {info.purpose &&
              RECOMMENDABLE.some((x) => x.perDay[l.nutrient]) && (
                <Link
                  href={`/ingredients/${l.nutrient}`}
                  className="link-u inline-block"
                >
                  More about {info.label.toLowerCase()} →
                </Link>
              )}
          </dl>
        )}
      </div>
    </div>
  );
}

/* ───────── 3D digital twin ───────── */

export function TwinSection({ p }: { p: Product }) {
  const tier = useTier();
  const meta = ROUTINE_META[p.slug];
  const [mode, setMode] = useState<TwinMode>("spin");
  const sachet =
    p.shape === "carton" || p.shape === "stick" || p.shape === "melt";
  const modes: [TwinMode, string][] = [
    ["spin", "Rotate"],
    ["front", "Front"],
    ["back", "Back"],
    [
      "open",
      p.shape === "carton" ? "Open pack" : sachet ? "Tear open" : "Open cap",
    ],
    ...(sachet && meta?.needsWater
      ? ([["pour", "Pour & mix"]] as [TwinMode, string][])
      : []),
    ...(meta?.format === "tablet" || meta?.format === "softgel"
      ? ([["size", "Actual size"]] as [TwinMode, string][])
      : []),
    ...(meta?.needsWater
      ? ([["serve", `${meta.needsWater}ml serving`]] as [TwinMode, string][])
      : []),
  ];
  const batch = latestBatch(p.slug);
  return (
    <section className="band-grey py-14" aria-labelledby="twin-h">
      <div className="wrap grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="relative aspect-square overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_50%_40%,#fff,#efe9ec)] md:aspect-[4/3]">
            {is3D(tier) ? (
              <Twin3D p={p} mode={mode} tier={tier} />
            ) : (
              <div className="absolute inset-0">
                <Turntable p={p} />
              </div>
            )}
          </div>
          {is3D(tier) && (
            <div
              className="no-scrollbar mt-3 flex gap-2 overflow-x-auto"
              role="toolbar"
              aria-label="3D view"
            >
              {modes.map(([m, label]) => (
                <button
                  key={m}
                  type="button"
                  className={`pill-option shrink-0 ${mode === m ? "!bg-charcoal !text-snow" : ""}`}
                  aria-pressed={mode === m}
                  onClick={() => (
                    setMode(m),
                    track("pdp_3d_interact", { slug: p.slug, mode: m })
                  )}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
          <p className="mt-2 text-[0.75rem] text-graphite">
            {is3D(tier)
              ? "Drag to turn · pinch or scroll to zoom."
              : "Drag to turn the pack. Switch to 3D from the body explorer on the home page."}
          </p>
        </div>
        <div className="space-y-6 lg:col-span-5">
          <SectionHead
            id="twin-h"
            kicker="Digital twin"
            title="The pack, opened up"
            sub="How it looks, how it opens, how much water and how big it really is."
          />
          <dl className="grid gap-4 text-[0.9375rem]">
            <div>
              <dt className="label">How to prepare</dt>
              <dd>{meta?.note ?? p.howToTake}</dd>
            </div>
            <div>
              <dt className="label">Serving</dt>
              <dd>{p.serve}</dd>
            </div>
            <div>
              <dt className="label">In the pack</dt>
              <dd>{(PACK_COMPONENTS[p.shape] ?? []).join(" · ")}</dd>
            </div>
            <div>
              <dt className="label">Storage</dt>
              <dd>{STORAGE[p.shape]}</dd>
            </div>
            <div>
              <dt className="label">Recycling</dt>
              <dd>{RECYCLING[p.shape]}</dd>
            </div>
          </dl>
          {batch && (
            <Link
              href={`/passport/${p.code}/${batch.batch}`}
              className="btn btn-outline"
            >
              Scan the QR: product passport
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}

/* ───────── Product Truth Graph panel ───────── */

export function TruthPanel({ p }: { p: Product }) {
  const n = TRUTH_BY_SLUG[p.slug];
  const batch = latestBatch(p.slug);
  const [showBase, setShowBase] = useState(false);
  return (
    <section className="wrap py-14" aria-labelledby="truth-h">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <SectionHead
          id="truth-h"
          kicker="Product truth"
          title="SKU → formula → batch → testing"
          sub="Exactly what's in it, in what form and amount, why, who makes it and how each batch is checked."
        />
        <SampleBadge label="Batch & testing: sample data" />
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <dl className="space-y-3 rounded-2xl bg-off p-5 text-[0.9375rem]">
          <div className="flex justify-between gap-3">
            <dt className="text-graphite">SKU</dt>
            <dd className="font-medium text-charcoal">{p.code}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-graphite">Formula version</dt>
            <dd className="text-charcoal">{n.formulaVersion}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-graphite">Packaging version</dt>
            <dd className="text-charcoal">{n.packagingVersion}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-graphite">Serving</dt>
            <dd className="text-right text-charcoal">{p.serve}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-graphite">Servings per pack</dt>
            <dd className="text-charcoal">{p.packCount}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-graphite">Actives disclosed</dt>
            <dd className="text-charcoal">
              {n.actives.filter((l) => l.disclosed).length} of{" "}
              {n.actives.length}
            </dd>
          </div>
          {batch && (
            <>
              <div className="flex justify-between gap-3">
                <dt className="text-graphite">Manufacturer</dt>
                <dd className="max-w-[60%] text-right text-charcoal">
                  {batch.manufacturer}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-graphite">Latest batch</dt>
                <dd className="text-charcoal">{batch.batch}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-graphite">Release</dt>
                <dd>
                  <Verdict tone="good">Released</Verdict>
                </dd>
              </div>
            </>
          )}
        </dl>
        <div className="lg:col-span-2">
          <div className="overflow-x-auto rounded-2xl border border-line">
            <table className="w-full min-w-[520px] text-left text-[0.875rem]">
              <thead className="bg-off text-[0.75rem] text-graphite uppercase">
                <tr>
                  <th className="p-3 font-medium">Ingredient & form</th>
                  <th className="p-3 font-medium">Amount</th>
                  <th className="p-3 font-medium">Why it&apos;s there</th>
                  <th className="p-3 font-medium">Evidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {(showBase ? n.lines : n.actives).map((l) => (
                  <tr key={l.group + l.name}>
                    <td className="p-3 align-top">
                      <span className="font-medium text-charcoal">
                        {l.name}
                      </span>
                      <span className="block text-[0.75rem] text-graphite">
                        {l.group}
                        {l.role === "base" ? " · base" : ""}
                      </span>
                    </td>
                    <td className="tnum p-3 align-top font-semibold text-charcoal">
                      {l.dose}
                    </td>
                    <td className="p-3 align-top text-body">
                      {l.purpose || ""}
                    </td>
                    <td className="p-3 align-top text-[0.75rem] text-graphite">
                      Pending science review
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button
            type="button"
            className="link-u mt-3 text-[0.875rem]"
            onClick={() => setShowBase(!showBase)}
          >
            {showBase ? "Show actives only" : "Also show base and carriers"}
          </button>
          <p className="mt-2 text-[0.8125rem] text-graphite">
            {n.evidence.note}
          </p>
        </div>
      </div>
    </section>
  );
}

/* ───────── Before I Buy ───────── */

interface PantryResp {
  items: {
    slug: string | null;
    refill: { remaining: number };
    status: string;
    label: string;
    brand: string;
    ingredients: { name: string; dose?: string }[];
  }[];
}
interface OrdersResp {
  orders: { placedAt: string; lines: { slug: string }[] }[];
}

export function BeforeIBuy({ p }: { p: Product }) {
  const [res, setRes] = useState<NoBuyResult | null>(null);
  const [loading, setLoading] = useState(false);
  const run = async () => {
    setLoading(true);
    try {
      const [pantry, orders] = await Promise.all([
        api<PantryResp>("/api/pantry"),
        api<OrdersResp>("/api/orders"),
      ]);
      const pl: PantryLike[] = pantry.items
        .filter((i) => i.status === "active")
        .map((i) => ({
          slug: i.slug ?? undefined,
          label: i.label,
          remainingServings: i.refill.remaining,
        }));
      const recent = orders.orders.flatMap((o) =>
        o.lines.map((l) => ({ slug: l.slug, at: o.placedAt })),
      );
      setRes(noBuy({ slug: p.slug, pantry: pl, recentOrders: recent }));
    } catch {
      setRes(noBuy({ slug: p.slug }));
    } finally {
      setLoading(false);
      track("before_i_buy", { slug: p.slug });
    }
  };
  const meta = ROUTINE_META[p.slug];
  const simpler = res?.simpler ? PRODUCT_BY_SLUG[res.simpler] : null;
  const B = PDP.before;
  const cell = "c-raised p-4";
  return (
    <div>
      <p className="c-text max-w-[56ch]">{B.lead}</p>
      {!res && (
        <button
          type="button"
          className="btn btn-dark mt-4"
          onClick={run}
          disabled={loading}
        >
          {loading ? B.going : B.go}
        </button>
      )}
      {res && (
        <div className="c-enter mt-5 space-y-4" aria-live="polite">
          <Verdict
            tone={
              res.outcome === "buy" || res.outcome === "try-smaller"
                ? "good"
                : res.outcome === "professional-review"
                  ? "stop"
                  : "warn"
            }
          >
            {res.headline}
          </Verdict>
          <ul className="grid gap-3 text-[1rem] md:grid-cols-2">
            <li className={cell}>
              <span className="c-h3 block">{B.similar}</span>
              {res.overlapsWith.length
                ? `Shares ${res.overlapsWith.join(", ")} with your pantry.`
                : res.outcome === "replace"
                  ? res.reasons[0]
                  : B.none}
            </li>
            <li className={cell}>
              <span className="c-h3 block">{B.left}</span>
              {res.servingsLeft != null
                ? `${res.servingsLeft} servings`
                : B.noneLeft}
            </li>
            <li className={cell}>
              <span className="c-h3 block">{B.trial}</span>
              {p.trialPack
                ? `Yes: ${p.trialPack.packCount}, ${formatINR(p.trialPack.price)}`
                : B.noTrial}
            </li>
            <li className={cell}>
              <span className="c-h3 block">{B.perDay}</span>
              <span className="c-num" data-perday>
                {perDayLabel(res.perDay)}
              </span>
            </li>
            <li className={cell}>
              <span className="c-h3 block">{B.routine}</span>
              Adds {res.dailyActionsAdded} moment
              {res.dailyActionsAdded > 1 ? "s" : ""} a day (
              {meta?.note.toLowerCase() ?? p.howToTake})
            </li>
            <li className={cell}>
              <span className="c-h3 block">{B.simpler}</span>
              {simpler ? (
                <Link className="c-link" href={`/products/${simpler.slug}`}>
                  {simpler.name}
                </Link>
              ) : (
                B.simplest
              )}
            </li>
          </ul>
          {res.reasons.length > 0 && (
            <p className="c-text">{res.reasons.join(" ")}</p>
          )}
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <a
              href={whatsappLink(
                `Hi Superbeing, can I take ${p.name} with what I already take?`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="c-link inline-flex min-h-11 items-center"
            >
              {B.whatsapp}
            </a>
            <Link
              href={`/guide?q=${encodeURIComponent(`Can I take ${p.name} with my other supplements?`)}`}
              className="c-link inline-flex min-h-11 items-center"
            >
              {B.guide}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

/* ───────── Pincode + availability ───────── */

export function PincodeCheck({ p }: { p: Product }) {
  const [pin, setPin] = useState("");
  const [out, setOut] = useState<{
    label: string;
    cod: boolean;
    partialCod: boolean;
    trial: boolean;
    stock: string;
    region: string;
    demo: boolean;
  } | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    try {
      const saved = localStorage.getItem("sb-pin");
      // eslint-disable-next-line react-hooks/set-state-in-effect -- saved PIN from device storage, read after mount
      if (saved) setPin(saved);
    } catch {
      /* ignore */
    }
  }, []);
  const check = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setErr(null);
    if (pin.length !== 6) {
      setOut(null);
      setErr(PDP.label.badPin);
      return;
    }
    try {
      const r = await api<{
        serviceability: {
          cod: boolean;
          partialCod: boolean;
          trial: boolean;
          region: string;
        };
        promise: { label: string; stock: { state: string } };
      }>(`/api/pincode/${pin}?slug=${p.slug}`);
      setOut({
        label: r.promise.label,
        cod: r.serviceability.cod,
        partialCod: r.serviceability.partialCod,
        trial: r.serviceability.trial,
        stock: r.promise.stock.state,
        region: r.serviceability.region,
        demo: true,
      });
      localStorage.setItem("sb-pin", pin);
      track("pincode_check", { pin3: pin.slice(0, 3) });
    } catch {
      setErr(PDP.delivery.couldnt);
    }
  };
  const fee = formatINR(COD_FEE);
  const D = PDP.delivery;
  return (
    <form onSubmit={check}>
      <label htmlFor="pdp-pin" className="c-h3 block">
        {D.label}
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id="pdp-pin"
          inputMode="numeric"
          autoComplete="postal-code"
          placeholder={D.pin}
          maxLength={6}
          value={pin}
          onChange={(e) =>
            setPin(e.target.value.replace(/\D/g, "").slice(0, 6))
          }
          className="c-input min-w-0 flex-1"
          aria-invalid={err ? true : undefined}
          aria-describedby="pdp-pin-status"
          pattern="[0-9]{6}"
        />
        <button type="submit" className="btn btn-dark">
          {D.go}
        </button>
      </div>
      {/* One status region that is always mounted, so screen readers announce what changes inside it. */}
      <div
        id="pdp-pin-status"
        role="status"
        aria-live="polite"
        className="mt-3 min-h-0"
      >
        {err && (
          <p className="text-[1rem] font-medium text-[var(--c-ink)]">{err}</p>
        )}
        {out && (
          <div className="c-enter space-y-1">
            <p className="font-semibold text-[var(--c-ink)]">{out.label}</p>
            <p className="c-text">
              {out.stock === "low" ? D.lowStock : D.inStock}
              {" · "}
              {out.cod
                ? out.partialCod
                  ? D.partial(fee)
                  : D.codOnly(fee)
                : D.prepaidOnly}
              {p.trialPack && out.trial ? ` · ${D.trial}` : ""}
            </p>
            <SampleBadge label={D.sample} />
          </div>
        )}
      </div>
    </form>
  );
}

/* ───────── Four separated sources + reviews ───────── */

interface ReviewsResp {
  reviews: {
    id: string;
    body: string;
    taste: number | null;
    convenience: number | null;
    createdAt: string;
  }[];
  scores: Record<string, number | null>;
  count: number;
}

export function Perspectives({ p }: { p: Product }) {
  const s = scienceFor(p.slug);
  const { data } = useApi<ReviewsResp>(`/api/reviews?slug=${p.slug}`);
  const goal = GOALS.find((g) => g.slugs.includes(p.slug));
  return (
    <section className="wrap pb-16" aria-labelledby="persp-h">
      <h2 id="persp-h" className="sec-title">
        Four perspectives, kept separate
      </h2>
      <div className="mt-10 grid gap-4 md:grid-cols-2">
        <article className="rounded-2xl bg-off p-5">
          <p className="label">Science says</p>
          <p className="mt-2 text-[0.9375rem]">{s?.s60[1]}</p>
          <p className="mt-2 text-[0.8125rem] text-graphite">
            Research is on the ingredients, not on this finished product.
            References are being compiled.
          </p>
        </article>
        <article className="rounded-2xl bg-off p-5">
          <p className="label">Expert says</p>
          <p className="mt-2 text-[0.9375rem] text-graphite">
            Our nutrition team&apos;s notes on who this suits will appear here
            once reviewed. You can ask them directly any time.
          </p>
          <Link
            className="link-u mt-2 inline-block text-[0.875rem]"
            href="/guide"
          >
            Ask a question
          </Link>
        </article>
        <article className="rounded-2xl bg-off p-5">
          <p className="label">Customers say</p>
          {data && data.count > 0 ? (
            <ul className="mt-2 space-y-2 text-[0.9375rem]">
              {data.reviews.slice(0, 3).map((r) => (
                <li key={r.id}>
                  &ldquo;{r.body}&rdquo;{" "}
                  <span className="text-[0.75rem] text-graphite">
                    · verified purchase
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-[0.9375rem] text-graphite">
              No reviews yet. Only verified buyers can review, after delivery.
              We never write or buy reviews.
            </p>
          )}
        </article>
        <article className="rounded-2xl bg-off p-5">
          <p className="label">Creator says</p>
          <p className="mt-2 text-[0.9375rem] text-graphite">
            {FLAGS.creatorContent
              ? "Creator routines appear here, each marked as paid partnership where it is one."
              : "No creator content yet. When there is, paid partnerships will always be labelled as ads."}
          </p>
        </article>
      </div>
      {goal && (
        <div className="mt-6 rounded-2xl border border-line p-5">
          <p className="label">Food First for {goal.label.toLowerCase()}</p>
          <ul className="mt-2 grid gap-1 text-[0.9375rem] sm:grid-cols-2">
            {goal.food.map((f) => (
              <li key={f}>• {f}</li>
            ))}
          </ul>
          <Link
            className="link-u mt-3 inline-block text-[0.875rem]"
            href={`/food-first?goal=${goal.id}`}
          >
            Build a Food First plate →
          </Link>
        </div>
      )}
    </section>
  );
}

/** Track product views once (for analytics funnels). */
export function usePdpView(p: Product) {
  const add = useStore((s) => s.pushRecent);
  useEffect(() => {
    track("pdp_view", { slug: p.slug });
  }, [p.slug, add]);
}
