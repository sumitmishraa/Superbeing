"use client";

/**
 * Inner-page scaffolding, shared by every page below the home page:
 *  - PageHeader: full-bleed tinted band with the h1, an optional lead, crumbs, actions, a side note,
 *    or a photo cropped to the right edge of the screen on desktop.
 *  - WithRail: content on the left, a sticky rail on the right (and an optional contents column on
 *    wide screens). Everything stacks on phones.
 *  - Rail pieces: RailContents (in-page links that follow the scroll), RailAsk (WhatsApp a
 *    nutritionist), RailProducts (small cards for the range).
 * Colours come only from theme tokens, so all three looks (blue, warm, night) work.
 */

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { LIVE_PRODUCTS, NEED_BY_ID, PRODUCT_BY_SLUG } from "@/data/products";
import { packAlt, plinthSrc } from "@/lib/media";
import { whatsappLink } from "@/lib/whatsapp-link";
import { Icon } from "@/components/ui";

export type Crumb = { href?: string; label: string };

export function PageHeader({
  title,
  lead,
  crumbs,
  image,
  aside,
  children,
  id = "page-title",
  titleAs: Title = "h1",
}: {
  title: React.ReactNode;
  lead?: React.ReactNode;
  crumbs?: Crumb[];
  image?: { src: string; alt: string; position?: string };
  /** A short note or a few facts on the right (ignored when there is an image). */
  aside?: React.ReactNode;
  /** Actions under the lead (buttons, a search field). */
  children?: React.ReactNode;
  id?: string;
  /** Use "p" when the route already renders its own h1. */
  titleAs?: "h1" | "p";
}) {
  return (
    <header className="bleed isolate overflow-hidden border-b border-line bg-off" aria-labelledby={id}>
      {image && (
        <div className="absolute inset-y-0 right-0 hidden w-[40%] lg:block xl:w-[42%]" data-reveal="clip">
          <span className="absolute inset-x-0 -inset-y-[8%] block" data-parallax="0.12">
            <Image src={image.src} alt={image.alt} fill priority sizes="42vw" className="object-cover" style={{ objectPosition: image.position ?? "center" }} />
          </span>
        </div>
      )}
      <div className="wrap relative grid gap-8 pt-9 pb-10 md:pt-14 md:pb-16 lg:grid-cols-12 lg:items-end">
        <div className={image ? "lg:col-span-7" : aside ? "lg:col-span-8" : "lg:col-span-10"}>
          {crumbs && crumbs.length > 0 && (
            <nav aria-label="Breadcrumb" className="crumbs mb-6">
              <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
                {crumbs.map((c, i) => (
                  <li key={c.label} className="flex items-center gap-2">
                    {i > 0 && <span aria-hidden className="h-px w-3 bg-graphite/50" />}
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
          )}
          {/* data-split rewrites the heading into masked lines, so a new title must remount the element
              rather than let React patch text nodes the split has replaced. */}
          <Title key={typeof title === "string" ? title : "title"} id={id} className="page-title max-w-[20ch]" data-split>
            {title}
          </Title>
          {lead && (
            <p className="mt-5 max-w-[56ch] text-[1.0625rem] leading-relaxed text-body md:text-[1.1875rem]" data-rise>
              {lead}
            </p>
          )}
          {children && (
            <div className="mt-7" data-rise="0.1">
              {children}
            </div>
          )}
        </div>
        {aside && !image && (
          <div className="lg:col-span-4 lg:col-start-9 lg:border-l lg:border-line lg:pl-8" data-rise="0.15">
            {aside}
          </div>
        )}
      </div>
      {image && (
        <div className="relative aspect-[16/7] lg:hidden" data-reveal="clip">
          <Image src={image.src} alt="" fill sizes="100vw" className="object-cover" style={{ objectPosition: image.position ?? "center" }} />
        </div>
      )}
    </header>
  );
}

/**
 * Content plus a sticky rail. With `contents`, wide screens (xl) get a third column on the left for
 * the in-page list; below xl that list moves to the top of the rail.
 */
export function WithRail({ children, rail, contents, className = "" }: { children: React.ReactNode; rail: React.ReactNode; contents?: React.ReactNode; className?: string }) {
  const cols = contents
    ? "lg:grid-cols-[minmax(0,1fr)_21rem] xl:grid-cols-[12rem_minmax(0,1fr)_22rem] 2xl:grid-cols-[14rem_minmax(0,1fr)_26rem]"
    : "lg:grid-cols-[minmax(0,1fr)_21rem] xl:grid-cols-[minmax(0,1fr)_24rem] 2xl:grid-cols-[minmax(0,1fr)_28rem]";
  const sticky = "lg:sticky lg:top-[calc(var(--sticky-top,var(--header-h))+1.5rem)]";
  return (
    <div className={`wrap grid gap-10 lg:gap-12 xl:gap-16 ${cols} ${className}`}>
      {contents && (
        <div className="hidden xl:block">
          <div className={sticky}>{contents}</div>
        </div>
      )}
      <div className="min-w-0">{children}</div>
      <aside className="min-w-0" aria-label="Related">
        <div className={`space-y-4 ${sticky}`}>
          {contents && <div className="xl:hidden">{contents}</div>}
          {rail}
        </div>
      </aside>
    </div>
  );
}

/** In-page contents; the link for the section in view is marked as current. */
export function RailContents({ items, label = "On this page" }: { items: { id: string; label: string }[]; label?: string }) {
  const [active, setActive] = useState(items[0]?.id);
  const ids = items.map((i) => i.id).join(" ");
  useEffect(() => {
    const els = ids.split(" ").map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e);
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "-20% 0px -60% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [ids]);
  return (
    <nav aria-label={label} className="text-[0.9375rem]">
      <p className="font-display text-[0.9375rem] font-semibold text-charcoal">{label}</p>
      <ol className="mt-3 border-l border-line">
        {items.map((i, n) => (
          <li key={i.id}>
            <a
              href={`#${i.id}`}
              aria-current={active === i.id ? "true" : undefined}
              className="-ml-px flex gap-3 border-l-2 border-transparent py-1.5 pl-4 text-graphite transition-colors hover:text-charcoal aria-[current=true]:border-accent aria-[current=true]:text-charcoal"
            >
              <span className="tnum text-[0.8125rem] text-accent">{String(n + 1).padStart(2, "0")}</span>
              {i.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/** "Ask a nutritionist on WhatsApp": a person, not a bot, for the questions a page can't answer. */
export function RailAsk({ topic, title = "Ask a nutritionist on WhatsApp" }: { topic?: string; title?: string }) {
  const text = `Hi Superbeing, I have a question for your nutrition team${topic ? ` about ${topic}` : ""}.`;
  return (
    <a href={whatsappLink(text)} target="_blank" rel="noopener noreferrer" className="group relative block overflow-hidden rounded-3xl bg-night p-6 text-snow">
      <Icon.Chat className="relative size-6 text-sky-2" />
      <span className="relative mt-4 block font-display text-[1.375rem] leading-tight font-bold">{title}</span>
      <span className="relative mt-2 block text-[0.9375rem] leading-snug text-snow/75">Our nutrition team replies on WhatsApp. If you take medicines or have a condition, check with your doctor too.</span>
      <span className="relative mt-5 inline-flex items-center gap-2 text-[0.9375rem] font-semibold text-sky-2">
        Start a chat <Icon.ChevronRight className="size-4 transition-transform group-hover:translate-x-1" />
      </span>
    </a>
  );
}

/** Small cards for the range (or a chosen few), three to a row so a sticky rail stays short. */
export function RailProducts({ slugs, title = "The range", note }: { slugs?: string[]; title?: string; note?: string }) {
  const list = slugs ? slugs.map((s) => PRODUCT_BY_SLUG[s]).filter(Boolean) : LIVE_PRODUCTS.slice(0, 6);
  if (!list.length) return null;
  return (
    <div className="rounded-3xl bg-surface p-5 ring-1 ring-line">
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-display text-[1.125rem] font-bold text-charcoal">{title}</p>
        <Link href="/shop" className="text-[0.8125rem] text-accent hover:underline">
          Shop all
        </Link>
      </div>
      {note && <p className="mt-1 text-[0.8125rem] text-graphite">{note}</p>}
      <ul className="mt-4 grid grid-cols-3 gap-x-3 gap-y-4">
        {list.map((p) => (
          <li key={p.slug}>
            <Link href={`/products/${p.slug}`} className="group block">
              <span className="relative block aspect-square overflow-hidden rounded-2xl bg-off">
                <Image src={plinthSrc(p)} alt={packAlt(p)} fill sizes="10rem" className="object-cover transition-transform duration-700 ease-[var(--ease-out)] group-hover:scale-[1.05]" />
              </span>
              <span className="mt-2 block text-[0.8125rem] leading-tight font-semibold text-charcoal group-hover:text-accent">{p.name}</span>
              <span className="block text-[0.75rem] text-graphite">{NEED_BY_ID[p.need]?.short}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
