"use client";

/**
 * What's Your Mode? (v10 Care). Eight ways to use the same site, plus Standard. Each one sets
 * <html data-mode>, which CSS and the quality tier read; nothing is sent to a server. The choice is
 * kept on this device. Each option is a card with a tiny drawing of what changes; after a switch a
 * short toast offers "Back to where you were". Mounted by the Life world (WorldView); it wraps
 * itself in .care so it looks right on any page.
 */

import { useEffect, useRef, useState } from "react";
import { MODES, MODE_BY_ID, MODE_ROADMAP, setMode, useMode, type ModeId } from "@/lib/mode";
import { track } from "@/lib/analytics";
import { MODE_DOES, MODE_PICKER as T } from "@/data/copy/truth";

const STANDARD = { id: null, label: T.standardLabel, does: T.standardDoes } as const;

/** A tiny mock page for each mode. Decorative: the words beside it say the same thing. */
function Preview({ id }: { id: ModeId | null }) {
  const top = <i className="p-top" />;
  switch (id) {
    case "express":
      return (
        <div className="t-prev" aria-hidden>
          {top}
          <i className="p-hero" />
          <i className="p-btn" />
        </div>
      );
    case "value":
      return (
        <div className="t-prev" aria-hidden>
          {top}
          <div className="p-price"><i /><i style={{ width: 16 }} /></div>
          <div className="p-price"><i /><i style={{ width: 26 }} /></div>
          <div className="p-price"><i /><i style={{ width: 38 }} /></div>
        </div>
      );
    case "truth":
      return (
        <div className="t-prev" aria-hidden>
          {top}
          <i className="p-hero" />
          <i className="p-line" style={{ width: "70%" }} />
          <span className="p-tag">example</span>
        </div>
      );
    case "calm":
      return (
        <div className="t-prev" aria-hidden>
          <i className="p-line" style={{ width: "35%" }} />
          <i className="p-soft" />
          <i className="p-soft" style={{ height: 14 }} />
        </div>
      );
    case "energy":
      return (
        <div className="t-prev" aria-hidden>
          {top}
          <i className="p-hero" />
          <i className="p-btn" />
          <div className="p-motion"><i /><i /><i /></div>
        </div>
      );
    case "explore":
      return (
        <div className="t-prev" aria-hidden>
          {top}
          <i className="p-line" style={{ width: "50%" }} />
          <i className="p-line" style={{ width: "35%" }} />
          <span className="p-orb" />
          <span className="p-orb2" />
        </div>
      );
    case "accessible":
      return (
        <div className="t-prev" aria-hidden>
          <span className="p-big">Aa</span>
          <i className="p-link" />
          <i className="p-btn" style={{ height: 14, width: "55%" }} />
        </div>
      );
    case "minimal":
      return (
        <div className="t-prev" aria-hidden>
          <i className="p-line" style={{ width: "60%", background: "var(--charcoal)" }} />
          <i className="p-line" style={{ width: "85%" }} />
          <i className="p-line" style={{ width: "70%" }} />
          <i className="p-btn" />
        </div>
      );
    default:
      return (
        <div className="t-prev" aria-hidden>
          {top}
          <i className="p-hero" />
          <div className="p-row"><i /><i /><i /></div>
        </div>
      );
  }
}

type Undo = { text: string; before: ModeId | null; y: number };

export function ModePicker({ id = "mode" }: { id?: string }) {
  const mode = useMode();
  const [undo, setUndo] = useState<Undo | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const arm = (u: Undo | null) => {
    if (timer.current) clearTimeout(timer.current);
    setUndo(u);
    if (u) timer.current = setTimeout(() => setUndo(null), 9000);
  };

  const pick = (m: ModeId | null) => {
    const before = mode ?? null;
    if (before === m) return;
    const y = window.scrollY;
    setMode(m);
    track("mode_set", { mode: m ?? "default" });
    arm({ text: m ? T.toastOn(MODE_BY_ID[m].label) : T.toastStandard, before, y });
  };

  const back = () => {
    if (!undo) return;
    const { before, y } = undo;
    setMode(before);
    track("mode_set", { mode: before ?? "default" });
    arm(null);
    requestAnimationFrame(() => window.scrollTo({ top: y }));
  };

  return (
    <section id={id} aria-labelledby={`${id}-h`} className="care scroll-mt-24">
      <h2 id={`${id}-h`} className="c-h2 max-w-[20ch]">
        {T.title}
      </h2>
      <p className="c-lead mt-3">{T.lead}</p>
      <fieldset className="mt-6">
        <legend className="sr-only">{T.legend}</legend>
        <div className="t-modes">
          {[STANDARD, ...MODES].map((m) => {
            const on = (mode ?? null) === m.id;
            const does = (m.id && MODE_DOES[m.id]) || m.does;
            return (
              <label key={m.id ?? "standard"} className="t-mode">
                <input type="radio" name={`${id}-choice`} className="sr-only" checked={on} onChange={() => pick(m.id)} />
                <Preview id={m.id} />
                <span className="t-mode-name">
                  {m.label}
                  <span className="t-on">{T.on}</span>
                </span>
                <span className="t-mode-does">{does}</span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <p className="c-note mt-4">{T.roadmap(MODE_ROADMAP.join(", "))}</p>

      <div aria-live="polite" role="status">
        {undo && (
          <div className="t-toast c-float c-pop">
            <span>{undo.text}</span>
            <span className="t-toast-actions">
              <button type="button" className="t-undo" onClick={back}>
                {T.back}
              </button>
              <button type="button" aria-label={T.close} onClick={() => arm(null)}>
                {T.close}
              </button>
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
