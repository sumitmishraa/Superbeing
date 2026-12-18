"use client";

/**
 * The change log with filter chips. The entries arrive as props from src/data/changes.ts (the page
 * is a server component); this island only decides which ones to show.
 */

import { useState } from "react";
import { CHANGED_FILTERS, CHANGED_LIST } from "@/data/copy/truth";

export interface ChangeItem {
  date: string;
  dateLabel: string;
  kind: string;
  kindLabel: string;
  title: string;
  detail: string;
  better?: boolean;
}

type FilterId = (typeof CHANGED_FILTERS)[number]["id"];

const match = (c: ChangeItem, f: FilterId) => {
  if (f === "better") return c.better === true;
  if (f === "worse") return c.better === false;
  if (f === "price") return c.kind === "price";
  if (f === "range") return c.kind === "range";
  return true;
};

export function ChangeList({ items }: { items: ChangeItem[] }) {
  const [f, setF] = useState<FilterId>("all");
  const shown = items.filter((c) => match(c, f));
  return (
    <div className="t-log">
      <div className="t-log-side">
        <div role="group" aria-label={CHANGED_LIST.filterLabel} className="flex flex-wrap gap-2">
          {CHANGED_FILTERS.map((o) => (
            <button key={o.id} type="button" className="c-chip" aria-pressed={f === o.id} onClick={() => setF(o.id)}>
              {o.label}
            </button>
          ))}
        </div>
        <p className="c-note mt-3" aria-live="polite">
          {CHANGED_LIST.showing(shown.length)}
        </p>
      </div>
      {shown.length === 0 ? (
        <p className="c-text">{CHANGED_LIST.empty}</p>
      ) : (
        <ol className="t-log-list">
          {shown.map((c) => (
            <li key={c.date + c.title} className="t-entry">
              <p className="t-entry-date c-num">
                <time dateTime={c.date}>{c.dateLabel}</time>
              </p>
              <div className="t-entry-body">
                <p className="c-note">
                  {c.kindLabel}
                  {c.better === true && <strong className="t-tag t-tag-better">{CHANGED_LIST.better}</strong>}
                  {c.better === false && <strong className="t-tag t-tag-worse">{CHANGED_LIST.worse}</strong>}
                </p>
                <h3 className="c-h3 mt-1">{c.title}</h3>
                <p className="c-text mt-1.5 max-w-[62ch]">{c.detail}</p>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
