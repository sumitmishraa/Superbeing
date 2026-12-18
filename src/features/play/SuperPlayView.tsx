"use client";

/**
 * Super Play (v10 Care). A hub of four free games of skill: a quiz, match the nutrient, memory match and a
 * 7-day Food First challenge. One game opens at a time (state plus #hash, so it is linkable and the back
 * button works). No chance, no prizes, no purchase, no sign-in. Badges and ticks stay in this browser.
 */

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { BADGES, type BadgeId } from "@/data/play";
import { toolCrumbs } from "@/data/universe";
import { PLAY_GAMES, PLAY_HERO, PLAY_LEGAL, PLAY_MEDAL, PLAY_NEXT, PLAY_PROGRESS, PLAY_SHELL } from "@/data/copy/play";
import { Bar, Care, NextStep, ToolHero } from "@/components/care";
import { Medal } from "./art";
import { Match, Memory, Quiz, Week } from "./Games";
import { BADGE_KEY, goGame, readList, useGameHash, useList } from "./store";

const GAMES = [
  { id: "quiz", ...PLAY_GAMES.quiz, El: Quiz },
  { id: "match", ...PLAY_GAMES.match, El: Match },
  { id: "memory", ...PLAY_GAMES.memory, El: Memory },
  { id: "week", ...PLAY_GAMES.week, El: Week },
] as const;

const badgeOf = (id: BadgeId) => BADGES.find((b) => b.id === id)!;

function Hub({ badges }: { badges: string[] }) {
  const count = BADGES.filter((b) => badges.includes(b.id)).length;
  const nextGame = GAMES.find((g) => !badges.includes(g.id));
  const cta = count === 0 ? PLAY_HERO.ctaFirst : nextGame ? PLAY_HERO.ctaNext(nextGame.title) : PLAY_HERO.ctaDone;
  const target = nextGame?.id ?? "quiz";
  return (
    <>
      <ToolHero
        title={PLAY_HERO.title}
        lead={PLAY_HERO.lead}
        image={{ src: "/media/v10/tools/super-play.webp", alt: PLAY_HERO.imageAlt }}
        crumbs={toolCrumbs("/super-play", PLAY_HERO.crumb)}
        meta={[...PLAY_HERO.meta]}
      >
        <button type="button" className="btn btn-dark" onClick={() => goGame(target)}>
          {cta}
        </button>
      </ToolHero>

      <section className="wrap pb-10" aria-labelledby="play-progress">
        <div className="c-deep p-7 md:p-10">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <h2 id="play-progress" className="c-h2 c-num" aria-live="polite">
                {PLAY_PROGRESS.count(count, BADGES.length)}
              </h2>
              <div className="mt-5 max-w-sm">
                <Bar value={count} max={BADGES.length} label={PLAY_PROGRESS.meterLabel} />
              </div>
              <p className="c-lead mt-4">{count === 0 ? PLAY_PROGRESS.none : count === BADGES.length ? PLAY_PROGRESS.all : PLAY_PROGRESS.some}</p>
              <p className="c-note mt-1">{PLAY_PROGRESS.device}</p>
            </div>
            <ul className="grid grid-cols-4 gap-2 lg:col-span-7" data-decor>
              {BADGES.map((b) => (
                <li key={b.id} className="flex flex-col items-center gap-2 text-center">
                  <Medal id={b.id} earned={badges.includes(b.id)} size={76} />
                  <span className="text-[0.9375rem] font-semibold">{b.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="wrap pb-6" aria-labelledby="play-games">
        <h2 id="play-games" className="c-h2">
          {PLAY_GAMES.hubTitle}
        </h2>
        <div className="mt-8 grid gap-4 lg:grid-cols-12">
          {GAMES.slice(0, 1).map((g) => {
            const got = badges.includes(g.id);
            return (
              <button key={g.id} type="button" onClick={() => goGame(g.id)} className={`pl-feature c-press lg:col-span-7 ${got ? "is-got" : ""}`}>
                <span className="pl-feature-photo c-media" data-decor>
                  <Image src="/media/v10/tools/food-check-720.webp" alt="" fill sizes="(min-width: 1024px) 28vw, 100vw" className="object-cover" style={{ objectPosition: "50% 30%" }} />
                </span>
                <span className="pl-feature-body">
                  <span className="pl-feature-medal" data-decor>
                    <Medal id={g.id} earned={got} size={60} />
                  </span>
                  <span className="c-h2 mt-3 block text-[1.75rem]">{g.title}</span>
                  <span className="c-text mt-2 block">{g.learn}</span>
                  <span className="c-note mt-2 block">
                    {g.time}. {got ? PLAY_GAMES.earned : PLAY_GAMES.notYet}: {badgeOf(g.id).label}.
                  </span>
                  <span className="btn btn-off mt-4">{got ? PLAY_GAMES.again : PLAY_GAMES.open}</span>
                </span>
              </button>
            );
          })}
          <ul className="grid content-stretch gap-3 lg:col-span-5">
            {GAMES.slice(1).map((g) => {
              const got = badges.includes(g.id);
              return (
                <li key={g.id}>
                  <button type="button" onClick={() => goGame(g.id)} className={`pl-slip c-press ${got ? "is-got" : ""}`}>
                    <span className="flex-none" data-decor>
                      <Medal id={g.id} earned={got} size={44} />
                    </span>
                    <span className="pl-slip-text">
                      <span className="c-h3 block">{g.title}</span>
                      <span className="c-note mt-1 block">
                        {g.time}. {got ? PLAY_GAMES.earned : PLAY_GAMES.notYet}: {badgeOf(g.id).label}.
                      </span>
                    </span>
                    <span className="btn btn-off flex-none">{got ? PLAY_GAMES.again : PLAY_GAMES.open}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </>
  );
}

function GameShell({ id, badges }: { id: BadgeId; badges: string[] }) {
  const g = GAMES.find((x) => x.id === id)!;
  const b = badgeOf(id);
  const earned = badges.includes(id);
  // Was it already on this device when the game opened? Then no celebration, just a quiet note.
  const [had] = useState(() => readList(BADGE_KEY).includes(id));
  const justNow = earned && !had;
  const h1 = useRef<HTMLHeadingElement>(null);
  useEffect(() => h1.current?.focus({ preventScroll: true }), []);
  const following = GAMES[(GAMES.findIndex((x) => x.id === id) + 1) % GAMES.length];
  return (
    <>
      <div className="wrap pt-5 pb-10 md:pt-8">
        <button type="button" className="c-link pl-link mb-4" onClick={() => goGame(null)} aria-label={PLAY_SHELL.backLabel}>
          {PLAY_SHELL.back}
        </button>
        <h1 ref={h1} tabIndex={-1} className="c-display max-w-[22ch] outline-none" data-split id="page-title">
          {g.title}
        </h1>
        <p className="c-lead mt-4" data-rise>
          {g.lead}
        </p>
        <div className="mt-8 grid items-start gap-5 lg:grid-cols-12">
          <aside className="c-deep flex items-center gap-5 p-6 lg:sticky lg:top-24 lg:order-2 lg:col-span-4 lg:flex-col lg:items-start lg:gap-6 lg:p-8" aria-label={PLAY_SHELL.badgeHead}>
            <div data-decor key={justNow ? "now" : "idle"} className={justNow ? "c-pop" : ""}>
              <Medal id={id} earned={earned} size={96} />
            </div>
            <div>
              <h2 className="c-h3" aria-live="polite" role="status">
                {justNow ? PLAY_SHELL.earnedNow(b.label) : earned ? PLAY_GAMES.earned : `${PLAY_MEDAL.label(b.label, false)}`}
              </h2>
              <p className="c-text mt-1.5">{b.earn}</p>
              {earned && !justNow && <p className="c-note mt-1">{PLAY_SHELL.earnedBefore}</p>}
              {justNow && (
                <button type="button" className="btn btn-light mt-4" onClick={() => goGame(following.id)}>
                  {PLAY_SHELL.nextGame(following.title)}
                </button>
              )}
            </div>
          </aside>
          <div className="c-raised p-6 md:p-9 lg:col-span-8">
            <g.El />
          </div>
        </div>
      </div>
    </>
  );
}

export function SuperPlayView() {
  const badges = useList(BADGE_KEY);
  const hash = useGameHash();
  const open = GAMES.find((g) => g.id === hash)?.id;
  return (
    <Care>
      {open ? <GameShell key={open} id={open} badges={badges} /> : <Hub badges={badges} />}
      <NextStep title={PLAY_NEXT.title} text={PLAY_NEXT.text} href="/food-check" cta={PLAY_NEXT.cta} image={{ src: PLAY_NEXT.image, alt: PLAY_NEXT.imageAlt }} secondary={PLAY_NEXT.secondary} />
      <section className="wrap pb-14">
        <p className="c-note max-w-[64ch]">{PLAY_LEGAL.text}</p>
      </section>
    </Care>
  );
}
