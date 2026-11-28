"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { NEED_BY_ID, type NeedId } from "@/data/products";
import { Flip, gsap, reduceMotion } from "@/lib/gsap";
import { Icon, ProductCard } from "@/components/ui";
import { FILTER_KEYS, FORMATS, LINES, PER_PAGE, SORTS, filterProducts, type FilterDraft } from "./filters";
import { FilterDrawer } from "./FilterDrawer";
import { NeedNav } from "./NeedNav";
import { Pagination } from "./Pagination";

/**
 * /shop: editorial header, need cards, a sticky toolbar (who it is for, format, filters, sort), the
 * grid with two guidance tiles, and pagination.
 * Every change rewrites the URL query; the grid re-sorts with a GSAP Flip animation.
 */
export function ShopView() {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const grid = useRef<HTMLUListElement>(null);
  const flip = useRef<Flip.FlipState | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [draft, setDraft] = useState<FilterDraft>({});

  const get = (k: string) => sp.get(k) ?? "";
  const need = get("need") as NeedId | "";
  const sort = get("sort") || "need";
  const list = useMemo(() => filterProducts((k) => sp.get(k) ?? ""), [sp]);
  const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Number(sp.get("page")) || 1));
  const pageList = list.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const activeFilters = FILTER_KEYS.filter((k) => get(k)).length;
  const needInfo = need ? NEED_BY_ID[need] : null;
  const title = needInfo ? needInfo.name : get("status") === "coming-soon" ? "Coming soon" : get("line") === "women" ? "For her" : get("line") === "men" ? "For him" : "All products";

  /** Writes a new query, first recording the grid's layout so the change can animate. */
  const replaceQuery = (next: URLSearchParams) => {
    if (grid.current && !reduceMotion()) flip.current = Flip.getState(grid.current.children);
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };
  /** Sets or clears one query value; any change other than the page goes back to page 1. */
  const setParam = (k: string, v: string | null) => {
    const next = new URLSearchParams(sp.toString());
    if (!v) next.delete(k);
    else next.set(k, v);
    if (k !== "page") next.delete("page");
    replaceQuery(next);
  };
  const setSort = (value: string) => setParam("sort", value === "need" ? null : value);

  useLayoutEffect(() => {
    if (!flip.current || !grid.current) return;
    Flip.from(flip.current, {
      duration: 0.7,
      ease: "expo.inOut",
      absolute: true,
      stagger: 0.02,
      onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.04, ease: "expo.out", delay: 0.2 }),
    });
    flip.current = null;
  }, [list]);

  const openFilters = () => {
    setDraft(Object.fromEntries(FILTER_KEYS.map((k) => [k, sp.get(k) ?? ""])) as FilterDraft);
    setDrawerOpen(true);
  };
  const draftResults = filterProducts((k) => ((FILTER_KEYS as readonly string[]).includes(k) ? draft[k as keyof FilterDraft] || "" : sp.get(k) || "")).length;
  const applyDraft = () => {
    const next = new URLSearchParams(sp.toString());
    for (const k of FILTER_KEYS) {
      if (draft[k]) next.set(k, draft[k]!);
      else next.delete(k);
    }
    replaceQuery(next);
    setDrawerOpen(false);
  };

  const line = get("line");
  const format = get("format");
  const liveCount = list.filter((p) => p.status === "live").length;

  return (
    <div className="pb-24">
      {/* Hero banner: real people on the right, the promise on a navy wash on the left. */}
      <section className="wrap pt-6 md:pt-10" aria-labelledby="shop-title">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-night">
          <Image src="/media/v6/hero/indian-vegetarian-complete.webp" alt="Lentils, spinach, lemon and algae in a sunlit splash of water" fill priority sizes="(min-width: 1320px) 1272px, 100vw" className="-z-10 object-cover object-right" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(2_29_66/0.94)_0%,rgb(2_29_66/0.78)_38%,rgb(2_29_66/0.05)_75%)] max-md:bg-[linear-gradient(180deg,rgb(2_29_66/0.25),rgb(2_29_66/0.92)_70%)]" />
          <div className="flex min-h-[19rem] flex-col justify-end gap-4 p-6 text-white md:min-h-[24rem] md:max-w-[58%] md:justify-center md:p-12">
            <p className="text-[0.75rem] font-semibold tracking-[0.16em] text-sky-2 uppercase">{needInfo ? "Shop by need" : "The range"}</p>
            <h1 id="shop-title" className="font-display text-[clamp(2.4rem,1.3rem+3.6vw,4.5rem)] leading-[0.98] font-bold tracking-[-0.04em] text-white">
              {needInfo ? (
                needInfo.name
              ) : (
                <>
                  Every formula, <em className="font-serif font-normal text-sky-2">every dose.</em>
                </>
              )}
            </h1>
            <p className="max-w-[30rem] text-[1rem] leading-relaxed text-white/80">
              {needInfo ? needInfo.question : title === "All products" ? "Built for one specific need each, with every active printed on the front of the pack." : title}
            </p>
          </div>
        </div>

        <div className="mt-10">
          <NeedNav need={need} onChange={(n) => setParam("need", n)} />
        </div>
      </section>

      {/* Sticky toolbar: who it is for, format, filters, sort. */}
      <div className="sticky top-[var(--sticky-top,var(--header-h))] z-30 mt-8 transition-[top] duration-300 border-y border-line bg-snow/90 backdrop-blur-md">
        <div className="wrap flex items-center gap-3 py-3">
          <div role="group" aria-label="Who it is for" className="hidden shrink-0 rounded-full bg-off p-1 md:flex">
            {[{ id: "", label: "All" }, ...LINES].map((l) => (
              <button
                key={l.id || "all"}
                type="button"
                onClick={() => setParam("line", l.id || null)}
                aria-pressed={line === l.id}
                className="rounded-full px-3.5 py-1.5 text-[0.8125rem] text-charcoal transition-colors aria-pressed:bg-charcoal aria-pressed:text-snow"
              >
                {l.label.replace("For everyone", "Everyone")}
              </button>
            ))}
          </div>
          <div className="no-scrollbar flex min-w-0 flex-1 gap-2 overflow-x-auto">
            {FORMATS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setParam("format", format === f.id ? null : f.id)}
                aria-pressed={format === f.id}
                className="shrink-0 rounded-full border border-line px-3.5 py-1.5 text-[0.8125rem] whitespace-nowrap text-charcoal transition-colors hover:border-charcoal aria-pressed:border-charcoal aria-pressed:bg-charcoal aria-pressed:text-snow"
              >
                {f.label}
              </button>
            ))}
          </div>
          <button type="button" onClick={openFilters} className="flex min-h-10 shrink-0 items-center gap-2 rounded-full border border-line px-3.5 text-[0.8125rem] text-charcoal hover:border-charcoal" aria-haspopup="dialog">
            <Icon.Filters className="size-4" />
            Filters{activeFilters ? ` · ${activeFilters}` : ""}
          </button>
          <label className="relative hidden shrink-0 items-center rounded-full border border-line px-3.5 py-2 text-[0.8125rem] text-charcoal sm:flex has-[select:focus-visible]:outline-2 has-[select:focus-visible]:outline-offset-3 has-[select:focus-visible]:outline-accent">
            <span className="sr-only">Sort</span>
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="appearance-none bg-transparent pr-5 outline-none">
              {SORTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
            <Icon.Chevron className="pointer-events-none absolute right-3 size-3" />
          </label>
        </div>
      </div>

      <div className="wrap">
        <p className="tnum mt-6 text-[0.875rem] text-graphite" aria-live="polite">
          {list.length} {list.length === 1 ? "formula" : "formulas"}
          {liveCount < list.length ? ` · ${liveCount} available now` : ""}
        </p>

        {list.length === 0 ? (
          <div className="mt-6 rounded-3xl bg-off p-10 text-center">
            <p className="font-display text-[1.5rem] font-bold text-charcoal">Nothing matches all of those.</p>
            <button type="button" onClick={() => replaceQuery(new URLSearchParams(need ? { need } : {}))} className="btn mt-6">
              Clear filters
            </button>
          </div>
        ) : (
          <ul ref={grid} className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 md:gap-x-6 lg:grid-cols-4">
            {pageList.flatMap((p, i) => {
              const card = (
                <li key={p.slug} data-flip-id={p.slug}>
                  <ProductCard product={p} priority={i < 4} featured />
                </li>
              );
              // Guidance tiles sit inside the grid, where people stop to decide.
              if (i === 3 && page === 1 && !need)
                return [
                  card,
                  <li key="tile-fit" data-flip-id="tile-fit" className="col-span-2">
                    <Link href="/find" className="group grain relative flex h-full min-h-64 flex-col justify-between overflow-hidden rounded-3xl bg-charcoal p-7 text-snow">
                      <span className="relative z-[2] text-[0.75rem] tracking-[0.16em] text-sky-2 uppercase">Not sure where to start?</span>
                      <span className="relative z-[2]">
                        <span className="font-display block text-[clamp(1.75rem,1.2rem+1.6vw,2.75rem)] leading-[0.98] font-bold tracking-[-0.035em] text-snow">
                          Three questions. <em className="font-serif font-normal text-sky-2">One</em> place to start.
                        </span>
                        <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-haldi px-5 py-3 text-[0.9375rem] font-semibold text-white transition-transform group-hover:translate-x-1">
                          Find my fit →
                        </span>
                      </span>
                    </Link>
                  </li>,
                ];
              if (i === 9 && page === 1 && !need)
                return [
                  card,
                  <li key="tile-trial" data-flip-id="tile-trial" className="col-span-2">
                    <Link href="/shop?sort=price-asc" className="flex h-full min-h-64 flex-col justify-between rounded-3xl border border-line bg-off p-7">
                      <span className="text-[0.75rem] tracking-[0.16em] text-accent uppercase">Start small</span>
                      <span>
                        <span className="font-display block text-[clamp(1.75rem,1.2rem+1.6vw,2.75rem)] leading-[0.98] font-bold tracking-[-0.035em] text-charcoal">
                          Trial packs on most formulas.
                        </span>
                        <span className="mt-3 block max-w-[30rem] text-[0.9375rem] text-body">Half the pack, to see if the routine fits your day before you commit to a month.</span>
                      </span>
                    </Link>
                  </li>,
                ];
              return [card];
            })}
          </ul>
        )}

        <Pagination page={page} pages={pages} onPage={(n) => setParam("page", n === 1 ? null : String(n))} />
      </div>

      <FilterDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        draft={draft}
        setDraft={setDraft}
        draftResults={draftResults}
        onApply={applyDraft}
        sort={sort}
        onSort={setSort}
      />
    </div>
  );
}
