"use client";

/**
 * Build It With Us (v10 Care). The 24 white-space ideas, each with a vote: one per idea per person.
 * The ranking it produces is shown in /admin as measured demand. Evidence and confidence notes are
 * internal and never shown here. Card order stays put after a vote and only re-sorts when the filter
 * changes, so nothing jumps under the finger.
 */

import { useMemo, useState } from "react";
import Link from "next/link";
import { IDEAS, type Idea } from "@/data/ideas";
import { toolCrumbs } from "@/data/universe";
import { api, useApi } from "@/lib/api";
import { track } from "@/lib/analytics";
import { Care, CareHead, NextStep, ToolHero, Bar } from "@/components/care";
import { IDEAS_HERO, IDEAS_LIST, IDEAS_NEXT, IDEAS_NOTE, IDEAS_PROGRESS, IDEAS_TOP } from "@/data/copy/ideas";

type Votes = { counts: Record<string, number>; mine: string[] };
type Kind = Idea["kind"] | "all";
const EMPTY: Votes = { counts: {}, mine: [] };
const KINDS: Kind[] = ["all", "product", "service", "tool"];

export function IdeasView() {
  const { data, error } = useApi<Votes>("/api/votes");
  // Local copy after the shopper votes (optimistic); the server copy until then.
  const [local, setLocal] = useState<Votes | null>(null);
  const v = local ?? data ?? EMPTY;
  const ready = !!(data || local);
  const [kind, setKind] = useState<Kind>("all");
  // Counts as they were when the filter last changed: the order is built from this, not from live counts.
  const [snap, setSnap] = useState<Record<string, number> | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [fail, setFail] = useState<string | null>(null);

  const rank = snap ?? data?.counts ?? EMPTY.counts;
  const shown = useMemo(() => {
    const xs = IDEAS.filter((i) => kind === "all" || i.kind === kind);
    return [...xs].sort((a, b) => (rank[b.id] ?? 0) - (rank[a.id] ?? 0) || a.n - b.n);
  }, [kind, rank]);

  const top = useMemo(
    () =>
      IDEAS.filter((i) => (v.counts[i.id] ?? 0) > 0)
        .sort((a, b) => (v.counts[b.id] ?? 0) - (v.counts[a.id] ?? 0) || a.n - b.n)
        .slice(0, 3),
    [v.counts],
  );
  const topMax = top.length ? (v.counts[top[0].id] ?? 0) : 0;

  const pick = (k: Kind) => {
    setKind(k);
    setSnap(v.counts);
  };

  const toggle = async (id: string) => {
    const prev = v;
    const on = prev.mine.includes(id);
    setBusy(id);
    setFail(null);
    setLocal({
      mine: on ? prev.mine.filter((x) => x !== id) : [...prev.mine, id],
      counts: { ...prev.counts, [id]: Math.max(0, (prev.counts[id] ?? 0) + (on ? -1 : 1)) },
    });
    try {
      await api("/api/votes", { method: on ? "DELETE" : "POST", body: { idea: id } });
      track(on ? "idea_unvote" : "idea_vote", { idea: id });
    } catch (e) {
      setLocal(prev);
      setFail(e instanceof Error ? e.message : IDEAS_LIST.saveFail);
    } finally {
      setBusy(null);
    }
  };

  const mine = v.mine.length;

  return (
    <Care>
      <ToolHero
        title={IDEAS_HERO.title}
        lead={IDEAS_HERO.lead}
        image={{ src: "/media/v10/tools/build-it-with-us.webp", alt: IDEAS_HERO.imageAlt }}
        crumbs={toolCrumbs("/build-it-with-us", IDEAS_HERO.crumb)}
        meta={[...IDEAS_HERO.meta]}
      >
        <a href="#ideas" className="btn btn-dark">
          {IDEAS_HERO.cta}
        </a>
      </ToolHero>

      <section className="wrap section-tight" aria-labelledby="top-title">
        <div className="c-field grid gap-8 p-6 md:p-10 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <CareHead title={IDEAS_TOP.title} id="top-title" lead={IDEAS_TOP.lead} />
            <div className="mt-8" aria-live="polite">
              <p className="c-h3 c-num">{IDEAS_PROGRESS.count(mine, IDEAS.length)}</p>
              <div className="mt-3">
                <Bar value={mine} max={IDEAS.length} label={IDEAS_PROGRESS.meterLabel} />
              </div>
              <p className="c-note mt-2">{mine === 0 ? IDEAS_PROGRESS.none : IDEAS_PROGRESS.some}</p>
            </div>
          </div>
          <div className="lg:col-span-8 lg:pt-2">
            {!ready && !error ? (
              <p className="c-text">{IDEAS_TOP.loading}</p>
            ) : top.length === 0 ? (
              <p className="c-h3">{error && !ready ? IDEAS_TOP.error : IDEAS_TOP.zero}</p>
            ) : (
              <ol className="grid gap-6">
                {top.map((i) => {
                  const n = v.counts[i.id] ?? 0;
                  return (
                    <li key={i.id}>
                      <div className="mb-2 flex items-baseline justify-between gap-4">
                        <span className="c-h3">{i.name}</span>
                        <span className="c-num c-text shrink-0">{IDEAS_TOP.votes(n)}</span>
                      </div>
                      <div className="i-track" role="meter" aria-label={IDEAS_TOP.barLabel(i.name, n)} aria-valuemin={0} aria-valuemax={topMax} aria-valuenow={n}>
                        <div className="i-fill" style={{ width: `${topMax > 0 ? Math.max(4, (n / topMax) * 100) : 0}%` }} />
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </div>
      </section>

      <section id="ideas" className="wrap section-tight scroll-mt-24" aria-labelledby="ideas-title">
        <div className="flex flex-wrap items-end justify-between gap-5">
          <CareHead title={IDEAS_LIST.title} id="ideas-title" />
          <div role="group" aria-label={IDEAS_LIST.filterLabel} className="flex flex-wrap gap-2">
            {KINDS.map((k) => (
              <button key={k} type="button" className="c-chip" aria-pressed={kind === k} onClick={() => pick(k)}>
                {IDEAS_LIST.kinds[k]}
              </button>
            ))}
          </div>
        </div>
        <p className="sr-only" aria-live="polite">
          {IDEAS_LIST.resultCount(shown.length)}
        </p>
        {(error && ready) || fail ? (
          <p role="alert" className="c-text mt-4">
            {fail ?? IDEAS_TOP.error}
          </p>
        ) : null}

        <ul className="i-grid mt-8">
          {shown.map((i, idx) => {
            const on = v.mine.includes(i.id);
            const n = v.counts[i.id] ?? 0;
            const wide = idx % 5 === 0 || idx % 5 === 1;
            return (
              <li key={i.id} className={`i-card ${wide ? "i-wide" : ""} ${on ? "i-on" : ""}`}>
                <div>
                  <p className="c-note">{IDEAS_LIST.kindTag[i.kind]}</p>
                  <p className="i-name mt-1">{i.name}</p>
                  <p className="i-pitch mt-3">{i.pitch}</p>
                  <p className="c-note mt-3">{IDEAS_LIST.who(i.who)}</p>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => toggle(i.id)}
                    disabled={busy === i.id || !ready}
                    aria-pressed={on}
                    aria-label={on ? IDEAS_LIST.votedAria(i.name) : IDEAS_LIST.voteAria(i.name)}
                    className={`btn btn-sm i-vote c-press ${on ? "btn-light" : "btn-dark"}`}
                  >
                    <span key={String(on)} className={on ? "c-pop inline-block" : "inline-block"}>
                      {on ? IDEAS_LIST.voted : IDEAS_LIST.vote}
                    </span>
                  </button>
                  <span className="c-note c-num" aria-live="polite">
                    {n === 0 ? "" : IDEAS_LIST.count(n)}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>

        <p className="c-note mt-8 max-w-[64ch]">
          {IDEAS_NOTE.text}{" "}
          <Link href={IDEAS_NOTE.href} className="c-link">
            {IDEAS_NOTE.link}
          </Link>
        </p>
      </section>

      <NextStep
        title={IDEAS_NEXT.title}
        text={IDEAS_NEXT.text}
        href={IDEAS_NEXT.href}
        cta={IDEAS_NEXT.cta}
        image={{ src: "/media/v10/tools/get-me-sorted.webp", alt: IDEAS_NEXT.imageAlt }}
      />
    </Care>
  );
}
