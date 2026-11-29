"use client";

/**
 * SuperGuide chat (Module 11). Text or voice in; short answers out with product, pick, stack and
 * compare cards rendered from catalogue data (never from model text). Conversation history stays on
 * this device. Escalation opens a support ticket and WhatsApp.
 */

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { GuideCard, GuideReply, GuideTurn } from "@/server/ai";
import { api, whatsappLink } from "@/lib/api";
import { track } from "@/lib/analytics";
import { GiveMeOneCard } from "@/components/sb/GiveMeOne";
import { StackReport } from "@/components/sb/StackReport";
import { ProductMini } from "@/components/sb/Kit";
import { Icon } from "@/components/ui";
import { PageHeader, RailAsk, RailProducts, WithRail } from "@/components/sb/PageHeader";

type Msg = GuideTurn & { cards?: GuideCard[]; followUps?: string[]; mode?: GuideReply["mode"] };
const KEY = "sb-guide";
const STARTERS = ["Something easy for a hot office commute", "I bloat after dinner", "Give me one for sleep", "Can I take StressCalm with Hair Root?", "Do I need a multivitamin as a vegetarian?"];

function Card({ c }: { c: GuideCard }) {
  const [sent, setSent] = useState(false);
  if (c.type === "product") return <ProductMini slug={c.slug} note={c.note} trial />;
  if (c.type === "pick") return <div className="rounded-xl border border-line p-4"><GiveMeOneCard result={c.result} /></div>;
  if (c.type === "stack") return <div className="rounded-xl border border-line p-4"><p className="label mb-2">{c.labels.join(" + ")}</p><StackReport analysis={c.analysis} /></div>;
  if (c.type === "compare")
    return (
      <Link href={`/compare?skus=${c.slugs.join(",")}`} className="btn btn-sm btn-outline">
        Compare side by side
      </Link>
    );
  if (c.type === "link")
    return (
      <Link href={c.href} className="btn btn-sm btn-outline">
        {c.label}
      </Link>
    );
  const kind = c.kind === "adverse-event" ? "adverse-event" : c.kind === "human" ? "order" : "expert";
  return (
    <div className="rounded-xl bg-accent-soft p-4">
      <p className="font-medium text-accent">{c.kind === "adverse-event" ? "We'll follow up personally" : "Talk to a person"}</p>
      <p className="mt-1 text-[0.875rem] text-charcoal">{c.reason}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <a className="btn btn-sm" href={whatsappLink(`Hi Superbeing team, ${c.reason.toLowerCase()}.`)} target="_blank" rel="noopener noreferrer">
          WhatsApp us
        </a>
        <button
          type="button"
          className="btn btn-sm btn-outline"
          disabled={sent}
          onClick={async () => {
            await api("/api/tickets", { body: { kind, message: `SuperGuide escalation: ${c.reason}` } }).catch(() => null);
            setSent(true);
            track("guide_escalate", { kind });
          }}
        >
          {sent ? "Request sent" : "Request a call back"}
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
  const end = useRef<HTMLDivElement>(null);
  const started = useRef(false);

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
    end.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [msgs]);

  const send = async (q: string) => {
    const question = q.trim();
    if (!question || busy) return;
    const next: Msg[] = [...msgs, { role: "user", text: question }];
    setMsgs(next);
    setText("");
    setBusy(true);
    track("guide_message", { len: question.length });
    try {
      const r = await api<GuideReply>("/api/guide", { body: { turns: next.slice(-10).map(({ role, text }) => ({ role, text })) } });
      setMsgs([...next, { role: "assistant", text: r.text, cards: r.cards, followUps: r.followUps, mode: r.mode }]);
    } catch (e) {
      setMsgs([...next, { role: "assistant", text: e instanceof Error ? e.message : "Something went wrong. Please try again." }]);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (initial && !started.current) {
      started.current = true;
      void send(initial);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initial]);

  const voice = () => {
    type SR = { lang: string; interimResults: boolean; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void; onend: () => void; start: () => void };
    const W = window as unknown as { SpeechRecognition?: new () => SR; webkitSpeechRecognition?: new () => SR };
    const Ctor = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    if (!Ctor) return alert("Voice input isn't supported in this browser. Try Chrome on Android or desktop.");
    const r = new Ctor();
    r.lang = navigator.language || "en-IN";
    r.interimResults = false;
    r.onresult = (e) => void send(e.results[0][0].transcript);
    r.onend = () => setListening(false);
    setListening(true);
    r.start();
    track("voice_search", {});
  };

  const lastAssistant = [...msgs].reverse().find((m) => m.role === "assistant");

  return (
    <div className={`flex flex-col ${compact ? "h-[70svh] lg:h-[calc(100svh-8rem)]" : "min-h-[60svh]"}`}>
      <div className="flex-1 space-y-4 overflow-y-auto pb-4" aria-live="polite">
        {msgs.length === 0 && (
          <div>
            <p className="text-[1rem]">Tell me what you&apos;re trying to sort out, in any language. I&apos;ll suggest one place to start, show the science, or check what you already take.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {STARTERS.map((s) => (
                <button key={s} type="button" className="pill-option text-left" onClick={() => send(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {msgs.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : ""}>
            {m.role === "user" ? (
              <p className="max-w-[85%] rounded-2xl rounded-br-sm bg-charcoal px-4 py-2.5 text-[0.9375rem] text-snow">{m.text}</p>
            ) : (
              <div className="space-y-3">
                <p className="max-w-[95%] text-[0.9375rem] leading-relaxed text-charcoal">{m.text}</p>
                {m.cards?.map((c, j) => <Card key={j} c={c} />)}
              </div>
            )}
          </div>
        ))}
        {busy && <p className="text-[0.875rem] text-graphite">Thinking…</p>}
        <div ref={end} />
      </div>

      {lastAssistant?.followUps && !busy && (
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-2">
          {lastAssistant.followUps.map((f) => (
            <button key={f} type="button" className="pill-option shrink-0" onClick={() => send(f)}>
              {f}
            </button>
          ))}
        </div>
      )}

      <form
        className="flex items-center gap-2 border-t border-line pt-3"
        onSubmit={(e) => {
          e.preventDefault();
          void send(text);
        }}
      >
        <label htmlFor="guide-input" className="sr-only">
          Ask SuperGuide
        </label>
        <input id="guide-input" value={text} onChange={(e) => setText(e.target.value)} maxLength={500} placeholder="Ask anything, e.g. ‘something for a hot commute’" className="min-w-0 flex-1 rounded-full border border-line px-4 py-3 text-[0.9375rem]" autoComplete="off" />
        <button type="button" onClick={voice} className={`icon-btn size-11 rounded-full border border-line ${listening ? "bg-accent text-snow" : ""}`} aria-label={listening ? "Listening" : "Speak your question"} aria-pressed={listening}>
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
            <rect x="9" y="3" width="6" height="11" rx="3" />
            <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
          </svg>
        </button>
        <button type="submit" className="btn !min-h-11 !px-4" disabled={busy || !text.trim()} aria-label="Send">
          <Icon.ChevronRight className="size-5" />
        </button>
      </form>
      <p className="mt-2 text-[0.6875rem] text-graphite">SuperGuide explains our products and labels. It isn&apos;t medical advice.</p>
    </div>
  );
}

/** /guide page body: full-height chat, optionally starting from ?q= (links from product pages). */
export function GuidePage() {
  const q = useSearchParams().get("q") ?? undefined;
  return (
    <div className="pb-16">
      <PageHeader crumbs={[{ href: "/", label: "Home" }, { label: "SuperGuide" }]} title="Ask anything, in any language" lead="Products, ingredients, doses and routines. Answers come with the label, not a sales pitch." />
      <WithRail
        className="mt-10 md:mt-14"
        rail={
          <>
            <RailAsk title="Rather talk to a person?" topic="SuperGuide" />
            <RailProducts title="What SuperGuide knows" note="Every answer about a product comes from its label." />
          </>
        }
      >
        <div className="rounded-3xl bg-surface p-5 ring-1 ring-line md:p-8">
          <GuideChat initial={q} />
        </div>
      </WithRail>
    </div>
  );
}
