"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { NEED_BY_ID, formatINR } from "@/data/products";
import { GOAL_BY_ID } from "@/data/truth/goals";
import { doseFor, packAlt, packSrc } from "@/lib/media";
import { perDayLabel, perServe } from "@/lib/pricing";
import { gsap, reduceMotion, useGSAP } from "@/lib/gsap";
import { track } from "@/lib/analytics";
import { AddToCart } from "@/components/ui/AddToCart";
import { RIGS, faceAngle, frameSrc, liveSpots, project, type Model } from "./hotspots";

/**
 * "Start with your body": a real person on a turntable (48 photo frames from a Higgsfield video,
 * drawn on a canvas) inside the navy explorer band. It turns slowly on its own and under your
 * finger; points on the body name an everyday problem. Pick one (on the body, or from the list)
 * and the panel beside it shows the formula made for it, food-first tips and the goal page.
 * "For her / For him" swaps the person and the points. Reduced motion: no auto-turn.
 */

const STEP = 360;
const AUTO_DEG_PER_FRAME = 0.22; // ~27 s per turn at 60 fps

export function HumanExplorer() {
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const dots = useRef(new Map<string, HTMLButtonElement>());
  const frames = useRef(new Map<Model, HTMLImageElement[]>());
  const turn = useRef({ angle: 0, target: 0, dragging: false, hovering: false, visible: false, startX: 0, lastX: 0, moved: 0 });

  const [model, setModel] = useState<Model>("her");
  const [active, setActive] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const activeRef = useRef<string | null>(null);
  useEffect(() => {
    activeRef.current = active;
  }, [active]);

  const rig = RIGS[model];
  const spots = useMemo(() => liveSpots(model), [model]);
  const spot = spots.find((s) => s.id === active) ?? null;

  const load = useCallback((m: Model) => {
    let list = frames.current.get(m);
    if (!list) {
      const r = RIGS[m];
      list = [...Array(r.frames).keys()].map((i) => {
        const img = new window.Image();
        img.decoding = "async";
        img.src = frameSrc(r, i);
        return img;
      });
      frames.current.set(m, list);
    }
    return list;
  }, []);

  // Only spin (and only load frames) once the band is near the viewport.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        turn.current.visible = e.isIntersecting;
        if (e.isIntersecting) {
          load("her");
          load("him");
        }
      },
      { rootMargin: "300px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [load]);

  // Render loop: ease the angle toward its target, draw the matching frame, place the points.
  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const still = reduceMotion();
    let list: HTMLImageElement[] | null = null;
    let drawn = -1;
    let raf = 0;
    const size = () => {
      const r = el.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      el.width = Math.round(r.width * dpr);
      el.height = Math.round(r.height * dpr);
      drawn = -1;
    };
    const per = STEP / rig.frames;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const t = turn.current;
      if (!t.visible) return;
      list ??= load(model);
      if (!still && !t.dragging && !t.hovering && !activeRef.current && document.visibilityState === "visible") t.target += AUTO_DEG_PER_FRAME;
      t.angle += (t.target - t.angle) * (still ? 1 : 0.14);
      const i = ((Math.round(t.angle / per) % rig.frames) + rig.frames) % rig.frames;
      const img = list[i];
      if (i !== drawn && img.complete && img.naturalWidth) {
        const s = Math.max(el.width / img.naturalWidth, el.height / img.naturalHeight);
        const w = img.naturalWidth * s;
        const h = img.naturalHeight * s;
        ctx.drawImage(img, (el.width - w) / 2, (el.height - h) / 2, w, h);
        drawn = i;
        if (el.dataset.ready !== "1") {
          el.dataset.ready = "1";
          setReady(true);
        }
      }
      // Points follow the drawn frame (not the eased angle) so they never slide off the body.
      const shown = i * per;
      for (const s of spots) {
        const dot = dots.current.get(s.id);
        if (!dot) continue;
        const p = project(rig, s, shown);
        const vis = Math.max(0, Math.min(1, (p.facing - 0.05) / 0.35));
        dot.style.left = `${p.x}%`;
        dot.style.top = `${p.y}%`;
        dot.style.opacity = String(vis);
        dot.style.transform = `translate(-50%, -50%) scale(${0.75 + 0.25 * vis})`;
        dot.style.pointerEvents = vis > 0.4 ? "auto" : "none";
        dot.tabIndex = vis > 0.4 ? 0 : -1;
      }
    };
    el.dataset.ready = "";
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [model, rig, spots, load]);

  // Panel content animates in whenever the active point changes.
  useGSAP(
    () => {
      if (reduceMotion()) return;
      gsap.from("[data-panel-in]", { autoAlpha: 0, y: 16, duration: 0.6, stagger: 0.06, ease: "expo.out" });
    },
    { scope: panel, dependencies: [active, model], revertOnUpdate: true },
  );

  // Turn the person so a point faces the camera (shortest way round), then open it.
  const choose = (id: string) => {
    const s = spots.find((x) => x.id === id);
    if (!s) return;
    const t = turn.current;
    const goalAngle = faceAngle(rig, s);
    const cur = ((t.target % STEP) + STEP) % STEP;
    let d = goalAngle - cur;
    if (d > 180) d -= STEP;
    if (d < -180) d += STEP;
    t.target += d;
    setActive(id);
    track("body_zone_tap", { zone: id, model });
  };

  const onDown = (e: React.PointerEvent) => {
    const t = turn.current;
    t.dragging = true;
    t.startX = t.lastX = e.clientX;
    t.moved = 0;
  };
  const onMove = (e: React.PointerEvent) => {
    const t = turn.current;
    if (!t.dragging) return;
    const dx = e.clientX - t.lastX;
    t.lastX = e.clientX;
    t.moved = Math.max(t.moved, Math.abs(e.clientX - t.startX));
    if (t.moved > 6) {
      if (!stage.current?.hasPointerCapture(e.pointerId)) stage.current?.setPointerCapture(e.pointerId);
      const w = stage.current?.clientWidth || 400;
      // Dragging right pulls the front of the body to the right.
      t.target += (dx / w) * 300 * rig.sign;
    }
  };
  const onUp = (e: React.PointerEvent) => {
    turn.current.dragging = false;
    if (stage.current?.hasPointerCapture(e.pointerId)) stage.current.releasePointerCapture(e.pointerId);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.target !== e.currentTarget) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      turn.current.target += (e.key === "ArrowRight" ? 30 : -30) * rig.sign;
    }
  };
  const switchModel = (m: Model) => {
    if (m === model) return;
    setActive(null);
    setReady(false);
    setModel(m);
  };

  const p = spot?.product;
  const goal = spot ? GOAL_BY_ID[spot.goal] : null;
  const lead = p?.keyIngredients[0];
  const leadDose = p && lead ? doseFor(p, lead) : null;

  return (
    <section className="grain bleed overflow-hidden bg-night text-snow" aria-labelledby="body-h" data-sweep>
      <div className="wrap section relative z-[2] grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
        {/* The person on a turntable. */}
        <div className="pt-4 lg:col-span-6 lg:pt-0">
          <div
            ref={stage}
            role="group"
            aria-roledescription="360 degree model"
            aria-label={`${rig.alt}. Drag or use the arrow keys to turn. Points on the body show what each formula is for.`}
            tabIndex={0}
            onKeyDown={onKey}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
            onPointerEnter={() => (turn.current.hovering = true)}
            onPointerLeave={() => {
              turn.current.hovering = false;
              turn.current.dragging = false;
            }}
            className="relative mx-auto aspect-[3/4] w-full max-w-[30rem] cursor-grab touch-pan-y rounded-[2rem] outline-none select-none active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-sky-2 focus-visible:ring-offset-4 focus-visible:ring-offset-night lg:max-w-[34rem] 2xl:max-w-[40rem]"
            style={{ backgroundColor: rig.bg, transition: "background-color .6s" }}
          >
            <div className="absolute inset-0 overflow-hidden rounded-[2rem]">
              <Image key={model} src={frameSrc(rig, 0)} alt="" fill sizes="(min-width: 1536px) 40rem, (min-width: 1024px) 34rem, 92vw" className={`object-cover transition-opacity duration-500 ${ready ? "opacity-0" : "opacity-100"}`} />
              <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />
              <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgb(255_255_255/0.14),transparent_20%,transparent_74%,rgb(2_29_66/0.35))]" />
            </div>

            <div role="radiogroup" aria-label="Show formulas for" className="absolute top-0 left-1/2 z-20 flex -translate-x-1/2 -translate-y-1/2 rounded-full bg-surface p-1 shadow-[var(--shadow-lift)]">
              {(["her", "him"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={model === m}
                  onPointerDown={(e) => e.stopPropagation()}
                  onClick={() => switchModel(m)}
                  className={`rounded-full px-4 py-1.5 text-[0.8125rem] font-semibold transition-colors ${model === m ? "bg-charcoal text-white" : "text-charcoal hover:text-accent"}`}
                >
                  For {m}
                </button>
              ))}
            </div>

            {spots.map((s) => (
              <button
                key={`${model}-${s.id}`}
                ref={(el) => {
                  if (el) dots.current.set(s.id, el);
                  else dots.current.delete(s.id);
                }}
                type="button"
                aria-label={`${s.area}: ${s.problem} See ${s.product.name}`}
                aria-pressed={active === s.id}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={() => setActive((a) => (a === s.id ? null : s.id))}
                className="group absolute z-10 grid size-11 place-items-center opacity-0"
                style={{ left: "50%", top: "50%" }}
              >
                <span aria-hidden className="absolute size-7 animate-ping rounded-full bg-white/60 [animation-duration:2.4s] motion-reduce:animate-none" />
                <span
                  aria-hidden
                  className={`relative grid size-5 place-items-center rounded-full border-2 border-white shadow-[0_2px_10px_rgb(3_40_89/0.45)] transition-transform duration-200 group-hover:scale-125 ${active === s.id ? "scale-125 bg-haldi" : "bg-cobalt"}`}
                >
                  <span className="size-1.5 rounded-full bg-surface" />
                </span>
              </button>
            ))}

            <p aria-hidden className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex items-center justify-center gap-2 text-[0.75rem] font-semibold tracking-[0.12em] text-white uppercase [text-shadow:0_1px_6px_rgb(3_40_89/0.55)]">
              <svg width="18" height="12" viewBox="0 0 18 12" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M5 3 1 6l4 3M13 3l4 3-4 3M1 6h16" />
              </svg>
              Drag to turn · tap a point
            </p>
          </div>
        </div>

        {/* The panel: intro and problem list, or the formula for the chosen point. */}
        <div ref={panel} className="lg:col-span-6" aria-live="polite">
          {!spot || !p ? (
            <div>
              <p data-panel-in className="eyebrow !text-sky-2">
                Start with your body, not our catalogue
              </p>
              <h2 id="body-h" data-panel-in className="mt-4 font-display text-[clamp(2.5rem,1.2rem+4vw,5rem)] leading-[0.92] font-bold tracking-[-0.045em] !text-snow">
                Tap where you want support.
              </h2>
              <p data-panel-in className="lead mt-4 !text-snow/70">
                Turn the person, tap a point, and see the one formula made for that everyday problem, with what food can do first.
              </p>
              <ul className="mt-8 grid gap-2 sm:grid-cols-2" aria-label="Everyday problems">
                {spots.map((s) => (
                  <li key={`${model}-${s.id}`} data-panel-in>
                    <button type="button" onClick={() => choose(s.id)} className="flex w-full items-center gap-3 rounded-2xl bg-white/[0.06] px-3.5 py-3 text-left ring-1 ring-white/10 transition-colors hover:bg-white/[0.12]">
                      <span aria-hidden className="size-2 shrink-0 rounded-full bg-sky-2" />
                      <span className="min-w-0">
                        <span className="block text-[0.9375rem] font-semibold text-white">{s.problem}</span>
                        <span className="block truncate text-[0.75rem] text-white/55">{s.area}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div>
              <div data-panel-in className="flex items-center justify-between gap-3">
                <p className="eyebrow !text-sky-2">
                  {NEED_BY_ID[p.need].short.toLowerCase() === spot.area.toLowerCase() ? NEED_BY_ID[p.need].name : `${spot.area} · ${NEED_BY_ID[p.need].name}`}
                </p>
                <button type="button" onClick={() => setActive(null)} className="text-[0.8125rem] text-white/60 underline underline-offset-4 hover:text-white">
                  All areas
                </button>
              </div>
              <h2 id="body-h" data-panel-in className="h2 mt-3 !text-snow">
                {spot.problem}
              </h2>
              <div data-panel-in className="mt-6 flex gap-4 rounded-3xl bg-white/[0.06] p-4 ring-1 ring-white/10">
                <Link href={`/products/${p.slug}`} className="relative size-24 shrink-0 overflow-hidden rounded-2xl bg-surface sm:size-28">
                  <Image src={packSrc(p)} alt={packAlt(p)} fill sizes="112px" data-pack={p.slug} className="object-contain p-2" />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link href={`/products/${p.slug}`} className="font-display text-[1.25rem] leading-tight font-bold text-white hover:underline">
                    {p.name}
                  </Link>
                  <p className="mt-1 text-[0.9375rem] leading-snug text-white/70">{p.tagline}</p>
                  {leadDose && lead && (
                    <p className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[0.75rem] text-white/85">
                      {lead.replace(/[®™]/g, "")} <strong className="tnum font-semibold text-white">{leadDose}</strong>
                    </p>
                  )}
                </div>
              </div>
              <div data-panel-in className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="tnum leading-tight text-white/60">
                  <strong className="block text-[1.375rem] font-bold text-white">{formatINR(p.price)}</strong>
                  <span className="text-[0.8125rem]">{perDayLabel(perServe(p, "standard"))}</span>
                </p>
                <div className="flex gap-2">
                  <Link href={`/products/${p.slug}`} className="btn btn-outline !text-white ![box-shadow:inset_0_0_0_1.5px_rgb(255_255_255/.5)] hover:!bg-surface hover:!text-charcoal">
                    View
                  </Link>
                  <AddToCart product={p} />
                </div>
              </div>
              {goal?.food?.length ? (
                <p data-panel-in className="mt-6 rounded-2xl border border-white/15 p-4 text-[0.9375rem] text-white/75">
                  <span className="font-semibold text-white">Food first: </span>
                  {goal.food.slice(0, 3).join(" · ")}.
                </p>
              ) : null}
              {goal && (
                <Link data-panel-in href={`/goals/${goal.id}`} className="mt-5 inline-block text-[0.9375rem] text-white underline underline-offset-4">
                  Everything for {goal.label.toLowerCase()} →
                </Link>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
