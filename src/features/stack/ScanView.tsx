"use client";

/**
 * Scan My Stack (Module 15) and "Can I take these together?" (Module 17), sharing one stack.
 * Inputs: live barcode/QR (BarcodeDetector), label photo (AI extraction, shown for confirmation),
 * our catalogue, or typing a label. Output: per-item Keep / Compare / Duplicate / Finish First /
 * Simplify / Professional Review, shared nutrients with totals, and the label warnings.
 */

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { LIVE_PRODUCTS, PRODUCT_BY_SLUG } from "@/data/products";
import { analyzeStack, itemFromExternal, itemFromSlug, type ExternalInput, type StackItem } from "@/engines/overlap";
import { api } from "@/lib/api";
import { track } from "@/lib/analytics";
import { StackReport } from "@/components/sb/StackReport";
import { Empty, SectionHead } from "@/components/sb/Kit";
import { PageHeader } from "@/components/sb/PageHeader";
import { toolCrumbs } from "@/data/universe";

type Entry = { kind: "sb"; slug: string; id: string } | { kind: "ext"; input: ExternalInput; id: string };
const KEY = "sb-stack";

function parseLines(text: string) {
  return text
    .split(/\n|;/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const m = l.match(/^(.*?)[\s:–-]+([\d.,]+\s*(?:mg|mcg|µg|g|iu|IU|billion cfu|B CFU|CFU)?)$/i);
      return m ? { name: m[1].trim(), dose: m[2].replace(/billion cfu/i, "B CFU").replace("µg", "mcg") } : { name: l, dose: "" };
    });
}

function useStack(initial?: string[]) {
  const [entries, setEntries] = useState<Entry[]>([]);
  useEffect(() => {
    if (initial?.length) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- URL/device storage read after mount so SSR and hydration match
      setEntries(initial.map((slug) => ({ kind: "sb", slug, id: `sb:${slug}` })));
      return;
    }
    try {
      setEntries(JSON.parse(localStorage.getItem(KEY) ?? "[]"));
    } catch {
      /* ignore */
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(entries));
    } catch {
      /* ignore */
    }
  }, [entries]);
  return [entries, setEntries] as const;
}

function BarcodeScanner({ onCode }: { onCode: (code: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<"idle" | "on" | "unsupported" | "denied">("idle");
  const stop = useRef<() => void>(() => {});
  useEffect(() => () => stop.current(), []);
  const start = async () => {
    const BD = (window as unknown as { BarcodeDetector?: new (o: { formats: string[] }) => { detect: (v: HTMLVideoElement) => Promise<{ rawValue: string }[]> } }).BarcodeDetector;
    if (!BD || !navigator.mediaDevices?.getUserMedia) return setState("unsupported");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      video.current!.srcObject = stream;
      await video.current!.play();
      setState("on");
      const det = new BD({ formats: ["ean_13", "ean_8", "upc_a", "qr_code", "code_128"] });
      let alive = true;
      stop.current = () => {
        alive = false;
        stream.getTracks().forEach((t) => t.stop());
      };
      const loop = async () => {
        if (!alive || !video.current) return;
        const found = await det.detect(video.current).catch(() => []);
        if (found[0]) {
          stop.current();
          setState("idle");
          onCode(found[0].rawValue);
          return;
        }
        requestAnimationFrame(loop);
      };
      loop();
    } catch {
      setState("denied");
    }
  };
  return (
    <div>
      <div className={`relative overflow-hidden rounded-xl bg-charcoal ${state === "on" ? "aspect-video" : "hidden"}`}>
        <video ref={video} className="h-full w-full object-cover" muted playsInline />
        <div className="pointer-events-none absolute inset-x-10 top-1/2 h-0.5 bg-accent" />
      </div>
      {state !== "on" && (
        <button type="button" className="btn" onClick={start}>
          Open camera
        </button>
      )}
      {state === "unsupported" && <p className="mt-2 text-[0.875rem] text-graphite">This browser can&apos;t read barcodes from the camera. Type the number below or take a label photo.</p>}
      {state === "denied" && <p className="mt-2 text-[0.875rem] text-graphite">Camera access was blocked. You can still type the barcode or the label.</p>}
    </div>
  );
}

export function ScanView({ together }: { together?: boolean }) {
  const initial = useMemo(() => (typeof window === "undefined" ? [] : (new URLSearchParams(location.search).get("skus") ?? "").split(",").filter((s) => PRODUCT_BY_SLUG[s])), []);
  const [entries, setEntries] = useStack(together ? initial : undefined);
  const [tab, setTab] = useState<"ours" | "barcode" | "photo" | "type">(together ? "ours" : "barcode");
  const [msg, setMsg] = useState<string | null>(null);
  const [draft, setDraft] = useState<{ name: string; brand: string; lines: string; serving?: string; usage?: string; warnings?: string[] } | null>(null);
  const [meds, setMeds] = useState(false);
  const [preg, setPreg] = useState(false);
  const [pantryItems, setPantryItems] = useState<StackItem[]>([]);
  const [withPantry, setWithPantry] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!withPantry) return;
    api<{ items: { id: string; slug: string | null; label: string; brand: string; ingredients: { name: string; dose?: string }[]; status: string; refill: { remaining: number } }[] }>("/api/pantry")
      .then((r) =>
        setPantryItems(
          r.items
            .filter((i) => i.status === "active")
            .map((i) => (i.slug ? itemFromSlug(i.slug, { id: `pantry:${i.id}`, remainingServings: i.refill.remaining, label: `${PRODUCT_BY_SLUG[i.slug]?.name} (pantry)` }) : itemFromExternal({ id: `pantry:${i.id}`, name: `${i.label} (pantry)`, brand: i.brand, ingredients: i.ingredients, remainingServings: i.refill.remaining })))
            .filter((x): x is StackItem => !!x),
        ),
      )
      .catch(() => setPantryItems([]));
  }, [withPantry]);

  const items = useMemo(() => [...entries.map((e) => (e.kind === "sb" ? itemFromSlug(e.slug, { id: e.id }) : itemFromExternal({ ...e.input, id: e.id }))).filter((x): x is StackItem => !!x), ...(withPantry ? pantryItems : [])], [entries, pantryItems, withPantry]);
  const analysis = items.length ? analyzeStack(items, { takesMedication: meds, pregnant: preg }) : null;
  useEffect(() => {
    if (items.length > 1) track(together ? "together_check" : "scan_analyze", { n: items.length, summary: analysis?.summary });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length]);

  const addOurs = (slug: string) => !entries.some((e) => e.kind === "sb" && e.slug === slug) && setEntries([...entries, { kind: "sb", slug, id: `sb:${slug}:${Date.now()}` }]);
  const onCode = async (code: string) => {
    setMsg(null);
    const r = await api<{ match: { slug: string } | null; message?: string }>("/api/scan", { body: { kind: code.includes("passport") ? "qr" : "barcode", code } }).catch((e) => ({ match: null, message: (e as Error).message }));
    if (r.match) {
      addOurs(r.match.slug);
      setMsg(`Added ${PRODUCT_BY_SLUG[r.match.slug].name}.`);
    } else {
      setMsg(r.message ?? "Not recognised.");
      setTab("type");
    }
    track("scan_input", { kind: "barcode", matched: !!r.match });
  };
  const onPhoto = async (file: File) => {
    setBusy(true);
    setMsg(null);
    const data = await new Promise<string>((res) => {
      const fr = new FileReader();
      fr.onload = () => res(String(fr.result));
      fr.readAsDataURL(file);
    });
    try {
      const r = await api<{ label: { brand: string; product: string; serving: string; suggestedUse: string; ingredients: { name: string; dose: string }[]; warnings: string[] } | null; message?: string }>("/api/scan", { body: { kind: "image", image: data } });
      if (r.label) setDraft({ name: r.label.product, brand: r.label.brand, lines: r.label.ingredients.map((i) => `${i.name} - ${i.dose}`).join("\n"), serving: r.label.serving, usage: r.label.suggestedUse, warnings: r.label.warnings });
      else setMsg(r.message ?? "Couldn't read that label.");
      track("scan_input", { kind: "photo", ok: !!r.label });
    } catch (e) {
      setMsg((e as Error).message);
      setTab("type");
      setDraft({ name: "", brand: "", lines: "" });
    } finally {
      setBusy(false);
    }
  };
  const addDraft = () => {
    if (!draft?.name.trim()) return;
    const input: ExternalInput = { name: draft.name.trim(), brand: draft.brand.trim() || undefined, ingredients: parseLines(draft.lines), warnings: draft.warnings };
    setEntries([...entries, { kind: "ext", input, id: `ext:${Date.now()}` }]);
    setDraft(null);
    track("scan_input", { kind: "manual" });
  };
  const saveToPantry = async (e: Entry) => {
    if (e.kind === "sb") await api("/api/pantry", { body: { slug: e.slug, source: "scan" } });
    else await api("/api/pantry", { body: { label: e.input.name, brand: e.input.brand, ingredients: e.input.ingredients.map((i) => ({ name: i.name, dose: i.dose })), source: "scan" } });
    setMsg("Saved to your pantry.");
  };

  const TABS: [typeof tab, string][] = together
    ? [["ours", "Our products"], ["type", "Another brand"]]
    : [["barcode", "Barcode / QR"], ["photo", "Label photo"], ["ours", "Superbeing"], ["type", "Type it in"]];

  return (
    <div className="pb-24">
      <PageHeader
        crumbs={together ? toolCrumbs("/together", "Label check") : toolCrumbs("/scan", "Scan my stack")}
        title={together ? "Can I take these together?" : "What do you already take?"}
        lead={together ? "Pick two or more. We show shared nutrients with daily totals, the warnings that apply and when to ask a professional. It's a label comparison, not a medical check of drug interactions." : "Add everything you take, any brand. We'll show overlap, duplicates and what to finish first, before you buy anything new."}
      />
      <div className="wrap mt-10 md:mt-14">

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <div role="tablist" className="no-scrollbar flex gap-2 overflow-x-auto">
            {TABS.map(([id, label]) => (
              <button key={id} role="tab" type="button" aria-selected={tab === id} className={`pill-option shrink-0 ${tab === id ? "!bg-charcoal !text-snow" : ""}`} onClick={() => setTab(id)}>
                {label}
              </button>
            ))}
          </div>

          <div role="tabpanel" className="rounded-2xl border border-line p-4">
            {tab === "barcode" && (
              <div className="space-y-4">
                <BarcodeScanner onCode={onCode} />
                <form
                  className="flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const v = new FormData(e.currentTarget).get("code");
                    if (v) void onCode(String(v));
                  }}
                >
                  <label htmlFor="bc" className="sr-only">Barcode number</label>
                  <input id="bc" name="code" inputMode="numeric" placeholder="Or type the barcode number" className="min-w-0 flex-1 rounded-lg border border-line px-3 py-2" />
                  <button className="btn btn-sm btn-dark" type="submit">Look up</button>
                </form>
                <p className="text-[0.75rem] text-graphite">Demo barcodes for our packs are printed on each product passport.</p>
              </div>
            )}
            {tab === "photo" && (
              <div className="space-y-3">
                <label className="btn cursor-pointer">
                  {busy ? "Reading label…" : "Take or choose a photo"}
                  <input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" className="sr-only" disabled={busy} onChange={(e) => e.target.files?.[0] && onPhoto(e.target.files[0])} />
                </label>
                <p className="text-[0.8125rem] text-graphite">Flat, well-lit, ingredients panel in focus. We read only what&apos;s printed, and you confirm it before we use it.</p>
              </div>
            )}
            {tab === "ours" && (
              <div className="flex flex-wrap gap-2">
                {LIVE_PRODUCTS.map((p) => {
                  const on = entries.some((e) => e.kind === "sb" && e.slug === p.slug);
                  return (
                    <button key={p.slug} type="button" className={`pill-option ${on ? "!bg-charcoal !text-snow" : ""}`} aria-pressed={on} onClick={() => (on ? setEntries(entries.filter((e) => !(e.kind === "sb" && e.slug === p.slug))) : addOurs(p.slug))}>
                      {p.name}
                    </button>
                  );
                })}
              </div>
            )}
            {(tab === "type" || draft) && (
              <div className="mt-1 space-y-3">
                {draft?.usage && <p className="rounded-lg bg-off p-3 text-[0.8125rem]"><span className="label block">Label says</span>Serving: {draft.serving} · Use: {draft.usage}</p>}
                <div className="grid grid-cols-2 gap-2">
                  <input aria-label="Product name" placeholder="Product name" className="rounded-lg border border-line px-3 py-2" value={draft?.name ?? ""} onChange={(e) => setDraft({ ...(draft ?? { brand: "", lines: "" }), name: e.target.value })} />
                  <input aria-label="Brand" placeholder="Brand" className="rounded-lg border border-line px-3 py-2" value={draft?.brand ?? ""} onChange={(e) => setDraft({ ...(draft ?? { name: "", lines: "" }), brand: e.target.value })} />
                </div>
                <label htmlFor="lines" className="label block">Ingredients, one per line (name - amount)</label>
                <textarea id="lines" rows={5} className="w-full rounded-lg border border-line px-3 py-2 font-mono text-[0.8125rem]" placeholder={"Iron (ferrous bisglycinate) - 18 mg\nVitamin D3 - 1000 IU\nAshwagandha extract - 300 mg"} value={draft?.lines ?? ""} onChange={(e) => setDraft({ ...(draft ?? { name: "", brand: "" }), lines: e.target.value })} />
                <button type="button" className="btn btn-sm" onClick={addDraft} disabled={!draft?.name.trim()}>
                  Add to my stack
                </button>
              </div>
            )}
          </div>
          {msg && <p className="text-[0.875rem] text-charcoal" role="status">{msg}</p>}

          <fieldset className="space-y-2 rounded-2xl bg-off p-4">
            <legend className="label">A little context (stays on this device)</legend>
            <label className="check"><input type="checkbox" checked={meds} onChange={(e) => setMeds(e.target.checked)} /> I take prescription medicine</label>
            <label className="check"><input type="checkbox" checked={preg} onChange={(e) => setPreg(e.target.checked)} /> I&apos;m pregnant or breastfeeding</label>
            {!together && <label className="check"><input type="checkbox" checked={withPantry} onChange={(e) => setWithPantry(e.target.checked)} /> Include my pantry</label>}
          </fieldset>

          <div>
            <p className="label">Your stack ({entries.length})</p>
            {entries.length === 0 ? (
              <p className="mt-2 text-[0.875rem] text-graphite">Nothing added yet.</p>
            ) : (
              <ul className="mt-2 divide-y divide-line rounded-xl border border-line">
                {entries.map((e) => (
                  <li key={e.id} className="flex items-center justify-between gap-2 p-3 text-[0.9375rem]">
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-charcoal">{e.kind === "sb" ? PRODUCT_BY_SLUG[e.slug]?.name : e.input.name}</span>
                      <span className="text-[0.75rem] text-graphite">{e.kind === "sb" ? "Superbeing" : e.input.brand ?? "Other brand"}</span>
                    </span>
                    <span className="flex shrink-0 gap-1">
                      {!together && <button type="button" className="link-u text-[0.8125rem]" onClick={() => saveToPantry(e)}>To pantry</button>}
                      <button type="button" className="icon-btn size-9" aria-label="Remove" onClick={() => setEntries(entries.filter((x) => x.id !== e.id))}>×</button>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="lg:col-span-7">
          {analysis && items.length > 0 ? (
            <StackReport analysis={analysis} />
          ) : (
            <Empty title="Add two or more products">The check runs as you add them. Nothing is sent anywhere unless you save it.</Empty>
          )}
          {analysis && analysis.complexity.products > 2 && (
            <div className="mt-6 flex flex-wrap gap-2">
              <Link href={`/flow?skus=${entries.filter((e) => e.kind === "sb").map((e) => (e as { slug: string }).slug).join(",")}`} className="btn btn-outline">See it as a daily flow</Link>
              <Link href="/pantry" className="btn btn-off">Simplify my routine</Link>
            </div>
          )}
        </div>
      </div>
      </div>
    </div>
  );
}
