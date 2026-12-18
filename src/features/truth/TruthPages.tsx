/**
 * Truth world pages (v10 Care): What changed? (a dated public change log, worse changes included),
 * the evidence library (flagged off until science and counsel approve), and Your rights here
 * (consumer-rights page built to the 2026 e-commerce amendment). Server components; the only client
 * piece is the filter on the change log.
 *
 * Every statement on the rights page must be true today. Anything the company has not confirmed
 * (grievance officer, country of origin wording) is left out or shown as pending, never invented.
 */

import Link from "next/link";
import { CHANGES, KIND_LABEL } from "@/data/changes";
import { EVIDENCE } from "@/data/evidence";
import { toolCrumbs } from "@/data/universe";
import { COMPANY, GRIEVANCE } from "@/lib/site";
import { Care, CareHead, NextStep, Reveal, Slip, SlipRow, ToolHero } from "@/components/care";
import {
  CHANGED_HERO,
  CHANGED_LIST,
  CHANGED_NEXT,
  CHANGED_PRICE_RULE,
  CHANGED_PROMISES,
  DARK_PATTERNS,
  RESEARCH_HERO,
  RESEARCH_NEXT,
  RIGHTS_BUY,
  RIGHTS_HERO,
  RIGHTS_NEVER,
  RIGHTS_NEVER_MORE,
  RIGHTS_NEXT,
  RIGHTS_PROMISES,
  RIGHTS_STEPS,
} from "@/data/copy/truth";
import { ChangeList, type ChangeItem } from "./ChangeList";

const longDate = (iso: string) => new Date(iso + "T00:00:00Z").toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

type Crumbs = { href?: string; label: string }[];

/** A text-led first screen for pages with no photograph of their own. */
function TextHead({ title, lead, crumbs }: { title: string; lead: string; crumbs: Crumbs }) {
  return (
    <header className="wrap pt-5 pb-10 md:pt-8 lg:pb-14" aria-labelledby="page-title">
      <nav aria-label="Breadcrumb" className="mb-6 text-[0.875rem] text-graphite">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {crumbs.map((c, i) => (
            <li key={c.label} className="flex items-center gap-2">
              {i > 0 && <span aria-hidden>/</span>}
              {c.href ? (
                <Link href={c.href} className="transition-colors hover:text-accent">
                  {c.label}
                </Link>
              ) : (
                <span aria-current="page" className="text-charcoal">
                  {c.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>
      <h1 id="page-title" className="c-display max-w-[16ch]" data-split>
        {title}
      </h1>
      <p className="c-lead mt-5" data-rise>
        {lead}
      </p>
    </header>
  );
}

/* ───────── What changed? ───────── */

export function ChangesView() {
  const items: ChangeItem[] = CHANGES.map((c) => ({
    date: c.date,
    dateLabel: longDate(c.date),
    kind: c.kind,
    kindLabel: KIND_LABEL[c.kind],
    title: c.title,
    detail: c.detail,
    better: c.better,
  }));
  return (
    <Care>
      <ToolHero
        title={CHANGED_HERO.title}
        lead={CHANGED_HERO.lead}
        image={{ src: "/media/v10/tools/rights.webp", alt: CHANGED_HERO.imageAlt }}
        crumbs={toolCrumbs("/what-changed", "What changed?")}
      >
        <Link href={CHANGED_HERO.ctaHref} className="btn btn-dark">
          {CHANGED_HERO.ctaLabel}
        </Link>
      </ToolHero>

      <section className="wrap" aria-label="Our promises">
        <div className="max-w-[760px]">
          <Slip>
            {CHANGED_PROMISES.map((p) => (
              <SlipRow key={p.title} label={p.title} value={p.text} />
            ))}
          </Slip>
        </div>
      </section>

      <section className="wrap section-tight" aria-labelledby="log-h">
        <h2 id="log-h" className="c-h2 mb-8 max-w-[22ch]">
          {CHANGED_LIST.title}
        </h2>
        <ChangeList items={items} />
        <p className="c-note mt-8 max-w-[64ch]">{CHANGED_PRICE_RULE}</p>
      </section>

      <NextStep title={CHANGED_NEXT.title} text={CHANGED_NEXT.text} href={CHANGED_NEXT.href} cta={CHANGED_NEXT.cta} secondary={CHANGED_NEXT.secondary} />
    </Care>
  );
}

/* ───────── Evidence library (flagged) ───────── */

export function EvidenceView() {
  return (
    <Care>
      <TextHead title={RESEARCH_HERO.title} lead={RESEARCH_HERO.lead} crumbs={toolCrumbs("/evidence", "What the research says")} />
      <section className="wrap" aria-label="Findings">
        <ul className="grid max-w-[900px] gap-3">
          {EVIDENCE.map((e) => (
            <li key={e.ingredient + e.question} className="c-field p-6 md:p-8">
              <p className="c-note">{e.ingredient}</p>
              <h2 className="c-h3 mt-1">{e.question}</h2>
              <p className="c-text mt-2 max-w-[64ch]">{e.finding}</p>
              <Reveal summary={`${RESEARCH_HERO.howSure}: ${e.certainty[0].toUpperCase() + e.certainty.slice(1)}`} className="mt-4 !bg-[var(--c-raised)]">
                <p className="c-text">
                  <strong className="text-charcoal">{RESEARCH_HERO.limits}.</strong> {e.limits}
                </p>
                <p className="c-text mt-3">
                  <strong className="text-charcoal">{RESEARCH_HERO.sources}.</strong>{" "}
                  {e.refs.map((r, i) => (
                    <span key={r.href}>
                      {i > 0 && ", "}
                      <a href={r.href} target="_blank" rel="noopener" className="c-link">
                        {r.label}
                      </a>
                    </span>
                  ))}
                </p>
              </Reveal>
            </li>
          ))}
        </ul>
      </section>
      <NextStep title={RESEARCH_NEXT.title} text={RESEARCH_NEXT.text} href={RESEARCH_NEXT.href} cta={RESEARCH_NEXT.cta} secondary={RESEARCH_NEXT.secondary} />
    </Care>
  );
}

/* ───────── Your rights here ───────── */

export function RightsView() {
  const officer = GRIEVANCE.name && GRIEVANCE.email;
  const S = RIGHTS_STEPS;
  return (
    <Care>
      <ToolHero
        title={RIGHTS_HERO.title}
        lead={RIGHTS_HERO.lead}
        image={{ src: "/media/v10/tools/rights.webp", alt: RIGHTS_HERO.imageAlt }}
        crumbs={toolCrumbs("/consumer-rights", "Your rights here")}
        meta={[...RIGHTS_HERO.meta]}
      >
        <Link href={RIGHTS_HERO.ctaHref} className="btn btn-dark">
          {RIGHTS_HERO.cta}
        </Link>
      </ToolHero>

      <section className="wrap" aria-label="What you can count on">
        <ul className="grid gap-3 md:grid-cols-3">
          {RIGHTS_PROMISES.map((p, i) => (
            <li key={p.title} className={`t-promise ${i === 1 ? "c-deep" : "c-field"}`}>
              <h2 className="c-h3">{p.title}</h2>
              <p className="c-text mt-2">{p.text}</p>
            </li>
          ))}
        </ul>
        <div className="mt-3 max-w-[760px]">
          <Reveal summary={RIGHTS_BUY.summary}>
            <p className="c-text">
              <strong className="text-charcoal">{RIGHTS_BUY.seller}.</strong> {COMPANY.legalName}, {COMPANY.street}, {COMPANY.locality}, {COMPANY.region} {COMPANY.postalCode}.
            </p>
            <p className="c-text mt-3">
              <strong className="text-charcoal">{RIGHTS_BUY.bestBefore}.</strong> {RIGHTS_BUY.bestBeforeText}
            </p>
          </Reveal>
        </div>
      </section>

      <section className="wrap section-tight" aria-labelledby="complain-h">
        <CareHead id="complain-h" title={S.title} lead={S.lead} />
        <ol className="t-steps mt-8">
          <li className="t-step">
            <span aria-hidden className="t-dot" />
            <div className="t-step-body c-field">
              <h3 className="c-h3">{S.tell.title}</h3>
              <p className="c-text mt-2">
                {S.tell.before}{" "}
                <Link href="/contact" className="c-link">
                  {S.tell.contact}
                </Link>{" "}
                {S.tell.mid}{" "}
                <a href={`mailto:${COMPANY.email}`} className="c-link">
                  {COMPANY.email}
                </a>
                . {S.tell.after}
              </p>
            </div>
          </li>
          <li className="t-step">
            <span aria-hidden className="t-dot" />
            <div className="t-step-body c-field">
              <h3 className="c-h3">{S.officer.title}</h3>
              <p className="c-text mt-2">
                {officer ? (
                  <>
                    {GRIEVANCE.name},{" "}
                    <a href={`mailto:${GRIEVANCE.email}`} className="c-link">
                      {GRIEVANCE.email}
                    </a>
                    {GRIEVANCE.landline && <>, {S.officer.landline} {GRIEVANCE.landline}</>}
                    {GRIEVANCE.mobile && <>, {S.officer.mobile} {GRIEVANCE.mobile}</>}.
                  </>
                ) : (
                  S.officer.pending
                )}
              </p>
            </div>
          </li>
          <li className="t-step">
            <span aria-hidden className="t-dot" />
            <div className="t-step-body c-field">
              <h3 className="c-h3">{S.escalate.title}</h3>
              <p className="c-text mt-2">
                {S.escalate.before}{" "}
                <a href="https://consumerhelpline.gov.in" target="_blank" rel="noopener" className="c-link">
                  consumerhelpline.gov.in
                </a>
                . {S.escalate.mid}{" "}
                <a href="https://edaakhil.nic.in" target="_blank" rel="noopener" className="c-link">
                  e-Daakhil
                </a>
                .
              </p>
            </div>
          </li>
        </ol>
      </section>

      <section className="wrap section-tight" aria-labelledby="never-h">
        <div className="c-raised t-never p-6 md:p-10">
          <CareHead id="never-h" title={RIGHTS_NEVER.title} lead={RIGHTS_NEVER.lead} />
          <ul className="t-never-grid mt-8">
            {DARK_PATTERNS.slice(0, RIGHTS_NEVER_MORE.first).map(([k, v]) => (
              <li key={k} className="t-never-item">
                <p className="c-text">
                  <strong className="font-semibold text-charcoal">{k}.</strong> {v}
                </p>
              </li>
            ))}
          </ul>
          <Reveal summary={RIGHTS_NEVER_MORE.summary(DARK_PATTERNS.length)} className="mt-6">
            <ul className="t-never-grid">
              {DARK_PATTERNS.slice(RIGHTS_NEVER_MORE.first).map(([k, v]) => (
                <li key={k} className="t-never-item">
                  <p className="c-text">
                    <strong className="font-semibold text-charcoal">{k}.</strong> {v}
                  </p>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      <NextStep title={RIGHTS_NEXT.title} text={RIGHTS_NEXT.text} href={RIGHTS_NEXT.href} cta={RIGHTS_NEXT.cta} secondary={RIGHTS_NEXT.secondary} />
    </Care>
  );
}
