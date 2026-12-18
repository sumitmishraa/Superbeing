"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { useStore, useHydrated, cartTotals } from "@/lib/store";
import { gsap, reduceMotion } from "@/lib/gsap";
import { Icon, Logo } from "@/components/ui";
import { AnnouncementBar } from "./AnnouncementBar";
import { ShopMenu } from "./MegaMenu";
import { TOOLS_MENU } from "@/data/copy/tools";

/**
 * Sticky site header: announcement bar, logo, main navigation with mega-menus (desktop), menu
 * button (phones), and search, account, wishlist and cart buttons. Shrinks after 80px of scroll.
 */

/** Cart count badge; pops when the number changes. */
function CartCount({ n }: { n: number }) {
  const badge = useRef<HTMLSpanElement>(null);
  const previous = useRef(n);
  useEffect(() => {
    if (previous.current !== n && badge.current && !reduceMotion())
      gsap.fromTo(badge.current, { scale: 1.6 }, { scale: 1, duration: 0.6, ease: "back.out(3)", delay: 0.5 });
    previous.current = n;
  }, [n]);
  return (
    <span ref={badge} className="tnum absolute -top-1 -right-1 grid size-[18px] place-items-center rounded-full bg-accent text-[0.6875rem] font-semibold text-snow">
      {n}
    </span>
  );
}

/**
 * "Tools" dropdown (v10): a disclosure button. Opens on click, Enter or Space, and on mouse hover.
 * Escape closes it and puts focus back on the button; so does moving focus or the pointer away.
 */
function ToolsNav({ active }: { active: boolean }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const timer = useRef<number>(0);
  const byHover = useRef(false);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (root.current && !root.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const close = (refocus: boolean) => {
    setOpen(false);
    byHover.current = false;
    if (refocus) button.current?.focus();
  };

  return (
    <div
      ref={root}
      className="relative"
      onPointerEnter={(e) => {
        if (e.pointerType !== "mouse") return;
        window.clearTimeout(timer.current);
        if (!open) byHover.current = true;
        setOpen(true);
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse") return;
        timer.current = window.setTimeout(() => close(false), 160);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          close(true);
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) close(false);
      }}
    >
      <button
        ref={button}
        type="button"
        className={`nav-link flex items-center gap-1 ${active ? "!text-accent" : ""}`}
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => {
          // A click right after a hover-open keeps the menu open; otherwise it toggles.
          if (byHover.current) byHover.current = false;
          else setOpen((o) => !o);
        }}
      >
        {TOOLS_MENU.label}
        <Icon.Chevron className={`size-3.5 transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <ul id={listId} className="absolute top-full left-1/2 z-50 mt-1 w-64 -translate-x-1/2 rounded-[20px] bg-snow p-2 shadow-[0_18px_40px_-24px_rgba(0,0,0,.25)]">
          {[...TOOLS_MENU.items, TOOLS_MENU.all].map((t, i, all) => (
            <li key={t.href}>
              <Link
                href={t.href}
                onClick={() => close(false)}
                className={`flex min-h-11 items-center rounded-xl px-4 text-[0.9375rem] text-charcoal transition-colors hover:bg-off hover:text-accent focus-visible:bg-off ${i === all.length - 1 ? "font-medium" : ""}`}
              >
                {t.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function Header() {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const cart = useStore((s) => s.cart);
  const profile = useStore((s) => s.profile);
  const setCartOpen = useStore((s) => s.setCartOpen);
  const setSearchOpen = useStore((s) => s.setSearchOpen);
  const setMenuOpen = useStore((s) => s.setMenuOpen);
  const count = hydrated ? cartTotals(cart, null).count : 0;
  const [compact, setCompact] = useState(false);
  // Sticky bars below the header (shop toolbar) stick at --sticky-top, which follows the header's
  // real height as it shrinks on scroll, so no gap opens between them.
  useEffect(() => {
    document.documentElement.style.setProperty("--sticky-top", compact ? "64px" : "var(--header-h)");
  }, [compact]);

  // A passive scroll listener, not a ScrollTrigger: the header also renders on cart and checkout,
  // which run no scroll-driven script.
  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 80);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <AnnouncementBar />
      <header className={`sticky top-0 z-40 bg-snow transition-shadow duration-300 ${compact ? "shadow-[0_6px_24px_-12px_rgba(0,0,0,.18)]" : ""}`}>
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-snow">
          Skip to content
        </a>
        <div className={`wrap relative grid grid-cols-[1fr_auto_1fr] items-center transition-[height] duration-300 ${compact ? "h-[64px]" : "h-[var(--header-h)]"}`}>
          <div className="flex items-center gap-2">
            <button type="button" className="icon-btn -ml-2 lg:hidden" onClick={() => setMenuOpen(true)} aria-label="Open menu" aria-haspopup="dialog">
              <Icon.Menu className="size-6" />
            </button>
            <Link href="/" aria-label="Superbeing Nutrition, home" className="hidden lg:block">
              <Logo className="h-8 text-charcoal" />
            </Link>
          </div>

          <nav aria-label="Main" className="hidden items-center gap-4 lg:flex xl:gap-7 2xl:gap-9">
            {/* v8: five plain choices. The logo is Home; "The Range" merged into Shop; Superheroes moved to the footer. */}
            <ShopMenu />
            <Link href="/find" className="nav-link" aria-current={pathname === "/find" ? "page" : undefined}>
              Find my fit
            </Link>
            {/* v10: the free tools, third, so they sit between choosing and buying. */}
            <ToolsNav active={!!pathname && /^\/(universe|get-me-sorted|food-check|my-space|super-play|build-it-with-us|look-closer|consumer-rights|what-changed)/.test(pathname)} />
            <Link href="/subscribe" className="nav-link" aria-current={pathname === "/subscribe" ? "page" : undefined}>
              Subscribe &amp; save 15%
            </Link>
            <Link href="/bulk" className="nav-link" aria-current={pathname === "/bulk" ? "page" : undefined}>
              Bulk orders
            </Link>
            <Link href="/contact" className="nav-link" aria-current={pathname === "/contact" ? "page" : undefined}>
              Help
            </Link>
          </nav>

          <Link href="/" aria-label="Superbeing Nutrition, home" className="justify-self-center lg:hidden">
            <Logo className="h-7 text-charcoal" />
          </Link>

          <div className="flex items-center justify-end gap-0.5">
            <button type="button" className="icon-btn" onClick={() => setSearchOpen(true)} aria-label="Search" aria-keyshortcuts="Control+K">
              <Icon.Search className="size-[22px]" />
            </button>
            <Link href={profile ? "/account" : "/login"} className="icon-btn hidden sm:inline-grid" aria-label={profile ? "Your account" : "Log in"}>
              <Icon.User className="size-[22px]" />
            </Link>
            <Link href="/wishlist" className="icon-btn hidden sm:inline-grid" aria-label="Wishlist">
              <Icon.Heart className="size-[22px]" />
            </Link>
            <button type="button" className="icon-btn relative" onClick={() => setCartOpen(true)} data-cart-target aria-label={`Cart, ${count} items`}>
              <Icon.Bag className="size-[22px]" />
              <CartCount n={count} />
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
