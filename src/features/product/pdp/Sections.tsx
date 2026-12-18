"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { doseCount, formatINR, type Product } from "@/data/products";
import { CAPSULE_SLUGS } from "@/data/capsules";
import {
  ROUTINE_OFF,
  routineFor,
  routinePrice,
  routineProducts,
} from "@/data/routines";
import { DISCLAIMER } from "@/lib/compliance";
import {
  doseFor,
  heldPhoto,
  ingredientImage,
  packAlt,
  packSrc,
  plinthSrc,
} from "@/lib/media";
import { CapsuleArt } from "@/components/sb/CapsuleDiagram";
import { VegMark } from "@/components/ui";
import { CareHead, Reveal, Slip } from "@/components/care";
import { RoutineAddButton } from "@/features/routines/RoutineAddButton";
import { PDP } from "@/data/copy/pdp";
import { DoseLabel } from "../DoseLabel";
import { groupFor, safeDifference, safeGroups } from "./helpers";
import { sceneSrc } from "../Gallery";

/* ───────── Safety (shown once, always visible) ───────── */

/** Veg mark, allergens, front-of-pack warning and safety lines. Always shown, live or not. */
export function SafetyNote({ p }: { p: Product }) {
  return (
    <div
      className="c-field space-y-2 p-5 text-[1rem] leading-snug text-[var(--c-ink)]"
      role="note"
      aria-label="Safety and allergens"
    >
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
        <VegMark diet={p.diet} className="[&_span]:!text-[1rem]" />
        <span>
          {p.allergens.length > 0
            ? PDP.label.allergenLine(p.allergens.join(", "))
            : PDP.label.none}
        </span>
      </div>
      {p.frontOfPackNote && (
        <p className="font-semibold">{p.frontOfPackNote}.</p>
      )}
      {p.status === "live" && p.safety.map((s) => <p key={s}>{s}</p>)}
      <p className="c-note">{PDP.label.plain}</p>
    </div>
  );
}

/* ───────── Sticky in-page tabs with scroll-spy ───────── */

export function TabBar() {
  const [active, setActive] = useState<string>(PDP.tabs[0].id);

  useEffect(() => {
    const els = PDP.tabs
      .map((t) => document.getElementById(t.id))
      .filter((e): e is HTMLElement => !!e);
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "-30% 0px -60% 0px", threshold: [0, 0.01, 0.25, 0.5, 1] },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, []);

  const go = (id: string) => (e: React.MouseEvent) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    setActive(id);
    history.replaceState(null, "", `#${id}`);
  };

  return (
    <nav
      aria-label={PDP.tabsLabel}
      className="pdp-tabs sticky top-[var(--sticky-top,var(--header-h))] z-30 bg-[var(--c-ground)] py-2.5"
    >
      <div className="wrap no-scrollbar flex gap-2 overflow-x-auto">
        {PDP.tabs.map((t) => (
          <a
            key={t.id}
            href={`#${t.id}`}
            onClick={go(t.id)}
            aria-current={active === t.id ? "true" : undefined}
            className="c-chip flex-none whitespace-nowrap"
            data-optional={t.id === "overview" ? "" : undefined}
          >
            {t.label}
          </a>
        ))}
      </div>
    </nav>
  );
}

/* ───────── Overview ───────── */

export function Overview({ p }: { p: Product }) {
  const diff = safeDifference(p);
  const hasScene = CAPSULE_SLUGS.has(p.slug);
  return (
    <section
      id="overview"
      className="wrap section-tight"
      aria-labelledby="ov-h"
      data-optional
    >
      <div
        className={`grid grid-cols-1 items-start gap-8 lg:gap-14 ${hasScene ? "lg:grid-cols-12" : ""}`}
      >
        <div className={hasScene ? "lg:col-span-7" : ""}>
          <CareHead id="ov-h" title={PDP.overview.title} />
          <div className="c-field mt-8 p-6 md:p-9" data-rise>
            <h3 className="c-h3">{PDP.overview.madeFor}</h3>
            <p className="c-lead mt-2 max-w-[48ch] !text-[var(--c-ink)]">
              {p.forWho}
            </p>
            <h3 className="c-h3 mt-7">{PDP.overview.supports}</h3>
            <ul className="c-text mt-2 max-w-[56ch] list-disc space-y-1 pl-5">
              {p.claims.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
            {diff && (
              <>
                <h3 className="c-h3 mt-7">{PDP.overview.different}</h3>
                <p className="c-text mt-2 max-w-[56ch]">{diff}</p>
              </>
            )}
          </div>
        </div>
        {hasScene && (
          <div className="lg:col-span-5 lg:sticky lg:top-[calc(var(--sticky-top,76px)+4.5rem)]">
            <div className="c-media relative aspect-[4/5]" data-reveal="clip">
              <Image
                src={sceneSrc(p)}
                alt={PDP.gallery.sceneAlt(p.name)}
                fill
                sizes="(min-width:1024px) 40vw, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        )}
      </div>
    </section>
  );
}

/** The routine pair as one calm offer (the shared RoutineCard keeps its look in the cart). */
export function RoutineBlock({ p }: { p: Product }) {
  const r = routineFor(p.slug);
  if (!r) return null;
  const items = routineProducts(r);
  const { mrp, price, saves } = routinePrice(r);
  return (
    <section
      className="wrap pb-12 md:pb-16"
      aria-labelledby="rt-h"
      data-optional
    >
      <div className="c-field grid grid-cols-1 items-center gap-6 p-6 md:grid-cols-12 md:gap-10 md:p-9">
        <div className="md:col-span-5">
          <h2 id="rt-h" className="c-h2 max-w-[16ch]">
            {PDP.routine.title}
          </h2>
          <p className="c-lead mt-3">{PDP.routine.lead}</p>
          <p className="c-num mt-5 flex flex-wrap items-baseline gap-x-3 text-[var(--c-ink)]">
            <strong className="font-display text-[2rem] leading-none font-semibold">
              {formatINR(price)}
            </strong>
            <span className="text-[1.0625rem] text-[var(--c-soft)] line-through">
              {formatINR(mrp)}
            </span>
            <span className="font-semibold text-save">
              {PDP.routine.off(Math.round(ROUTINE_OFF * 100))},{" "}
              {formatINR(saves)}
            </span>
          </p>
          <div className="mt-5">
            <RoutineAddButton routine={r} source="pdp" className="btn-dark" />
          </div>
          <p className="c-note mt-3 max-w-[44ch]">{PDP.routine.note}</p>
        </div>
        <ul className="grid grid-cols-2 gap-3 md:col-span-7">
          {items.map((x) => {
            const here = x.slug === p.slug;
            return (
              <li key={x.slug}>
                <Link
                  href={`/products/${x.slug}`}
                  className="c-press block"
                  aria-label={`${x.name}${here ? ", this one" : ""}`}
                >
                  <span className="c-media block aspect-square">
                    <Image
                      src={plinthSrc(x)}
                      alt={packAlt(x)}
                      fill
                      sizes="(min-width:768px) 22vw, 44vw"
                      className="c-zoom object-cover"
                    />
                  </span>
                  <span className="mt-2 block font-semibold text-[var(--c-ink)]">
                    {x.name}
                  </span>
                  <span className="c-note c-num">
                    {here ? PDP.routine.thisOne : PDP.routine.pairsWith} ·{" "}
                    {formatINR(x.price)}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ───────── What's inside ───────── */

function IngredientCard({ p, name }: { p: Product; name: string }) {
  const [open, setOpen] = useState(false);
  const dose = doseFor(p, name);
  const group = groupFor(p, name);
  return (
    <li
      className={`${open ? "c-deep" : "c-field"} transition-colors duration-200`}
    >
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="flex min-h-[4.5rem] w-full items-center gap-4 rounded-[var(--c-r)] p-3 text-left"
      >
        <span className="c-media relative size-14 flex-none !bg-[var(--c-raised)]">
          <Image
            src={ingredientImage(name)}
            alt=""
            fill
            sizes="56px"
            className="object-contain p-1.5"
          />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-semibold">{name}</span>
          {dose && (
            <span className="c-num block text-[1.0625rem]">
              {dose}{" "}
              <span className="text-[0.875rem] opacity-80">
                {PDP.inside.perServe}
              </span>
            </span>
          )}
        </span>
        <span
          aria-hidden
          className={`size-2.5 flex-none rotate-45 border-r-2 border-b-2 transition-transform ${open ? "-rotate-[135deg]" : ""}`}
        />
      </button>
      {open && (
        <p className="c-enter px-4 pb-4 text-[1rem]">
          {group ? `${PDP.inside.group} ${group.toLowerCase()}. ` : ""}
          {dose
            ? `${dose} ${PDP.inside.perServe}, as printed on the label.`
            : PDP.label.full}
        </p>
      )}
    </li>
  );
}

export function Inside({ p }: { p: Product }) {
  const groups = p.capsule ? safeGroups(p) : [];
  const beads = groups.filter((g) => g.kind === "bead").length;
  const keys = p.keyIngredients.slice(0, 6);
  return (
    <section id="inside" className="wrap section-tight" aria-labelledby="in-h">
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-5">
          <h2 id="in-h" className="c-h2 max-w-[20ch]" data-split>
            {PDP.inside.title(doseCount(p))}
          </h2>
          <p className="c-lead mt-4">{PDP.inside.lead}</p>
          <p className="mt-5">
            <a href="#label" className="c-link">
              {PDP.inside.every}
            </a>
          </p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
          {keys.map((k) => (
            <IngredientCard key={k} p={p} name={k} />
          ))}
        </ul>
      </div>

      {groups.length > 0 && (
        <div className="mt-8" data-optional>
          <Reveal summary={PDP.inside.built} id="capsule">
            <div className="grid grid-cols-1 items-center gap-6 pt-2 lg:grid-cols-2">
              <div className="c-raised p-4" data-decor>
                <CapsuleArt
                  groups={groups}
                  seed={p.slug}
                  title={PDP.inside.capsuleTitle(
                    p.name.replace("™", ""),
                    beads,
                  )}
                  className="h-auto w-full"
                />
              </div>
              <div>
                <p className="c-text">{PDP.inside.builtLead}</p>
                <p className="c-h3 mt-4">{PDP.inside.beadsLine(beads)}</p>
                <ul className="mt-4 grid gap-2">
                  {groups.map((g) => (
                    <li key={g.key} className="c-raised p-4">
                      <p className="font-semibold text-[var(--c-ink)]">
                        {g.kind === "powder" ? PDP.inside.powder : g.name}
                      </p>
                      <p className="c-text mt-1">
                        {g.actives
                          .map((a) => (a.dose ? `${a.name} ${a.dose}` : a.name))
                          .join(", ")}
                        {g.actives.some((a) => a.shared)
                          ? `. ${PDP.inside.split}.`
                          : ""}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        </div>
      )}
    </section>
  );
}

/* ───────── How to take ───────── */

export function HowToTake({ p }: { p: Product }) {
  const held = heldPhoto(p);
  const steps = [
    { title: PDP.take.steps[0].title, text: p.howToTake },
    { title: PDP.take.steps[1].title, text: `${p.serve}.` },
    {
      title: PDP.take.steps[2].title,
      text: PDP.take.lasts(p.days, p.packCount),
    },
  ];
  return (
    <section id="take" className="wrap section-tight" aria-labelledby="tk-h">
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
        {held && (
          <div className="lg:col-span-5" data-optional>
            <div
              className="c-media relative aspect-[4/3] lg:aspect-[4/5]"
              data-reveal="clip"
              data-decor
            >
              <Image
                src={held.src}
                alt={held.alt}
                fill
                sizes="(min-width:1024px) 40vw, 100vw"
                className="object-cover object-[50%_30%]"
              />
            </div>
          </div>
        )}
        <div className={held ? "lg:col-span-7" : "lg:col-span-12"}>
          <CareHead id="tk-h" title={PDP.take.title} />
          <div className="c-field mt-7 p-3 sm:p-4">
            <Slip label={PDP.take.title}>
              {steps.map((s) => (
                <div key={s.title} className="pdp-step">
                  <h3 className="c-h3">{s.title}</h3>
                  <p className="c-text">{s.text}</p>
                </div>
              ))}
            </Slip>
          </div>
          <p className="c-lead mt-6">{PDP.take.judge}</p>
        </div>
      </div>
    </section>
  );
}

/* ───────── Label and safety ───────── */

export function LabelSafety({ p }: { p: Product }) {
  const L = PDP.label;
  const notes = [
    ...(p.frontOfPackNote ? [`${p.frontOfPackNote}.`] : []),
    ...(p.status === "live" ? p.safety : []),
  ];
  return (
    <section id="label" className="wrap section-tight" aria-labelledby="lb-h">
      <CareHead id="lb-h" title={L.title} lead={L.lead} />
      <div
        className="c-field mt-8 grid gap-6 p-6 md:p-8"
        role="note"
        aria-label="Safety and allergens"
      >
        <div className="pdp-label-row">
          <h3 className="c-h3">{L.diet}</h3>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[1rem] text-[var(--c-ink)]">
            <VegMark diet={p.diet} className="[&_span]:!text-[1rem]" />
            <span>
              {p.allergens.length > 0
                ? L.allergenLine(p.allergens.join(", "))
                : L.none}
            </span>
          </div>
        </div>
        {notes.length > 0 && (
          <div className="pdp-label-row">
            <h3 className="c-h3">{L.notes}</h3>
            <ul className="space-y-1.5 text-[1rem] text-[var(--c-ink)]">
              {notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </div>
        )}
        <div className="pdp-label-row">
          <h3 className="c-h3">{L.daily}</h3>
          <p className="text-[1rem] text-[var(--c-ink)]">{L.plain}</p>
        </div>
      </div>
      <div className="c-deep mt-3 p-6 md:p-7">
        <p className="c-text max-w-[80ch] !text-[1rem]">{DISCLAIMER}</p>
      </div>
      <Reveal summary={L.full} className="mt-3">
        <DoseLabel product={p} />
      </Reveal>
    </section>
  );
}

/* ───────── FAQ ───────── */

export function Faq({
  p,
  children,
}: {
  p: Product;
  children: React.ReactNode;
}) {
  const items = [
    { q: PDP.faq.meds, a: PDP.faq.medsA },
    { q: PDP.faq.notice, a: PDP.faq.noticeA },
    { q: PDP.faq.returns, a: PDP.faq.returnsA },
    { q: PDP.faq.monthly, a: PDP.faq.monthlyA },
    { q: PDP.faq.codQ, a: PDP.faq.codA },
  ];
  return (
    <section id="faq" className="wrap section-tight" aria-labelledby="fq-h">
      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-14">
        <CareHead id="fq-h" title={PDP.faq.title} className="lg:col-span-4" />
        <div className="grid gap-2.5 lg:col-span-8">
          {items.map((i) => (
            <Reveal key={i.q} summary={i.q}>
              <p className="c-text max-w-[60ch]">{i.a}</p>
            </Reveal>
          ))}
          <Reveal summary={PDP.faq.check} id={`check-${p.slug}`}>
            {children}
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ───────── Look closer band ───────── */

export function LookBand({ p }: { p: Product }) {
  return (
    <section
      className="wrap pb-12 md:pb-16"
      aria-labelledby="lk-h"
      data-optional
    >
      <div className="c-field grid grid-cols-1 items-center gap-6 overflow-hidden md:grid-cols-2">
        <div className="p-7 md:p-12">
          <h2 id="lk-h" className="c-h2 max-w-[14ch]">
            {PDP.band.title}
          </h2>
          <p className="c-lead mt-3">{PDP.band.text}</p>
          <Link
            href={`/look-closer?p=${p.slug}`}
            className="btn btn-dark mt-6 inline-flex"
          >
            {PDP.band.cta}
          </Link>
        </div>
        <div
          className="c-media relative aspect-[16/10] !rounded-none md:aspect-auto md:min-h-[20rem] md:h-full"
          data-decor
        >
          <Image
            src={packSrc(p, "macro")}
            alt={packAlt(p, "macro")}
            fill
            sizes="(min-width:768px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
