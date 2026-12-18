"use client";

/**
 * Get Me Sorted (v9, Life world; v10 Care look). Say what you need and a monthly budget; we prepare a
 * plan from the same rules as Just Show Me One and the stack check. You review it, change it, and add
 * it to your bag yourself. Nothing is ever bought or charged from this page.
 */

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { prepareCart, type PrepareResult } from "@/engines/prepare";
import { PRODUCT_BY_SLUG, formatINR } from "@/data/products";
import { toolCrumbs } from "@/data/universe";
import { useStore, type CartLine } from "@/lib/store";
import { perDayLabel, perServe, quote } from "@/lib/pricing";
import { track } from "@/lib/analytics";
import { whatsappLink } from "@/lib/api";
import { Disclaimer } from "@/components/sb/Kit";
import {
  Bar,
  Care,
  NextStep,
  Reveal,
  Segmented,
  Slip,
  SlipHead,
  SlipRow,
  SlipTotal,
  ToolHero,
} from "@/components/care";
import { PlanCard } from "@/components/care/PlanCard";
import {
  SORTED_HERO as HERO,
  SORTED_NEXT as NEXT,
  SORTED_PLAN as PLAN,
  SORTED_STEPS as STEPS,
  SORTED_SUMMARY as SUM,
} from "@/data/copy/sorted";

const BUDGETS: [string, number | null][] = [
  ["₹2,500", 2500],
  ["₹4,000", 4000],
  ["₹6,000", 6000],
  ["No limit", null],
];
const EXAMPLES: readonly string[] = STEPS.need.examples;
type Safety = "none" | "pregnant" | "medication";
type BudgetKey = string;
const NONE_KEY = "none";
const CUSTOM_KEY = "custom";
const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

interface Plan {
  result: PrepareResult;
  lines: CartLine[];
  monthly: boolean;
  budget: number | null;
}

/** Scroll smoothly unless the shopper (or a still mode) asked for no motion. */
function scrollTo(el: HTMLElement | null) {
  if (!el) return;
  const still =
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    ["express", "calm", "accessible", "minimal"].includes(
      document.documentElement.dataset.mode ?? "",
    );
  el.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
}

const dayLabel = (days: number) =>
  new Date(Date.now() + days * 864e5).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "long",
  });

function StepCard({
  id,
  step,
  title,
  hint,
  children,
  headingRef,
}: {
  id: string;
  step: string;
  title: string;
  hint: string;
  children: React.ReactNode;
  headingRef?: React.Ref<HTMLHeadingElement>;
}) {
  return (
    <section
      className="c-field s-step-card"
      aria-labelledby={`${id}-h`}
      id={id}
    >
      <h2
        id={`${id}-h`}
        className="c-h2 max-w-[24ch]"
        tabIndex={-1}
        ref={headingRef}
      >
        <span className="sr-only">{step}: </span>
        {title}
      </h2>
      <p className="c-text mt-2">{hint}</p>
      <div className="mt-5">{children}</div>
    </section>
  );
}

export function GetMeSortedView() {
  const ids = useId();
  const orders = useStore((s) => s.orders);
  const addToCart = useStore((s) => s.addToCart);
  const [request, setRequest] = useState("");
  const [budgetKey, setBudgetKey] = useState<BudgetKey>("4000");
  const [custom, setCustom] = useState("");
  const [safety, setSafety] = useState<Safety>("none");
  const [plan, setPlan] = useState<Plan | null>(null);
  const [added, setAdded] = useState(false);
  const [runId, setRunId] = useState(0);
  const [errors, setErrors] = useState<{ need?: boolean; custom?: boolean }>(
    {},
  );

  const needRef = useRef<HTMLTextAreaElement>(null);
  const customRef = useRef<HTMLInputElement>(null);
  const budgetHeadRef = useRef<HTMLHeadingElement>(null);
  const planHeadRef = useRef<HTMLHeadingElement>(null);
  const planRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const customValue = Number(custom.replace(/\D/g, ""));
  const budget: number | null =
    budgetKey === CUSTOM_KEY
      ? customValue > 0
        ? customValue
        : null
      : budgetKey === NONE_KEY
        ? null
        : Number(budgetKey);

  const prepare = () => {
    const text = request.trim();
    const next: typeof errors = {};
    if (!text) next.need = true;
    if (budgetKey === CUSTOM_KEY && !(customValue > 0)) next.custom = true;
    setErrors(next);
    if (next.need) return needRef.current?.focus();
    if (next.custom) return customRef.current?.focus();
    const r = prepareCart({
      request: text,
      budget,
      safety,
      recentOrders: orders.flatMap((o) =>
        o.lines.map((l) => ({ slug: l.slug, at: o.placedAt })),
      ),
    });
    setPlan({ result: r, lines: r.lines, monthly: false, budget });
    setAdded(false);
    setRunId((n) => n + 1);
    track("get_me_sorted", {
      status: r.status,
      items: r.lines.length,
      budget: budget ?? "none",
    });
  };

  // The plan appears after a tap: bring it into view and move focus to its heading.
  useEffect(() => {
    if (!runId) return;
    scrollTo(planRef.current);
    planHeadRef.current?.focus({ preventScroll: true });
  }, [runId]);

  const lines: CartLine[] = useMemo(
    () =>
      plan ? plan.lines.map((l) => ({ ...l, subscribe: plan.monthly })) : [],
    [plan],
  );
  const q = useMemo(() => quote(lines, null), [lines]);

  const setLines = (fn: (l: CartLine[]) => CartLine[]) => {
    setPlan((p) => (p ? { ...p, lines: fn(p.lines) } : p));
    setAdded(false);
  };
  const addAll = () => {
    if (!plan || !lines.length) return;
    lines.forEach((l, i) =>
      addToCart(l.slug, {
        qty: l.qty,
        option: l.option,
        subscribe: l.subscribe,
        open: i === lines.length - 1,
      }),
    );
    setAdded(true);
    track("get_me_sorted_add", { items: lines.length });
  };

  const focusNeed = () => needRef.current?.focus({ preventScroll: true });
  const backToBudget = () => {
    scrollTo(document.getElementById(`${ids}-budget`));
    budgetHeadRef.current?.focus({ preventScroll: true });
  };
  const backToStart = () => {
    scrollTo(formRef.current);
    focusNeed();
  };

  const safetyLabel =
    STEPS.know.options.find((o) => o.key === safety)?.label ?? "";
  const budgetLabel = budget == null ? SUM.noLimit : inr(budget);
  const result = plan?.result;
  const saved = q.savings.monthly + q.savings.routine + q.savings.pack;
  const overBudget = !!plan && plan.budget != null && q.total > plan.budget;

  return (
    <Care>
      <ToolHero
        title={HERO.title}
        lead={HERO.lead}
        image={{
          src: "/media/v10/tools/get-me-sorted.webp",
          alt: HERO.imageAlt,
        }}
        crumbs={toolCrumbs("/get-me-sorted", "Get me sorted")}
        meta={[...HERO.meta]}
      >
        <a href={`#${ids}-need`} className="btn btn-dark" onClick={focusNeed}>
          {HERO.cta}
        </a>
      </ToolHero>

      <div className="wrap pb-10">
        <form
          ref={formRef}
          className="grid items-start gap-6 lg:grid-cols-12 lg:gap-10"
          noValidate
          onSubmit={(e) => {
            e.preventDefault();
            prepare();
          }}
        >
          <div className="grid gap-5 lg:col-span-7">
            {/* Step 1: the need. Chips fill the box; they never submit. */}
            <StepCard
              id={`${ids}-need`}
              step={STEPS.need.step}
              title={STEPS.need.title}
              hint={STEPS.need.hint}
            >
              <label htmlFor={`${ids}-text`} className="sr-only">
                {STEPS.need.label}
              </label>
              <textarea
                id={`${ids}-text`}
                ref={needRef}
                rows={3}
                maxLength={300}
                className="c-input s-area"
                value={request}
                placeholder={STEPS.need.placeholder}
                aria-invalid={errors.need || undefined}
                aria-describedby={errors.need ? `${ids}-need-err` : undefined}
                onChange={(e) => {
                  setRequest(e.target.value);
                  if (errors.need) setErrors((x) => ({ ...x, need: false }));
                }}
              />
              {errors.need && (
                <p
                  id={`${ids}-need-err`}
                  role="alert"
                  className="mt-2 font-medium text-charcoal"
                >
                  {STEPS.need.error}
                </p>
              )}
              <p className="c-note mt-4">{STEPS.need.tryLabel}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {EXAMPLES.map((x) => (
                  <button
                    key={x}
                    type="button"
                    className="c-chip"
                    aria-pressed={request === x}
                    onClick={() => {
                      setRequest(x);
                      setErrors((e) => ({ ...e, need: false }));
                      focusNeed();
                    }}
                  >
                    {x}
                  </button>
                ))}
              </div>
            </StepCard>

            {/* Step 2: the monthly budget. */}
            <StepCard
              id={`${ids}-budget`}
              step={STEPS.budget.step}
              title={STEPS.budget.title}
              hint={STEPS.budget.hint}
              headingRef={budgetHeadRef}
            >
              <Segmented
                label={STEPS.budget.group}
                className="s-budget"
                value={budgetKey}
                onChange={(v) => {
                  setBudgetKey(v);
                  setErrors((e) => ({ ...e, custom: false }));
                }}
                options={[
                  ...BUDGETS.map(([label, v]) => ({
                    value: v == null ? NONE_KEY : String(v),
                    label: v == null ? STEPS.budget.none : label,
                  })),
                  { value: CUSTOM_KEY, label: STEPS.budget.custom },
                ]}
              />
              {budgetKey === CUSTOM_KEY && (
                <div className="c-enter mt-4 max-w-[22rem]">
                  <label
                    htmlFor={`${ids}-custom`}
                    className="c-text font-medium text-charcoal"
                  >
                    {STEPS.budget.customLabel}
                  </label>
                  <div className="s-rupee mt-2">
                    <span aria-hidden>₹</span>
                    <input
                      id={`${ids}-custom`}
                      ref={customRef}
                      inputMode="numeric"
                      autoComplete="off"
                      maxLength={6}
                      className="c-input"
                      placeholder={STEPS.budget.customPlaceholder}
                      value={custom}
                      aria-invalid={errors.custom || undefined}
                      aria-describedby={
                        errors.custom ? `${ids}-custom-err` : undefined
                      }
                      onChange={(e) => {
                        setCustom(e.target.value.replace(/\D/g, ""));
                        setErrors((x) => ({ ...x, custom: false }));
                      }}
                    />
                  </div>
                  {errors.custom && (
                    <p
                      id={`${ids}-custom-err`}
                      role="alert"
                      className="mt-2 font-medium text-charcoal"
                    >
                      {STEPS.budget.error}
                    </p>
                  )}
                </div>
              )}
            </StepCard>

            {/* Step 3: what we should know, each with why we ask. */}
            <StepCard
              id={`${ids}-know`}
              step={STEPS.know.step}
              title={STEPS.know.title}
              hint={STEPS.know.hint}
            >
              <div
                role="radiogroup"
                aria-label={STEPS.know.group}
                className="grid gap-2.5"
              >
                {STEPS.know.options.map((o) => (
                  <label key={o.key} className="c-choice s-choice">
                    <input
                      type="radio"
                      name={`${ids}-safety`}
                      className="sr-only"
                      checked={safety === o.key}
                      onChange={() => setSafety(o.key)}
                    />
                    <span className="c-tick" aria-hidden />
                    <span className="min-w-0">
                      <span className="block font-semibold">{o.label}</span>
                      <span className="c-note mt-0.5 block">{o.why}</span>
                    </span>
                  </label>
                ))}
              </div>
            </StepCard>
          </div>

          {/* What you told us, as a slip. The one button lives here. */}
          <aside
            className="lg:sticky lg:top-28 lg:col-span-5"
            aria-label={SUM.title}
          >
            <Slip>
              <SlipHead>{SUM.title}</SlipHead>
              <SlipRow
                label={SUM.need}
                value={
                  <span className="s-val">{request.trim() || SUM.empty}</span>
                }
              />
              <SlipRow
                label={SUM.budget}
                value={
                  <span className="s-val">
                    {budgetKey === CUSTOM_KEY && !(customValue > 0)
                      ? SUM.empty
                      : budgetLabel}
                  </span>
                }
              />
              <SlipRow
                label={SUM.know}
                value={<span className="s-val">{safetyLabel}</span>}
              />
            </Slip>
            <button type="submit" className="btn btn-dark mt-6 w-full">
              {SUM.submit}
            </button>
            <p className="c-note mt-3 text-center">{SUM.calm}</p>
          </aside>
        </form>
      </div>

      {/* The plan. Focus moves to its heading when it arrives, which announces it; no live region on the
          whole section, or every quantity change would re-read the plan. Each stepper announces its own count. */}
      <section
        ref={planRef}
        aria-labelledby={plan ? `${ids}-plan-h` : undefined}
        className="wrap scroll-mt-24 pb-10"
      >
        {plan && result && (
          <div className="c-enter grid items-start gap-x-12 gap-y-8 lg:grid-cols-12 lg:grid-rows-[auto_1fr]">
            <div className="flex flex-col gap-5 lg:col-span-5 lg:row-start-1">
              <h2
                id={`${ids}-plan-h`}
                ref={planHeadRef}
                tabIndex={-1}
                className="c-h2 max-w-[18ch] outline-none"
              >
                {PLAN.heading[result.status]}
              </h2>
              <p className="c-lead">
                {result.status === "ready" ? PLAN.readyLead : result.message}
              </p>

              {result.status === "over-budget" && (
                <div>
                  <button
                    type="button"
                    className="btn btn-dark"
                    onClick={backToBudget}
                  >
                    {PLAN.raiseBudget}
                  </button>
                </div>
              )}

              {result.status === "expert" && (
                <div className="c-deep s-expert">
                  <h3 className="c-h3">{PLAN.expertTitle}</h3>
                  <p className="c-text mt-2">{PLAN.expertText}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
                    <a
                      href={whatsappLink(PLAN.expertPrefill)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-light"
                    >
                      {PLAN.expertWhatsApp}
                    </a>
                    <Link href="/contact?topic=expert" className="c-link">
                      {PLAN.expertForm}
                    </Link>
                  </div>
                </div>
              )}

              {result.status !== "ready" && result.status !== "over-budget" && (
                <div>
                  <button
                    type="button"
                    className="btn btn-off"
                    onClick={backToStart}
                  >
                    {PLAN.startAgain}
                  </button>
                </div>
              )}
            </div>

            {/* Caveats sit after the slip on a phone, under the heading on desktop. */}
            <div className="lg:col-span-5 lg:row-start-2 lg:col-start-1 max-lg:order-last">
              <div>
                <div className="grid gap-3">
                  {result.leftOut.length > 0 && (
                    <Reveal summary={PLAN.leftOut} defaultOpen={result.status === "ready"}>
                      <ul className="grid gap-3">
                        {result.leftOut.map((l) => (
                          <li key={l.slug + l.reason}>
                            <p className="font-semibold text-charcoal">
                              {PRODUCT_BY_SLUG[l.slug]?.name ?? l.slug}
                            </p>
                            <p className="c-text">{l.reason}</p>
                          </li>
                        ))}
                      </ul>
                      <p className="mt-3">
                        <Link href="/contact?topic=expert" className="c-link">
                          {PLAN.askTeam}
                        </Link>
                      </p>
                    </Reveal>
                  )}
                  {result.food.length > 0 && (
                    <Reveal
                      summary={PLAN.food}
                      defaultOpen={result.status === "food-first"}
                    >
                      <ul className="c-text grid list-disc gap-1.5 pl-5">
                        {result.food.map((f) => (
                          <li key={f}>{f}</li>
                        ))}
                      </ul>
                      <p className="mt-3">
                        <Link href="/food-check" className="c-link">
                          {PLAN.foodLink}
                        </Link>
                      </p>
                    </Reveal>
                  )}
                  <Disclaimer className="mt-2" />
                </div>
              </div>
            </div>

            {result.status === "ready" && (
              <div className="lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1">
                <Slip label={PLAN.slipHead}>
                  <SlipHead>{PLAN.slipHead}</SlipHead>

                  {plan.budget != null && lines.length > 0 && (
                    <div className="mt-3 mb-5">
                      <p className="c-num mb-2 flex flex-wrap justify-between gap-x-3 font-semibold">
                        <span>{PLAN.budgetLabel}</span>
                        <span className={overBudget ? "text-haldi" : ""}>
                          {PLAN.budgetOf(inr(q.total), inr(plan.budget))}
                        </span>
                      </p>
                      <Bar
                        value={q.total}
                        max={plan.budget}
                        label={PLAN.budgetLabel}
                        tone={overBudget ? "over" : "accent"}
                      />
                      {overBudget && <p className="c-note mt-2">{PLAN.over}</p>}
                    </div>
                  )}

                  {lines.length === 0 ? (
                    <div className="my-4">
                      <p className="c-text">{PLAN.empty}</p>
                      <button
                        type="button"
                        className="btn btn-off mt-3"
                        onClick={backToStart}
                      >
                        {PLAN.startAgain}
                      </button>
                    </div>
                  ) : (
                    <ul className="my-4 grid gap-3">
                      {lines.map((l) => {
                        const p = PRODUCT_BY_SLUG[l.slug];
                        if (!p) return null;
                        return (
                          <li key={l.slug + l.option}>
                            <PlanCard
                              product={p}
                              reason={
                                result.why.find((w) => w.slug === l.slug)
                                  ?.reason
                              }
                              qty={l.qty}
                              subscribe={l.subscribe}
                              perDay={perDayLabel(
                                perServe(p, l.option, l.subscribe),
                              )}
                              onQty={plan.monthly ? undefined : (n) =>
                                setLines((all) =>
                                  all.map((x) =>
                                    x.slug === l.slug && x.option === l.option
                                      ? { ...x, qty: n }
                                      : x,
                                  ),
                                )
                              }
                              onRemove={() =>
                                setLines((all) =>
                                  all.filter(
                                    (x) =>
                                      !(
                                        x.slug === l.slug &&
                                        x.option === l.option
                                      ),
                                  ),
                                )
                              }
                            />
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  {lines.length > 0 && (
                    <>
                      <label className="c-choice s-choice mb-4">
                        <input
                          type="checkbox"
                          className="sr-only"
                          checked={plan.monthly}
                          onChange={(e) => {
                            const on = e.target.checked;
                            setPlan((p) =>
                              p
                                ? {
                                    ...p,
                                    monthly: on,
                                    lines: on
                                      ? p.lines.map((x) => ({ ...x, qty: 1 }))
                                      : p.lines,
                                  }
                                : p,
                            );
                            setAdded(false);
                          }}
                        />
                        <span className="c-tick" aria-hidden />
                        <span className="min-w-0">
                          <span className="block font-semibold">
                            {PLAN.monthlyTitle}
                          </span>
                          <span className="c-note mt-0.5 block">
                            {PLAN.monthlyText}
                          </span>
                          {plan.monthly && (
                            <span className="c-note mt-1 block">
                              {PLAN.monthlyOne}{" "}
                              {PLAN.monthlyDates(dayLabel(4), dayLabel(34))}
                            </span>
                          )}
                        </span>
                      </label>

                      <SlipRow
                        label={PLAN.itemsRow}
                        value={formatINR(q.listTotal)}
                      />
                      {saved > 0 && (
                        <SlipRow
                          label={PLAN.saveRow}
                          value={`−${formatINR(saved)}`}
                          emphasis="save"
                        />
                      )}
                      <SlipRow
                        label={PLAN.deliveryRow}
                        value={
                          q.deliveryFee ? formatINR(q.deliveryFee) : PLAN.free
                        }
                        hint={q.deliveryFee ? PLAN.deliveryHint : undefined}
                      />
                      <SlipTotal
                        label={PLAN.total}
                        value={formatINR(q.total)}
                      />
                      <p className="c-note mt-4">{PLAN.codHint}</p>
                    </>
                  )}
                </Slip>

                {lines.length > 0 && (
                  <div className="mt-6">
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                      <button
                        type="button"
                        className="btn"
                        onClick={addAll}
                        disabled={added}
                      >
                        {added
                          ? PLAN.added
                          : lines.length === 1
                            ? PLAN.addOne
                            : PLAN.addMany(lines.length)}
                      </button>
                      {added && (
                        <Link href="/cart" className="c-link">
                          {PLAN.review}
                        </Link>
                      )}
                    </div>
                    <p className="c-note mt-3">{PLAN.addNote}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      <NextStep
        title={NEXT.title}
        text={NEXT.text}
        href="/food-check"
        cta={NEXT.cta}
        image={{ src: "/media/v10/tools/food-check.webp", alt: NEXT.imageAlt }}
        secondary={{ href: "/my-space", label: NEXT.secondary }}
      />
    </Care>
  );
}
