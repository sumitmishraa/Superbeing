"use client";

/**
 * SuperGuide chat (Module 11; v10 Care look). Text or voice in; short answers out with product, pick,
 * stack and compare cards rendered from catalogue data (never from model text). Conversation history
 * stays on this device. Escalation opens a support ticket and WhatsApp. Chips fill the box; they never
 * send a question that adds something to the bag.
 */

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { GuideCard, GuideReply, GuideTurn } from "@/server/ai";
import { api, whatsappLink } from "@/lib/api";
import { track } from "@/lib/analytics";
import { GiveMeOneCard } from "@/components/sb/GiveMeOne";
import { StackReport } from "@/components/sb/StackReport";
import { PlanCard } from "@/components/care/PlanCard";
import { Care, NextStep } from "@/components/care";
import { PRODUCT_BY_SLUG, formatINR } from "@/data/products";
import { recommendableSlug } from "@/lib/compliance";
import { perDayLabel, perServe, quote } from "@/lib/pricing";
import type { PrepareResult } from "@/engines/prepare";
import { useStore } from "@/lib/store";
import { GUIDE_CHAT as T, GUIDE_NEXT as NEXT, GUIDE_PAGE as PAGE, GUIDE_PREPARED as PREP, SORTED_PLAN as PLAN } from "@/data/copy/sorted";

type Msg = GuideTurn & { cards?: GuideCard[]; followUps?: string[]; mode?: GuideReply["mode"]; failed?: boolean };
const KEY = "sb-guide";
const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** A product the guide mentions: the same plan-line look, with explicit add buttons. */
function ProductCard({ slug, note, trial }: { slug: string; note?: string; trial?: boolean }) {
  const p = PRODUCT_BY_SLUG[slug];
  const add = useStore((s) => s.addToCart);
  if (!p) return null;
  const live = recommendableSlug(slug);
  return (
    <PlanCard product={p} reason={note} qty={1} showMode={false} perDay={live ? perDayLabel(perServe(p, "standard")) : undefined}>
      {live ? (
        <>
          {trial && p.trialPack && (
            <button type="button" className="btn btn-sm" onClick={() => (add(p.slug, { option: "trial" }), track("trial_add", { slug }))}>
              {T.tryPack(p.trialPack.packCount, formatINR(p.trialPack.price))}
            </button>
          )}
          <button type="button" className={`btn btn-sm ${trial && p.trialPack ? "btn-off" : ""}`} onClick={() => (add(p.slug), track("add_to_cart", { slug, from: "mini" }))}>
            {T.add} · {formatINR(p.price)}
          </button>
        </>
      ) : (
        <Link href={`/products/${p.slug}`} className="btn btn-sm btn-off">
          {T.notify}
        </Link>
      )}
    </PlanCard>
  );
}

/** v9 prepare_cart card: what SuperGuide prepared, the bill, and one button the shopper presses to add it. */
function PreparedCard({ result }: { result: PrepareResult }) {
  const addToCart = useStore((s) => s.addToCart);
  const [added, setAdded] = useState(false);
  const [lines, setLines] = useState(result.lines);
  if (!result.lines.length)
    return (
      <div className="c-field p-4">
        <p className="c-text">{result.message}</p>
        {result.food.length > 0 && (
          <p className="c-note mt-2">
            {PREP.startWith}: {result.food.join(", ")}.
          </p>
        )}
        {result.status === "expert" && (
          <Link href="/contact?topic=expert" className="btn btn-sm btn-dark mt-3">
            {PREP.expert}
          </Link>
        )}
      </div>
    );
  const q = quote(lines, null);
  return (
    <div className="c-field grid gap-3 p-3">
      <p className="c-h3 px-1 pt-1">{PREP.title}</p>
      {lines.map((l) => {
        const p = PRODUCT_BY_SLUG[l.slug];
        if (!p) return null;
        return (
          <PlanCard
            tone="raised"
            key={l.slug + l.option}
            product={p}
            reason={result.why.find((w) => w.slug === l.slug)?.reason}
            qty={l.qty}
            perDay={perDayLabel(perServe(p, l.option))}
            onQty={(n) => (setLines((all) => all.map((x) => (x === l ? { ...x, qty: n } : x))), setAdded(false))}
            onRemove={() => (setLines((all) => all.filter((x) => x !== l)), setAdded(false))}
          />
        );
      })}
      {lines.length === 0 ? (
        <p className="c-text px-1">{PREP.empty}</p>
      ) : (
        <>
          <p className="c-num px-1 font-semibold text-charcoal">
            {PREP.total(inr(q.total), q.deliveryFee ? PREP.deliveryIncluded(inr(q.deliveryFee)) : PREP.deliveryFree)}
          </p>
          {result.leftOut.length > 0 && (
            <p className="c-note px-1">
              {PREP.leftOut}: {result.leftOut.map((x) => x.reason).join(" ")}
            </p>
          )}
          <div className="flex flex-wrap gap-2 px-1 pb-1">
            <button
              type="button"
              className="btn btn-sm"
              disabled={added}
              onClick={() => {
                lines.forEach((l, i) => addToCart(l.slug, { qty: l.qty, option: l.option, open: i === lines.length - 1 }));
                setAdded(true);
                track("get_me_sorted_add", { items: lines.length, via: "guide" });
              }}
            >
              {added ? PLAN.added : lines.length === 1 ? PLAN.addOne : PLAN.addMany(lines.length)}
            </button>
            <Link href="/get-me-sorted" className="btn btn-sm btn-off">
              {PREP.check}
            </Link>
          </div>
        </>
      )}
    </div>
  );
}

function Card({ c }: { c: GuideCard }) {
  const [sent, setSent] = useState(false);
  if (c.type === "product") return <ProductCard slug={c.slug} note={c.note} trial />;
  if (c.type === "pick")
    return (
      <div className="c-field p-4">
        <GiveMeOneCard result={c.result} />
      </div>
    );
  if (c.type === "stack")
    return (
      <div className="c-field p-4">
        <p className="c-h3 mb-2">{c.labels.join(" + ")}</p>
        <StackReport analysis={c.analysis} />
      </div>
    );
  if (c.type === "compare")
    return (
      <Link href={`/compare?skus=${c.slugs.join(",")}`} className="btn btn-sm btn-off self-start">
        {T.compare}
      </Link>
    );
  if (c.type === "link")
    return (
      <Link href={c.href} className="btn btn-sm btn-off self-start">
        {c.label}
      </Link>
    );
  if (c.type === "prepared") return <PreparedCard result={c.result} />;
  const kind = c.kind === "adverse-event" ? "adverse-event" : c.kind === "human" ? "order" : "expert";
  return (
    <div className="c-deep p-4">
      <p className="c-h3">{c.kind === "adverse-event" ? T.followTitle : T.expertTitle}</p>
      <p className="c-text mt-1">{c.reason}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <a className="btn btn-sm btn-light" href={whatsappLink(`Hi Superbeing team, ${c.reason.toLowerCase()}.`)} target="_blank" rel="noopener noreferrer">
          {T.whatsapp}
        </a>
        <button
          type="button"
          className="btn btn-sm btn-light"
          disabled={sent}
          onClick={async () => {
            await api("/api/tickets", { body: { kind, message: `SuperGuide escalation: ${c.reason}` } }).catch(() => null);
            setSent(true);
            track("guide_escalate", { kind });
          }}
        >
          {sent ? T.callbackSent : T.callback}
        </button>
      </div>
    </div>
  );
}

export function GuideChat({ initial, compact }: { initial?: string; compact?: boolean }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [note, setNote] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const started = useRef(false);
  const run = useRef(0);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "[]") as Msg[];
      // eslint-disable-next-line react-hooks/set-state-in-effect -- device-only chat history, read after mount
      if (Array.isArray(saved)) setMsgs(saved.slice(-20));
    } catch {
      /* ignore */
    }
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(msgs.slice(-20)));
    } catch {
      /* ignore */
    }
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches || ["express", "calm", "accessible", "minimal"].includes(document.documentElement.dataset.mode ?? "");
    end.current?.scrollIntoView({ block: "nearest", behavior: still ? "auto" : "smooth" });
  }, [msgs, busy]);

  /** Ask the guide. `history` is the conversation up to and including the question. */
  const ask = async (history: Msg[]) => {
    const id = ++run.current;
    setMsgs(history);
    setBusy(true);
    setNote("");
    try {
      const r = await api<GuideReply>("/api/guide", { body: { turns: history.slice(-10).map(({ role, text }) => ({ role, text })) } });
      if (id !== run.current) return;
      setMsgs([...history, { role: "assistant", text: r.text, cards: r.cards, followUps: r.followUps, mode: r.mode }]);
    } catch (e) {
      if (id !== run.current) return;
      setMsgs([...history, { role: "assistant", text: e instanceof Error ? e.message : T.failed, failed: true }]);
    } finally {
      if (id === run.current) setBusy(false);
    }
  };

  const send = async (q: string) => {
    const question = q.trim();
    if (!question || busy) return;
    setText("");
    track("guide_message", { len: question.length });
    await ask([...msgs, { role: "user", text: question }]);
  };

  const stop = () => {
    run.current++;
    setBusy(false);
    setNote(T.stopped);
  };
  const retry = () => {
    // Drop the failed answer and ask again from the last question.
    const base = msgs.filter((m, i) => !(m.failed && i === msgs.length - 1));
    if (base.length && base[base.length - 1].role === "user") void ask(base);
  };
  const clear = () => {
    run.current++;
    setBusy(false);
    setMsgs([]);
    setNote(T.cleared);
  };

  useEffect(() => {
    if (initial && !started.current) {
      started.current = true;
      void send(initial);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial]);

  const voice = () => {
    type SR = { lang: string; interimResults: boolean; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; onerror: () => void; start: () => void };
    const W = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
    const Ctor = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    if (!Ctor) return setNote(T.voiceUnsupported);
    const r = new Ctor();
    r.lang = navigator.language || "en-IN";
    r.interimResults = false;
    r.onresult = (e) => void send(e.results[0][0].transcript);
    r.onend = () => setListening(false);
    r.onerror = () => (setListening(false), setNote(T.voiceFailed));
    setNote("");
    setListening(true);
    try {
      r.start();
    } catch {
      setListening(false);
      setNote(T.voiceFailed);
      return;
    }
    track("voice_search", {});
  };

  const fill = (s: string) => {
    setText(s);
    inputRef.current?.focus();
  };

  const last = msgs[msgs.length - 1];
  const lastAssistant = last?.role === "assistant" ? last : undefined;
  const canRetry = !busy && !!lastAssistant?.failed;

  return (
    <div className={`flex flex-col ${compact ? "h-[70svh] lg:h-[calc(100svh-9rem)]" : msgs.length ? "min-h-[60svh]" : ""}`}>
      <div className="flex-1 space-y-4 overflow-y-auto pr-1 pb-4" role="log" aria-live="polite" aria-label={T.name}>
        {msgs.length === 0 && (
          <div>
            <p className="s-bubble s-bubble-a">{T.hello}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {T.starters.map((s) => (
                <button key={s} type="button" className="c-chip text-left" onClick={() => send(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {msgs.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : ""}>
            {m.role === "user" ? (
              <p className="s-bubble s-bubble-u">{m.text}</p>
            ) : (
              <div className="grid gap-3">
                <p className="s-bubble s-bubble-a">{m.text}</p>
                {m.cards?.map((c, j) => (
                  <Card key={j} c={c} />
                ))}
              </div>
            )}
          </div>
        ))}
        {busy && (
          <div className="s-bubble s-bubble-a inline-block" role="status" aria-label={T.typing}>
            <span className="s-dots" aria-hidden>
              <i />
              <i />
              <i />
            </span>
          </div>
        )}
        {note && (
          <p className="c-note" role="status">
            {note}
          </p>
        )}
        <div ref={end} />
      </div>

      {(canRetry || busy) && (
        <div className="flex gap-2 pb-2">
          {busy && (
            <button type="button" className="btn btn-sm btn-off" onClick={stop}>
              {T.stop}
            </button>
          )}
          {canRetry && (
            <button type="button" className="btn btn-sm btn-dark" onClick={retry}>
              {T.retry}
            </button>
          )}
        </div>
      )}

      {lastAssistant?.followUps && lastAssistant.followUps.length > 0 && !busy && (
        <div className="s-chips pb-2">
          {lastAssistant.followUps.map((f) => (
            <button key={f} type="button" className="c-chip" onClick={() => send(f)}>
              {f}
            </button>
          ))}
        </div>
      )}

      <div className="s-chips pb-3" role="group" aria-label={T.budgetLabel}>
        {T.budgets.map((b) => (
          <button key={b.label} type="button" className="c-chip" onClick={() => fill(b.fill)}>
            {b.label}
          </button>
        ))}
      </div>

      <form
        className="s-composer flex items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          void send(text);
        }}
      >
        <label htmlFor="guide-input" className="sr-only">
          {T.inputLabel}
        </label>
        <input ref={inputRef} id="guide-input" value={text} onChange={(e) => setText(e.target.value)} maxLength={500} placeholder={T.placeholder} className="c-input min-w-0 flex-1" autoComplete="off" />
        <button type="button" onClick={voice} className="s-iconbtn" aria-label={listening ? T.listening : T.voice} aria-pressed={listening}>
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <rect x="9" y="3" width="6" height="11" rx="3" />
            <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
          </svg>
        </button>
        <button type="submit" className="s-iconbtn s-send" disabled={busy || !text.trim()} aria-label={T.send}>
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
      </form>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <p className="c-note">{T.note}</p>
        {msgs.length > 0 && (
          <button type="button" className="c-link min-h-11 text-[0.9375rem]" onClick={clear}>
            {T.clear}
          </button>
        )}
      </div>
    </div>
  );
}

/** The chat dressed in the Care look, for the launcher sheet. */
export function GuideSheetChat() {
  return (
    <Care>
      <GuideChat compact />
    </Care>
  );
}

/** /guide page body: full-height chat, optionally starting from ?q= (links from product pages). */
export function GuidePage() {
  const q = useSearchParams().get("q") ?? undefined;
  return (
    <Care>
      <header className="wrap pt-6 pb-6 md:pt-10">
        <h1 id="page-title" className="c-display max-w-[14ch]" data-split>
          {PAGE.title}
        </h1>
        <p className="c-lead mt-4 max-w-[40rem]" data-rise>
          {PAGE.lead}
        </p>
      </header>
      <div className="wrap pb-12">
        <div className="c-raised max-w-[52rem] p-4 md:p-6">
          <GuideChat initial={q} />
        </div>
      </div>
      <NextStep title={NEXT.title} text={NEXT.text} href="/get-me-sorted" cta={NEXT.cta} image={{ src: "/media/v10/tools/get-me-sorted.webp", alt: NEXT.imageAlt }} secondary={NEXT.secondary} />
    </Care>
  );
}
