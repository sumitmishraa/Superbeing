"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { useStore } from "@/lib/store";
import { useShopifyOrderCheck } from "@/features/checkout/shopify-cart";
import { gsap, ScrollTrigger, SplitText, reduceMotion } from "@/lib/gsap";

/**
 * Page-wide behaviour around every route: smooth scroll (Lenis on GSAP's ticker), scroll lock while
 * an overlay is open, reset on navigation, scroll entrances and keyboard shortcuts.
 * Entrances are opt-in markers, and everything is visible without script:
 *   [data-split]          heading rises line by line from a mask
 *   [data-rise]           block fades up (value = delay in seconds)
 *   [data-stagger]        its children rise in sequence
 *   [data-batch]          its children rise in batches as each row enters (grids)
 *   [data-reveal="clip"]  figure wipes up from the bottom while its image settles from 1.08 to 1
 *   [data-parallax="n"]   scrubbed vertical drift, n = strength (desktop with a mouse only)
 *   [data-count]          the number in its text counts up once (keeps ₹, commas and units)
 *   [data-marquee]        endless horizontal strip; slows on hover, pauses off-screen
 *   [data-magnetic]       leans toward the pointer (fine pointers only; value = strength)
 *   [data-sweep]          dark band opens from an inset card to full bleed as it scrolls in
 * Cart and checkout are kept lean: no Lenis and no entrance or scroll scripts there.
 */

/** Routes where we run no smooth scroll and no scroll-driven script (dead-click rule). */
const isLean = (path: string) => /^\/(cart|checkout)(\/|$)/.test(path);

/** The house durations, mirroring --dur-fast / --dur-base / --dur-slow in globals.css. */
const DUR = { fast: 0.45, base: 0.75, slow: 1.1 } as const;
const DESKTOP_POINTER = "(min-width: 1024px) and (hover: hover)";
const FINE_POINTER = "(hover: hover) and (pointer: fine)";
const MARKERS = "[data-rise],[data-stagger],[data-split],[data-batch],[data-reveal],[data-parallax],[data-count],[data-marquee],[data-magnetic],[data-sweep]";

export function Providers({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const lean = isLean(pathname);
  const lenis = useSmoothScroll(lean);
  useScrollLockWhileOverlayOpen(lenis);
  useResetOnNavigate(lenis, pathname);
  useScrollEntrances(pathname, lean);
  useKeyboardShortcuts();
  useShopifyOrderCheck();
  return <>{children}</>;
}

/**
 * Lenis smooth scrolling for mouse and trackpad. Touch devices, reduced motion, cart and checkout
 * keep native scrolling; Lenis is created and destroyed as the route crosses that line.
 */
function useSmoothScroll(lean: boolean) {
  const lenisRef = useRef<Lenis | null>(null);
  useEffect(() => {
    if (lean || reduceMotion() || window.matchMedia("(pointer: coarse)").matches) return;
    const lenis = new Lenis({ duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 4), wheelMultiplier: 0.95 });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
      // Lenis leaves a `window.lenis` info object behind; clear it so lean routes carry no trace.
      delete (window as unknown as { lenis?: unknown }).lenis;
    };
  }, [lean]);
  return lenisRef;
}

/** Stops the page scrolling behind the cart, search, menu or Quick shop. */
function useScrollLockWhileOverlayOpen(lenis: React.RefObject<Lenis | null>) {
  const cartOpen = useStore((s) => s.cartOpen);
  const searchOpen = useStore((s) => s.searchOpen);
  const menuOpen = useStore((s) => s.menuOpen);
  const quickShop = useStore((s) => s.quickShop);
  useEffect(() => {
    const locked = cartOpen || searchOpen || menuOpen || !!quickShop;
    if (locked) lenis.current?.stop();
    else lenis.current?.start();
    document.documentElement.style.overflow = locked ? "hidden" : "";
  }, [lenis, cartOpen, searchOpen, menuOpen, quickShop]);
}

/** On every route change: jump to the top and close any open overlay. */
function useResetOnNavigate(lenis: React.RefObject<Lenis | null>, pathname: string) {
  useEffect(() => {
    lenis.current?.scrollTo(0, { immediate: true });
    closeAllOverlays();
  }, [lenis, pathname]);
}

/** Runs every marker entrance for the current page (none on cart and checkout). */
function useScrollEntrances(pathname: string, lean: boolean) {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") (window as Window & { ScrollTrigger?: typeof ScrollTrigger }).ScrollTrigger = ScrollTrigger;
    if (lean || reduceMotion()) return;
    // Never touch a server-rendered node before React has hydrated it: SplitText, clones or inline
    // styles on an unclaimed node cause hydration errors. So we start only after the load event and
    // a double animation frame, then animate just the markers that carry their own React fiber key.
    // Islands that hydrate later are picked up by short re-polls (each node is handled once).
    const ctx = gsap.context(() => {});
    const media: gsap.MatchMedia[] = [];
    const undo: (() => void)[] = [];
    const done = new Map<string, WeakSet<Element>>();
    const claimed = (el: Element) => Object.keys(el).some((k) => k.startsWith("__reactFiber"));
    const take: Take = (sel) => {
      const seen = done.get(sel) ?? new WeakSet<Element>();
      done.set(sel, seen);
      return all(sel).filter((el) => {
        if (seen.has(el) || !claimed(el)) return false;
        seen.add(el);
        return true;
      });
    };
    let timer = 0;
    let refresh = 0;
    let raf = 0;
    let polls = 0;
    let cancelled = false;
    const pass = () => {
      if (cancelled) return;
      ctx.add(() => {
        entrances(take);
        undo.push(...counters(take), ...marquees(take));
      });
      const px = take("[data-parallax]");
      const mg = take("[data-magnetic]");
      if (px.length || mg.length) {
        const mm = gsap.matchMedia();
        mm.add(DESKTOP_POINTER, () => parallax(px));
        mm.add(FINE_POINTER, () => magnetic(mg));
        media.push(mm);
      }
      window.clearTimeout(refresh);
      refresh = window.setTimeout(() => ScrollTrigger.refresh(), 300);
      const pending = all(MARKERS).some((el) => !claimed(el));
      if (pending && polls++ < 20) timer = window.setTimeout(pass, 200);
    };
    const begin = () => {
      raf = requestAnimationFrame(() => (raf = requestAnimationFrame(pass)));
    };
    const onLoad = () => (timer = window.setTimeout(begin, 0));
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", onLoad);
      window.clearTimeout(timer);
      window.clearTimeout(refresh);
      cancelAnimationFrame(raf);
      ctx.revert();
      media.forEach((mm) => mm.revert());
      undo.forEach((f) => f());
    };
  }, [pathname, lean]);
}

type Take = (sel: string) => HTMLElement[];
const all = <T extends HTMLElement = HTMLElement>(sel: string) => [...document.querySelectorAll<T>(sel)];

/** Split headings, rises, staggers, batches, clip reveals and dark-band sweeps. */
function entrances(take: Take) {
  take("[data-split]").forEach((el) => {
    SplitText.create(el, {
      type: "lines",
      mask: "lines",
      linesClass: "split-line",
      autoSplit: true,
      onSplit: (self) =>
        gsap.from(self.lines, {
          yPercent: 105,
          duration: DUR.slow,
          stagger: 0.07,
          ease: "expo.out",
          scrollTrigger: { trigger: el, start: "top 92%", once: true },
        }),
    });
  });
  take("[data-rise]").forEach((el) => {
    gsap.from(el, {
      autoAlpha: 0,
      y: 28,
      duration: DUR.base,
      delay: Number(el.dataset.rise) || 0,
      scrollTrigger: { trigger: el, start: "top 94%", once: true },
    });
  });
  take("[data-stagger]").forEach((el) => {
    gsap.from(el.children, {
      autoAlpha: 0,
      y: 36,
      duration: DUR.base,
      stagger: 0.06,
      scrollTrigger: { trigger: el, start: "top 92%", once: true },
    });
  });
  take("[data-batch]").forEach((el) => {
    const items = [...el.children] as HTMLElement[];
    if (!items.length) return;
    gsap.set(items, { autoAlpha: 0, y: 44 });
    ScrollTrigger.batch(items, {
      start: "top 94%",
      once: true,
      onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: DUR.base, stagger: 0.08, ease: "expo.out", overwrite: true }),
    });
  });
  take('[data-reveal="clip"]').forEach((el) => {
    const trigger = { trigger: el, start: "top 88%", once: true };
    gsap.fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: DUR.slow, ease: "expo.out", clearProps: "clipPath", scrollTrigger: trigger });
    const media = el.querySelector("img, video");
    if (media) gsap.fromTo(media, { scale: 1.08 }, { scale: 1, duration: DUR.slow + 0.4, ease: "expo.out", clearProps: "scale", scrollTrigger: trigger });
  });
  take("[data-sweep]").forEach((el) => {
    gsap.fromTo(
      el,
      { clipPath: "inset(7% 3.5% 7% 3.5% round 2.5rem)" },
      { clipPath: "inset(0% 0% 0% 0% round 0rem)", ease: "none", scrollTrigger: { trigger: el, start: "top bottom", end: "top 30%", scrub: 0.6 } },
    );
  });
}

/** Counts the first number in each [data-count] up from zero once it enters. Returns restorers. */
function counters(take: Take): (() => void)[] {
  return take("[data-count]").flatMap((el) => {
    // Edit the text node React owns (never replace it), so later renders still land.
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let node: Text | null = null;
    while (walker.nextNode()) {
      if (/\d/.test(walker.currentNode.nodeValue ?? "")) {
        node = walker.currentNode as Text;
        break;
      }
    }
    const original = node?.nodeValue ?? "";
    const m = original.match(/^([^\d]*)(\d[\d,]*(?:\.\d+)?)([\s\S]*)$/);
    if (!node || !m) return [];
    const [, before, digits, after] = m;
    const target = Number(digits.replace(/,/g, ""));
    if (!Number.isFinite(target) || target === 0) return [];
    const decimals = digits.includes(".") ? digits.split(".")[1].length : 0;
    const grouped = digits.includes(",");
    const fmt = (v: number) => (grouped ? v.toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) : v.toFixed(decimals));
    const textNode = node;
    const state = { v: 0 };
    textNode.nodeValue = before + fmt(0) + after;
    const tween = gsap.to(state, {
      v: target,
      duration: DUR.slow + 0.5,
      ease: "expo.out",
      paused: true,
      onUpdate: () => {
        textNode.nodeValue = before + fmt(decimals ? state.v : Math.round(state.v)) + after;
      },
    });
    ScrollTrigger.create({ trigger: el, start: "top 90%", once: true, onEnter: () => tween.play() });
    return [
      () => {
        tween.kill();
        if (textNode.nodeValue !== original && textNode.isConnected) textNode.nodeValue = original;
      },
    ];
  });
}

/** Endless strips: children are cloned once, the track slides half its width, then loops. */
function marquees(take: Take): (() => void)[] {
  return take("[data-marquee]").map((track) => {
    const originals = [...track.children];
    const clones = originals.map((c) => {
      const copy = c.cloneNode(true) as HTMLElement;
      copy.setAttribute("aria-hidden", "true");
      copy.querySelectorAll("a, button").forEach((n) => n.setAttribute("tabindex", "-1"));
      track.appendChild(copy);
      return copy;
    });
    const speed = Number(track.dataset.marquee) || 60; // px per second
    const tween = gsap.fromTo(track, { xPercent: 0 }, { xPercent: -50, ease: "none", repeat: -1, duration: Math.max(8, track.scrollWidth / 2 / speed) });
    const slow = () => gsap.to(tween, { timeScale: 0.25, duration: DUR.base, overwrite: true });
    const resume = () => gsap.to(tween, { timeScale: 1, duration: DUR.base, overwrite: true });
    track.addEventListener("pointerenter", slow);
    track.addEventListener("pointerleave", resume);
    const st = ScrollTrigger.create({ trigger: track, start: "top bottom", end: "bottom top", onToggle: (self) => (self.isActive ? tween.play() : tween.pause()) });
    return () => {
      st.kill();
      tween.kill();
      track.removeEventListener("pointerenter", slow);
      track.removeEventListener("pointerleave", resume);
      clones.forEach((c) => c.remove());
      gsap.set(track, { clearProps: "transform" });
    };
  });
}

/** Scrubbed drift for [data-parallax]; runs only inside the desktop media query. */
function parallax(els: HTMLElement[]) {
  els.forEach((el) => {
    const strength = Number(el.dataset.parallax) || 0.15;
    const span = strength * 60;
    gsap.fromTo(el, { yPercent: -span / 2 }, { yPercent: span / 2, ease: "none", scrollTrigger: { trigger: el.parentElement ?? el, start: "top bottom", end: "bottom top", scrub: true } });
  });
}

/** Elements that lean toward the pointer; runs only for fine pointers. Returns its own cleanup. */
function magnetic(els: HTMLElement[]) {
  const offs = els.map((el) => {
    const pull = Number(el.dataset.magnetic) || 0.3;
    const xTo = gsap.quickTo(el, "x", { duration: DUR.base, ease: "expo.out" });
    const yTo = gsap.quickTo(el, "y", { duration: DUR.base, ease: "expo.out" });
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      xTo(gsap.utils.clamp(-18, 18, (e.clientX - (r.left + r.width / 2)) * pull));
      yTo(gsap.utils.clamp(-12, 12, (e.clientY - (r.top + r.height / 2)) * pull));
    };
    const leave = () => (xTo(0), yTo(0));
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      gsap.set(el, { clearProps: "x,y" });
    };
  });
  return () => offs.forEach((f) => f());
}

/** Ctrl/Cmd+K or "/" (outside a text field) opens search; Escape closes every overlay. */
function useKeyboardShortcuts() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        useStore.getState().setSearchOpen(true);
      }
      if (e.key === "Escape") closeAllOverlays();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}

function closeAllOverlays() {
  const s = useStore.getState();
  s.setCartOpen(false);
  s.setSearchOpen(false);
  s.setMenuOpen(false);
  s.setQuickShop(null);
}
