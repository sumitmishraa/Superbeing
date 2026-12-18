"use client";

/**
 * /universe (v10 Care): the tools hub. A bento of the tools most people come for, then every tool in
 * five groups ("worlds") behind tabs. Live 3D capsule only where useTier() allows it; everyone else
 * gets the SVG twin with the same links. Every world and tool is plain HTML, so nothing depends on 3D.
 */

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState } from "react";
import { WORLDS, WORLD_BY_ID, type Tool, type WorldId } from "@/data/universe";
import { HUB as T } from "@/data/copy/tools";
import { Care, CareHead, NextStep } from "@/components/care";
import { is3D, useTier, type Tier } from "@/lib/quality";
import { track } from "@/lib/analytics";
import { CapsuleMap } from "./CapsuleMap";
import { ToolList } from "./ToolList";

const Capsule3D = dynamic(
  async () => {
    const [{ Stage }, { UniverseCapsule }] = await Promise.all([import("@/three/Stage"), import("@/three/Universe")]);
    return function Capsule3DInner({ tier, active, onSelect }: { tier: Tier; active: WorldId | null; onSelect: (id: WorldId) => void }) {
      return (
        <Stage tier={tier} className="absolute inset-0" camera={{ position: [0, 0.1, 2.3], fov: 36 }} label="An open capsule with five coloured beads, one for each world. Choose a bead, or use the list of worlds beside it.">
          <UniverseCapsule tier={tier} active={active} onSelect={onSelect} />
        </Stage>
      );
    };
  },
  { ssr: false, loading: () => <CapsuleMap /> },
);

const TOOL_BY_HREF: Record<string, Tool> = Object.fromEntries(WORLDS.flatMap((w) => w.tools).map((t) => [t.href, t]));
const img = (href: string) => TOOL_BY_HREF[href].image!;

function Photo({ href, className = "", sizes }: { href: string; className?: string; sizes: string }) {
  const i = img(href);
  return <Image src={i.src} alt={i.alt} fill sizes={sizes} className={`c-zoom ${i.contain ? "object-contain p-6" : "object-cover"} ${className}`} />;
}

const FOCUS = "outline-offset-2 focus-visible:outline-2 focus-visible:outline-charcoal";

type LeadHref = keyof typeof T.large;

/** One structure for every lead card: photo on top, title, one line, one button. Only the lead is navy. */
function LeadCard({ href, deep = false }: { href: LeadHref; deep?: boolean }) {
  const c = T.large[href];
  return (
    <Link href={href} className={`c-press ${deep ? "c-deep" : "c-raised"} group flex h-full flex-col overflow-hidden ${FOCUS}`}>
      <span className="relative block aspect-[16/10] min-h-[200px] flex-1 overflow-hidden">
        <Photo href={href} sizes="(min-width: 1024px) 40vw, 100vw" />
      </span>
      <span className="grid justify-items-start gap-1.5 p-6 md:p-7">
        <span className="c-h3">{c.title}</span>
        <span className="c-text">{c.text}</span>
        <span className={`btn ${deep ? "btn-light" : "btn-dark"} mt-3`}>{c.cta}</span>
      </span>
    </Link>
  );
}

function Bento() {
  const M = T.medium;
  return (
    <section className="wrap" aria-label="Main tools">
      <ul className="grid gap-4 lg:grid-cols-12">
        <li className="lg:col-span-7">
          <LeadCard href="/get-me-sorted" deep />
        </li>
        <li className="lg:col-span-5">
          <LeadCard href="/food-check" />
        </li>
        <li className="lg:col-span-5">
          <LeadCard href="/my-space" />
        </li>
        <li className="lg:col-span-7">
          <ul className="grid h-full gap-4 sm:grid-cols-2">
            {(Object.keys(M) as (keyof typeof M)[]).map((href) => (
              <li key={href}>
                <Link href={href} className={`c-press c-field group flex h-full items-center gap-4 p-4 ${FOCUS}`}>
                  <span className="c-media relative block size-24 shrink-0 !bg-off sm:size-28">
                    <Photo href={href} sizes="120px" />
                  </span>
                  <span className="grid gap-1">
                    <span className="c-h3 group-hover:underline">{M[href].title}</span>
                    <span className="c-text !text-[0.9375rem]">{M[href].text}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </li>
      </ul>
    </section>
  );
}

function Browse() {
  const tier = useTier();
  const router = useRouter();
  const base = useId();
  const [sel, setSel] = useState<WorldId>("body");
  const [active, setActive] = useState<WorldId | null>(null);
  const live = is3D(tier);
  const go = (id: WorldId) => {
    setActive(id);
    track("universe_world", { world: id, via: "3d" });
    router.push(`/universe/${id}`);
  };
  const onKey = (e: React.KeyboardEvent<HTMLButtonElement>, i: number) => {
    const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const j = (i + d + WORLDS.length) % WORLDS.length;
    setSel(WORLDS[j].id);
    (e.currentTarget.parentElement?.children[j] as HTMLElement | undefined)?.focus();
  };
  return (
    <section className="wrap section-tight" aria-labelledby="browse-h">
      <div className="c-field grid gap-8 p-6 md:p-10 lg:grid-cols-12 lg:gap-x-12">
        <div className="flex flex-col justify-center lg:col-span-5">
          <CareHead id="browse-h" title={T.browse.title} lead={T.browse.lead} />
          <p className="c-note mt-3">{T.browse.capsule}</p>
        </div>
        <div className="relative aspect-[16/8] w-full lg:col-span-7" data-decor>
          {live ? <Capsule3D tier={tier} active={active} onSelect={go} /> : <div className="absolute inset-0 flex items-center"><CapsuleMap /></div>}
        </div>
        <div className="lg:col-span-12">
          <div role="tablist" aria-label={T.browse.tabs} className="flex flex-wrap gap-2">
            {WORLDS.map((w, i) => (
              <button
                key={w.id}
                type="button"
                role="tab"
                id={`${base}-t-${w.id}`}
                aria-selected={sel === w.id}
                aria-controls={`${base}-p-${w.id}`}
                tabIndex={sel === w.id ? 0 : -1}
                className="c-chip t-tab"
                onClick={() => setSel(w.id)}
                onKeyDown={(e) => onKey(e, i)}
              >
                <span aria-hidden data-decor className="size-2.5 rounded-full" style={{ background: w.colour }} />
                {w.name}
              </button>
            ))}
          </div>
          {WORLDS.map((w) => (
            <div key={w.id} role="tabpanel" id={`${base}-p-${w.id}`} aria-labelledby={`${base}-t-${w.id}`} hidden={sel !== w.id} className="mt-6">
              <h3 className="c-h3">{WORLD_BY_ID[w.id].title}</h3>
              <p className="c-text mt-1.5 max-w-[56ch]">{w.lead}</p>
              <div className="mt-5">
                <ToolList tools={w.tools} colour={w.colour} compact />
              </div>
              <Link href={`/universe/${w.id}`} className="c-link mt-5 inline-block" onClick={() => track("universe_world", { world: w.id, via: "list" })}>
                {T.browse.openWorld(w.name)}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function UniverseHub() {
  return (
    <Care>
      <header className="wrap grid items-end gap-5 pt-6 pb-8 md:pt-10 lg:grid-cols-12 lg:gap-10 lg:pb-10" aria-labelledby="universe-h">
        <h1 id="universe-h" className="c-display max-w-[16ch] lg:col-span-7" data-split>
          {T.title}
        </h1>
        <div className="lg:col-span-5" data-rise>
          <p className="c-lead">{T.lead}</p>
        </div>
      </header>
      <Bento />
      <Browse />
      <NextStep title={T.next.title} text={T.next.text} href="/shop" cta={T.next.cta} image={T.next.image} secondary={T.next.secondary} />
    </Care>
  );
}
