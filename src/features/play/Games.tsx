"use client";

/**
 * The four Super Play games. Each earns its badge by skill alone: a quiz (5 of 6), match the nutrient
 * (all 5), memory match (all 6 pairs) and a 7-day challenge (all 7 days ticked). No chance, no prizes.
 */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CHALLENGE, MATCH, MEMORY, QUIZ } from "@/data/play";
import { PLAY_FOOD_ALT, PLAY_MATCH, PLAY_MEMORY, PLAY_QUIZ, PLAY_WEEK } from "@/data/copy/play";
import { Bar } from "@/components/care";
import { FoodArt } from "./art";
import { daysSince, earn, setStartDate, todayISO, useList, useStartDate, WEEK_KEY, writeList } from "./store";

/** Move focus to a heading-like node when a result appears. */
function useFocusOn(dep: unknown) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (dep) ref.current?.focus();
  }, [dep]);
  return ref;
}

/* ───────────── Quiz ───────────── */

export function Quiz() {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const done = i >= QUIZ.length;
  const q = QUIZ[i];
  const feedback = useFocusOn(picked != null ? i : null);
  const summary = useFocusOn(done);

  const choose = (n: number) => {
    if (picked != null) return;
    setPicked(n);
    if (n === q.answer) setScore((s) => s + 1);
  };
  const next = () => {
    if (i + 1 >= QUIZ.length && score >= 5) earn("quiz");
    setI(i + 1);
    setPicked(null);
  };

  if (done)
    return (
      <div className="c-enter" aria-live="polite">
        <p ref={summary} tabIndex={-1} className="c-h2 outline-none">
          {PLAY_QUIZ.score(score, QUIZ.length)}
        </p>
        <p className="c-lead mt-3">{score >= 5 ? PLAY_QUIZ.won : PLAY_QUIZ.notYet}</p>
        <button
          type="button"
          className="btn btn-dark mt-6"
          onClick={() => {
            setI(0);
            setScore(0);
            setPicked(null);
          }}
        >
          {PLAY_QUIZ.again}
        </button>
      </div>
    );

  return (
    <div>
      <div className="flex items-center justify-between gap-4">
        <p className="c-note c-num">{PLAY_QUIZ.progress(i + 1, QUIZ.length)}</p>
        <div className="w-32 sm:w-48">
          <Bar value={i + (picked != null ? 1 : 0)} max={QUIZ.length} label={PLAY_QUIZ.meter} />
        </div>
      </div>
      <h2 className="c-h3 mt-5 max-w-[40ch] text-[1.375rem]">{q.q}</h2>
      <ul className="mt-5 grid gap-2.5 sm:grid-cols-2" aria-label={PLAY_QUIZ.optionsLabel}>
        {q.options.map((o, n) => {
          const state = picked == null ? "" : n === q.answer ? "is-right" : n === picked ? "is-miss" : "is-dim";
          return (
            <li key={o}>
              <button type="button" className={`pl-opt ${state}`} onClick={() => choose(n)} aria-pressed={picked === n} disabled={picked != null && picked !== n && n !== q.answer}>
                {o}
              </button>
            </li>
          );
        })}
      </ul>
      {picked != null && (
        <div className="c-enter mt-6" aria-live="polite">
          <p ref={feedback} tabIndex={-1} className="c-text outline-none">
            <strong className="text-charcoal">{picked === q.answer ? PLAY_QUIZ.right : PLAY_QUIZ.wrong}</strong> {q.why}{" "}
            <a href={q.source.href} target="_blank" rel="noopener" className="c-link text-[0.9375rem]">
              {q.source.label}
            </a>
          </p>
          <button type="button" className="btn btn-dark mt-4" onClick={next}>
            {i + 1 < QUIZ.length ? PLAY_QUIZ.next : PLAY_QUIZ.finish}
          </button>
        </div>
      )}
    </div>
  );
}

/* ───────────── Match the nutrient ───────────── */

// A fixed shuffle so the answer is never in the same row as its nutrient.
const FOOD_ORDER = [2, 4, 0, 1, 3].map((n) => MATCH[n].food);

export function Match() {
  const [pairs, setPairs] = useState<Record<string, string>>({});
  const [chosen, setChosen] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const firstFree = MATCH.find((m) => !pairs[m.nutrient])?.nutrient ?? null;
  const active = checked ? null : (chosen ?? firstFree);
  const allPaired = MATCH.every((m) => pairs[m.nutrient]);
  const right = MATCH.filter((m) => pairs[m.nutrient] === m.food).length;
  const result = useFocusOn(checked);

  const pairFood = (food: string) => {
    if (checked || !active) return;
    const next: Record<string, string> = {};
    for (const [n, f] of Object.entries(pairs)) if (f !== food) next[n] = f;
    next[active] = food;
    setPairs(next);
    setChosen(null);
  };
  const check = () => {
    setChecked(true);
    if (right === MATCH.length) earn("match");
  };
  const reset = () => {
    setPairs({});
    setChosen(null);
    setChecked(false);
  };
  const owner = (food: string) => Object.entries(pairs).find(([, f]) => f === food)?.[0];

  return (
    <div>
      <p className="c-text">{PLAY_MATCH.hint}</p>
      <ul className="mt-5 grid gap-2.5" aria-label={PLAY_MATCH.nutrientsLabel}>
        {MATCH.map((m) => {
          const f = pairs[m.nutrient];
          const isActive = active === m.nutrient;
          const ok = checked && f === m.food;
          const miss = checked && f !== m.food;
          return (
            <li key={m.nutrient}>
              <button
                type="button"
                className={`pl-row ${isActive ? "is-active" : ""} ${ok ? "is-right" : ""} ${miss ? "is-miss" : ""}`}
                aria-pressed={isActive}
                aria-label={f ? PLAY_MATCH.paired(m.nutrient, f) : isActive ? PLAY_MATCH.selected(m.nutrient) : PLAY_MATCH.unpaired(m.nutrient)}
                disabled={checked}
                onClick={() => setChosen(m.nutrient)}
              >
                <span className="pl-row-name">{m.nutrient}</span>
                <span className="pl-row-food">{f ?? (isActive ? PLAY_MATCH.pickFood : "")}</span>
              </button>
              {checked && (
                <p className="c-note c-enter mt-1.5 px-2">{f === m.food ? PLAY_MATCH.right(m.note) : PLAY_MATCH.wrong(m.food, m.note)}</p>
              )}
            </li>
          );
        })}
      </ul>

      {!checked && (
        <>
          <ul className="mt-6 flex flex-wrap gap-2.5" aria-label={PLAY_MATCH.foodsLabel}>
            {FOOD_ORDER.map((f) => {
              const by = owner(f);
              return (
                <li key={f}>
                  <button type="button" className="c-chip pl-food" aria-label={by ? PLAY_MATCH.foodTaken(f, by) : f} aria-pressed={!!by} onClick={() => pairFood(f)}>
                    {f}
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button type="button" className="btn btn-dark" onClick={check} disabled={!allPaired}>
              {PLAY_MATCH.check}
            </button>
            {!allPaired && <span className="c-note">{PLAY_MATCH.checkHint}</span>}
          </div>
        </>
      )}

      {checked && (
        <div className="c-enter mt-6" aria-live="polite">
          <p ref={result} tabIndex={-1} className="c-h3 outline-none">
            {PLAY_MATCH.score(right, MATCH.length)} <span className="text-graphite">{right === MATCH.length ? PLAY_MATCH.won : PLAY_MATCH.notYet}</span>
          </p>
          <button type="button" className="btn btn-dark mt-4" onClick={reset}>
            {PLAY_MATCH.again}
          </button>
        </div>
      )}
    </div>
  );
}

/* ───────────── Memory match ───────────── */

function deal(): string[] {
  const d = [...MEMORY, ...MEMORY];
  for (let i = d.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
}

export function Memory() {
  const [deck, setDeck] = useState<string[]>(deal);
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const won = found.length === MEMORY.length;
  const status = useFocusOn(won);

  const again = () => {
    setDeck(deal());
    setOpen([]);
    setFound([]);
    setMoves(0);
  };
  useEffect(() => {
    if (open.length !== 2) return;
    const [a, b] = open;
    const match = deck[a] === deck[b];
    const t = setTimeout(() => {
      if (match) {
        const f = [...found, deck[a]];
        setFound(f);
        if (f.length === MEMORY.length) earn("memory");
      }
      setOpen([]);
    }, match ? 250 : 800);
    return () => clearTimeout(t);
  }, [open, deck, found]);

  const flip = (i: number) => {
    if (open.length === 2 || open.includes(i) || found.includes(deck[i])) return;
    setOpen([...open, i]);
    if (open.length === 1) setMoves((m) => m + 1);
  };

  return (
    <div>
      <p className="c-text">{PLAY_MEMORY.hint}</p>
      <ul className="pl-deck mt-5" aria-label={PLAY_MEMORY.gridLabel}>
        {deck.map((c, i) => {
          const isFound = found.includes(c);
          const shown = open.includes(i) || isFound;
          return (
            <li key={i}>
              <button
                type="button"
                onClick={() => flip(i)}
                disabled={isFound}
                aria-label={shown ? c : PLAY_MEMORY.faceDown(i + 1)}
                className={`pl-card ${shown ? "is-up" : ""} ${isFound ? "is-found" : ""}`}
              >
                {shown ? (
                  <span className="pl-card-face c-pop">
                    <FoodArt food={c} />
                    <span className="pl-card-name">{c}</span>
                    <span className="sr-only">{PLAY_FOOD_ALT[c as keyof typeof PLAY_FOOD_ALT]}</span>
                  </span>
                ) : (
                  <span className="pl-card-back" aria-hidden />
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <p ref={status} tabIndex={-1} className="c-note c-num mt-4 outline-none" aria-live="polite">
        {won ? PLAY_MEMORY.won(moves) : PLAY_MEMORY.progress(found.length, MEMORY.length, moves)}
      </p>
      {won && (
        <button type="button" className="btn btn-dark mt-4" onClick={again}>
          {PLAY_MEMORY.again}
        </button>
      )}
    </div>
  );
}

/* ───────────── 7-day challenge ───────────── */

export function Week() {
  const ticks = useList(WEEK_KEY);
  const start = useStartDate();
  const dayNo = start ? daysSince(start) + 1 : 0;
  const today = dayNo >= 1 && dayNo <= CHALLENGE.length ? dayNo : 0;

  const toggle = (d: number) => {
    const k = String(d);
    const next = ticks.includes(k) ? ticks.filter((t) => t !== k) : [...ticks, k];
    writeList(WEEK_KEY, next);
    if (!start && next.length > 0) setStartDate(todayISO());
    if (next.length === CHALLENGE.length) earn("week");
  };
  const fresh = () => {
    writeList(WEEK_KEY, []);
    setStartDate(null);
  };

  // Ticks saved before the start date existed still count: no date, so no day number, just the tally.
  const note = start ? (today ? PLAY_WEEK.todayIs(today) : PLAY_WEEK.past) : ticks.length === 0 ? PLAY_WEEK.startsOnTick : PLAY_WEEK.keepGoing;

  return (
    <div>
      <p className="c-text">{PLAY_WEEK.intro}</p>
      <div className="mt-5 flex items-center justify-between gap-4">
        <p className="c-h3" aria-live="polite">
          {note}
        </p>
        <p className="c-note c-num shrink-0">{PLAY_WEEK.count(ticks.length, CHALLENGE.length)}</p>
      </div>
      <div className="mt-3">
        <Bar value={ticks.length} max={CHALLENGE.length} label={PLAY_WEEK.meter} tone="save" />
      </div>
      <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
        {CHALLENGE.map((c) => (
          <li key={c.day} className={c.day === 7 ? "sm:col-span-2" : ""}>
            <label className="c-choice items-start">
              <input type="checkbox" className="sr-only" checked={ticks.includes(String(c.day))} onChange={() => toggle(c.day)} aria-label={PLAY_WEEK.tickLabel(c.day, c.task)} />
              <span className="c-tick" aria-hidden />
              <span className="min-w-0">
                <span className="c-note c-num block">
                  {PLAY_WEEK.day(c.day)}
                  {c.day === today && <strong className="ml-2 text-charcoal">{PLAY_WEEK.today}</strong>}
                </span>
                <span className="c-text mt-0.5 block text-[1.0625rem] font-medium text-inherit">{c.task}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>
      <p className="c-text mt-4">
        <Link href="/food-check" className="c-link">
          {PLAY_WEEK.foodCheckNote}
        </Link>
      </p>
      {ticks.length === CHALLENGE.length && <p className="c-text c-enter mt-5 font-semibold text-charcoal">{PLAY_WEEK.done}</p>}
      {ticks.length > 0 && (
        <div className="mt-6">
          <button type="button" className="c-link pl-link" onClick={fresh}>
            {PLAY_WEEK.fresh}
          </button>
          <p className="c-note mt-1">{PLAY_WEEK.freshNote}</p>
        </div>
      )}
    </div>
  );
}
