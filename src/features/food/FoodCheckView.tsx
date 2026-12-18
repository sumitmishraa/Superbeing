"use client";

/**
 * Protein and Fibre Check (v10 Care). A normal Indian day, measured against ICMR-NIN protein numbers and
 * a fibre reference, with food (never a product) to close any gap. Values per 100 g come from IFCT 2017;
 * the raw weight of each portion is our own estimate and is said so on the page. Nothing leaves the
 * browser. The last result of the shopper's own day is kept on this device under `sb-food-last`.
 */

import Fuse from "fuse.js";
import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { FOODS, FOOD_BY_ID, FOOD_SOURCE, GROUP_LABEL, type FoodGroup } from "@/data/foods";
import { closeGap, clampQty, fitsDiet, plateTotals, verdict, SAMPLE_DAY, TARGET_SOURCES, type Diet, type PlateItem, type Suggestion } from "@/engines/food";
import { toolCrumbs } from "@/data/universe";
import { Care, NextStep, Reveal, RingMeter, ToolHero } from "@/components/care";
import { SampleBadge } from "@/components/sb/Kit";
import { track } from "@/lib/analytics";
import { FOOD_ABOUT as ABOUT, FOOD_DAY as DAY, FOOD_GAP as GAP, FOOD_HERO as HERO, FOOD_LINK as LINK, FOOD_NEXT as NEXT, FOOD_PICK as PICK, FOOD_RESULT as RESULT, FOOD_SOURCES as SRC } from "@/data/copy/food";

const DIETS = Object.keys(ABOUT.dietOptions) as Diet[];
const GROUPS = Object.keys(GROUP_LABEL) as FoodGroup[];
const LAST_KEY = "sb-food-last";
const SHOWN = 8;

const clampWeight = (n: number) => Math.max(30, Math.min(150, n || 60));

function resultLine(have: boolean, pGap: number, fGap: number) {
  if (!have) return RESULT.line.empty;
  if (pGap <= 0 && fGap <= 0) return RESULT.line.both;
  if (pGap <= 0) return RESULT.line.fibreOnly(fGap);
  if (fGap <= 0) return RESULT.line.proteinOnly(pGap);
  return RESULT.line.neither(pGap, fGap);
}

/** Searchable food picker: a combobox with group chips. Chips and options only fill the day; nothing submits. */
function FoodPicker({ items, diet, onAdd }: { items: PlateItem[]; diet: Diet; onAdd: (id: string) => void }) {
  const uid = useId();
  const listId = `${uid}-list`;
  const wrap = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<FoodGroup | "all">("all");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [said, setSaid] = useState("");

  const fuse = useMemo(() => new Fuse(FOODS, { keys: ["name", "id"], threshold: 0.35, ignoreLocation: true }), []);
  const options = useMemo(() => {
    const q = query.trim();
    const base = q ? fuse.search(q).map((r) => r.item) : FOODS;
    return base.filter((f) => fitsDiet(f, diet) && (group === "all" || f.group === group) && !items.some((i) => i.id === f.id));
  }, [query, group, diet, items, fuse]);
  const shown = options.slice(0, SHOWN);
  const safeActive = Math.min(active, Math.max(0, shown.length - 1));
  const showList = open;

  const pick = (id: string) => {
    onAdd(id);
    setSaid(PICK.added(FOOD_BY_ID[id].name));
    setQuery("");
    setActive(0);
  };

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((safeActive + 1) % Math.max(1, shown.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      setActive((safeActive - 1 + shown.length) % Math.max(1, shown.length));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (shown[safeActive]) pick(shown[safeActive].id);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  return (
    <div
      ref={wrap}
      onBlur={(e) => {
        if (!wrap.current?.contains(e.relatedTarget as Node | null)) setOpen(false);
      }}
    >
      <label htmlFor={`${uid}-input`} className="c-h3 block">
        {PICK.title}
      </label>
      <input
        id={`${uid}-input`}
        type="text"
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showList && shown[safeActive] ? `${uid}-o-${shown[safeActive].id}` : undefined}
        aria-label={PICK.label}
        autoComplete="off"
        className="c-input mt-3"
        placeholder={PICK.placeholder}
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setActive(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKey}
      />
      <div role="group" aria-label={PICK.groupsLabel} className="mt-3 flex flex-wrap gap-2">
        {(["all", ...GROUPS] as const).map((g) => (
          <button
            key={g}
            type="button"
            className="c-chip"
            aria-pressed={group === g}
            onClick={() => {
              setGroup(g);
              setActive(0);
              setOpen(true);
            }}
          >
            {g === "all" ? PICK.all : GROUP_LABEL[g]}
          </button>
        ))}
      </div>
      <ul id={listId} role="listbox" aria-label={PICK.title} hidden={!showList} className="f-list c-field mt-3">
        {shown.map((f, i) => (
          <li
            key={f.id}
            id={`${uid}-o-${f.id}`}
            role="option"
            aria-selected={i === safeActive}
            className="f-opt"
            onMouseDown={(e) => e.preventDefault()}
            onMouseEnter={() => setActive(i)}
            onClick={() => pick(f.id)}
          >
            <span className="min-w-0">
              <span className="block font-semibold text-charcoal">{f.name}</span>
              <span className="c-note block">{f.portion}</span>
            </span>
            <span aria-hidden className="f-plus">
              +
            </span>
          </li>
        ))}
        {shown.length === 0 && <li className="c-text px-4 py-3">{PICK.none}</li>}
        {options.length > SHOWN && <li className="c-note px-4 py-2">{PICK.more(options.length - SHOWN)}</li>}
      </ul>
      <p className="sr-only" role="status" aria-live="polite">
        {showList ? `${PICK.results(shown.length)}${options.length > shown.length ? `, ${PICK.more(options.length - shown.length)}` : ""}. ${said}` : said}
      </p>
    </div>
  );
}

function GapCard({ s, kind, onAdd }: { s: Suggestion; kind: "protein" | "fibre"; onAdd: () => void }) {
  return (
    <li className="c-raised flex flex-col gap-3 p-5">
      <p className="c-display f-big c-num" aria-label={GAP.adds(Math.round(s.adds), kind)}>
        +{Math.round(s.adds)}
        <span className="c-note ml-2 align-baseline text-[1rem] tracking-normal">{GAP.unit(kind)}</span>
      </p>
      <div>
        <h4 className="c-h3">{s.food.name}</h4>
        <p className="c-note mt-1">
          {GAP.times(s.qty)} · {s.food.portion}
        </p>
      </div>
      <button type="button" className="btn btn-off btn-sm mt-auto self-start" onClick={onAdd} aria-label={GAP.addLabel(s.qty, s.food.name)}>
        {GAP.add}
      </button>
    </li>
  );
}

export function FoodCheckView() {
  const [items, setItems] = useState<PlateItem[]>(SAMPLE_DAY);
  const [example, setExample] = useState(true);
  const [weightText, setWeightText] = useState("60");
  const [diet, setDiet] = useState<Diet>("veg");
  const [cereal, setCereal] = useState(false);

  const weight = clampWeight(Number(weightText));
  const v = useMemo(() => verdict(items, weight, cereal), [items, weight, cereal]);
  const lines = useMemo(() => plateTotals(items).lines, [items]);
  const proteinFix = useMemo(() => closeGap("protein", v.protein.gap, diet), [v.protein.gap, diet]);
  const fibreFix = useMemo(() => closeGap("fibre", v.fibre.gap, diet), [v.fibre.gap, diet]);

  // Keep the last result of the shopper's own day on this device (My space reads it). Never the example.
  useEffect(() => {
    if (example || lines.length === 0) return;
    try {
      localStorage.setItem(
        LAST_KEY,
        JSON.stringify({ protein: v.protein.have, proteinTarget: v.protein.target, fibre: v.fibre.have, fibreTarget: v.fibre.target, at: new Date().toISOString() }),
      );
    } catch {
      /* storage may be unavailable; the page still works */
    }
  }, [example, lines.length, v.protein.have, v.protein.target, v.fibre.have, v.fibre.target]);

  const setQty = (id: string, qty: number) => {
    setItems((xs) => (qty <= 0 ? xs.filter((x) => x.id !== id) : xs.map((x) => (x.id === id ? { ...x, qty: clampQty(qty) } : x))));
  };
  const add = (id: string, qty = 1) => {
    if (!FOOD_BY_ID[id]) return;
    // The example day is never mixed with the shopper's own foods: their day starts with what they pick.
    const base = example ? [] : null;
    setExample(false);
    setItems((cur) => {
      const xs = base ?? cur;
      return xs.some((x) => x.id === id) ? xs.map((x) => (x.id === id ? { ...x, qty: clampQty(x.qty + qty) } : x)) : [...xs, { id, qty: clampQty(qty) }];
    });
    track("food_check_add", { food: id });
  };
  const startOwn = () => {
    setItems([]);
    setExample(false);
  };

  const pGap = Math.round(v.protein.gap);
  const fGap = Math.round(v.fibre.gap);
  const line = resultLine(lines.length > 0, pGap, fGap);

  return (
    <Care>
      <ToolHero title={HERO.title} lead={HERO.lead} image={{ src: "/media/v10/tools/food-check.webp", alt: HERO.imageAlt }} crumbs={toolCrumbs("/food-check", HERO.title)} meta={[...HERO.meta]}>
        <a href="#day" className="btn btn-dark">
          {HERO.cta}
        </a>
      </ToolHero>

      <section id="day" className="wrap section-tight scroll-mt-24" aria-label={DAY.title}>
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-10">
          {/* Result: two big rings that move as the day changes. */}
          <div className="lg:order-2 lg:col-span-5">
            <div className="c-raised p-6 md:p-8 lg:sticky lg:top-24">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="f-tag">{example ? DAY.exampleLabel : DAY.ownLabel}</span>
                  {example && <SampleBadge label={DAY.sample} />}
                </div>
                {example ? (
                  <button type="button" className="btn btn-dark btn-sm" onClick={startOwn}>
                    {DAY.start}
                  </button>
                ) : (
                  lines.length > 0 && (
                    <button type="button" className="c-link" onClick={() => setItems([])}>
                      {DAY.clear}
                    </button>
                  )
                )}
              </div>
              <h2 className="c-h2 mt-5">{RESULT.title}</h2>
              {example && <p className="c-text mt-2">{DAY.exampleNote}</p>}
              <div className="mt-5 grid grid-cols-2 gap-4">
                <RingMeter
                  label={RESULT.protein}
                  value={v.protein.have}
                  target={v.protein.target}
                  unit={RESULT.unit}
                  size={160}
                  tone={v.protein.gap <= 0 && lines.length > 0 ? "save" : "accent"}
                  caption={lines.length === 0 ? " " : v.protein.gap <= 0 ? RESULT.met : RESULT.short(pGap)}
                />
                <RingMeter
                  label={RESULT.fibre}
                  value={v.fibre.have}
                  target={v.fibre.target}
                  unit={RESULT.unit}
                  size={160}
                  tone={v.fibre.gap <= 0 && lines.length > 0 ? "save" : "accent"}
                  caption={lines.length === 0 ? " " : v.fibre.gap <= 0 ? RESULT.met : RESULT.short(fGap)}
                />
              </div>
              <p className="c-lead mt-6" role="status" aria-live="polite">
                {line}
              </p>
              {v.notes.length > 0 && (
                <Reveal summary={RESULT.notesSummary} className="mt-4">
                  <ul className="space-y-2">
                    {v.notes.map((n) => (
                      <li key={n} className="c-text">
                        {n}
                      </li>
                    ))}
                  </ul>
                </Reveal>
              )}
            </div>
          </div>

          {/* The day: what you ate, and how to add more. */}
          <div className="lg:order-1 lg:col-span-7">
            <h2 className="c-h2" data-split>
              {DAY.title}
            </h2>
            <p className="c-note mt-2">{DAY.privacy}</p>

            <ul className="mt-6 grid gap-2" aria-label={DAY.listLabel}>
              {lines.map((l) => (
                <li key={l.food.id} className="c-field f-line">
                  <span className="min-w-0">
                    <span className="block font-semibold text-charcoal">{l.food.name}</span>
                    <span className="c-note block">
                      {l.food.portion} · {l.protein} g protein · {l.fibre} g fibre
                    </span>
                  </span>
                  <span className="f-step" role="group" aria-label={DAY.portionsOf(l.food.name)}>
                    <button type="button" onClick={() => setQty(l.food.id, l.qty - 0.5)} aria-label={l.qty <= 0.5 ? DAY.remove(l.food.name) : DAY.less(l.food.name)}>
                      <span aria-hidden>−</span>
                    </button>
                    <output className="c-num" aria-live="polite">
                      {l.qty}
                    </output>
                    <button type="button" onClick={() => setQty(l.food.id, l.qty + 0.5)} aria-label={DAY.more(l.food.name)} disabled={l.qty >= 6}>
                      <span aria-hidden>+</span>
                    </button>
                  </span>
                </li>
              ))}
              {lines.length === 0 && <li className="c-field c-text p-5">{DAY.empty}</li>}
            </ul>

            <div className="mt-8">
              <FoodPicker items={items} diet={diet} onAdd={(id) => add(id)} />
            </div>

            <Reveal summary={ABOUT.summary} className="mt-8">
              <div className="grid gap-6">
                <label className="block">
                  <span className="c-h3 block">{ABOUT.weight}</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={30}
                    max={150}
                    className="c-input mt-2 max-w-[10rem]"
                    value={weightText}
                    onChange={(e) => setWeightText(e.target.value)}
                    onBlur={() => setWeightText(String(clampWeight(Number(weightText))))}
                  />
                </label>
                <div role="group" aria-label={ABOUT.diet}>
                  <p className="c-h3">{ABOUT.diet}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {DIETS.map((d) => (
                      <button key={d} type="button" className="c-chip" aria-pressed={diet === d} onClick={() => setDiet(d)}>
                        {ABOUT.dietOptions[d]}
                      </button>
                    ))}
                  </div>
                </div>
                <label className="c-choice">
                  <input type="checkbox" className="sr-only" checked={cereal} onChange={(e) => setCereal(e.target.checked)} />
                  <span aria-hidden className="c-tick" />
                  <span>
                    <span className="c-text block font-semibold">{ABOUT.cereal}</span>
                    <span className="c-note block">{ABOUT.cerealNote}</span>
                  </span>
                </label>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {(proteinFix.length > 0 || fibreFix.length > 0) && (
        <section className="wrap section-tight" aria-labelledby="gap-title">
          <div className="c-field p-6 md:p-10">
            <h2 id="gap-title" className="c-h2 max-w-[22ch]" data-split>
              {GAP.title}
            </h2>
            <p className="c-lead mt-3">{GAP.lead}</p>
            <div className={proteinFix.length > 0 && fibreFix.length > 0 ? "lg:grid lg:grid-cols-2 lg:gap-12" : ""}>
            {([["protein", GAP.forProtein, proteinFix], ["fibre", GAP.forFibre, fibreFix]] as const).map(([k, label, fix]) =>
              fix.length ? (
                <div key={k} className="mt-8">
                  <h3 className="c-h3">{label}</h3>
                  <ul className={proteinFix.length > 0 && fibreFix.length > 0 ? "mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2" : "mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"}>
                    {fix.map((s) => (
                      <GapCard key={s.food.id} s={s} kind={k} onAdd={() => add(s.food.id, s.qty)} />
                    ))}
                  </ul>
                </div>
              ) : null,
            )}
            </div>
          </div>
        </section>
      )}

      <section className="wrap section-tight" aria-label={SRC.summary}>
        <Reveal summary={SRC.summary}>
          <ul className="list-disc space-y-2 pl-5">
            <li className="c-text">
              {SRC.protein}{" "}
              <a className="c-link" href={TARGET_SOURCES.protein.href} rel="noopener" target="_blank">
                {TARGET_SOURCES.protein.label}
              </a>
              .
            </li>
            <li className="c-text">
              {SRC.fibre}{" "}
              <a className="c-link" href={TARGET_SOURCES.fibre.href} rel="noopener" target="_blank">
                {TARGET_SOURCES.fibre.label}
              </a>
              . {SRC.fibreNote}
            </li>
            <li className="c-text">
              {SRC.values}{" "}
              <a className="c-link" href={FOOD_SOURCE.href} rel="noopener" target="_blank">
                {FOOD_SOURCE.label}
              </a>
              .
            </li>
            <li className="c-text">{SRC.estimate}</li>
            <li className="c-text">
              {SRC.guidelines}{" "}
              <a className="c-link" href={TARGET_SOURCES.guidelines.href} rel="noopener" target="_blank">
                {TARGET_SOURCES.guidelines.label}
              </a>
              . {SRC.caution}
            </li>
          </ul>
        </Reveal>
        <p className="c-text mt-6">
          <Link href={LINK.href} className="c-link">
            {LINK.label}
          </Link>
        </p>
      </section>

      <NextStep
        title={NEXT.title}
        text={NEXT.text}
        href="/super-play"
        cta={NEXT.cta}
        image={{ src: "/media/v10/tools/super-play.webp", alt: NEXT.imageAlt }}
        secondary={{ href: "/food-first", label: NEXT.secondary }}
      />
    </Care>
  );
}
