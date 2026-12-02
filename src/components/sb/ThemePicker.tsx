"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { THEMES, THEME_KEY, type ThemeId } from "@/lib/theme";

/**
 * The three site looks, switchable so the team can compare them on the live site.
 * The choice is saved per browser and can be shared as a link (?theme=warm). Hide it for launch
 * with NEXT_PUBLIC_THEME_PICKER=false once the team has chosen (and set NEXT_PUBLIC_DEFAULT_THEME).
 */
export function ThemePicker() {
  const [theme, setTheme] = useState<ThemeId | null>(null);
  const [open, setOpen] = useState(false);
  const path = usePathname();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- the head script set the theme before paint; read it after mount so SSR matches
    setTheme((document.documentElement.dataset.theme as ThemeId) || "blue");
  }, []);

  // Never on cart, checkout or admin: nothing floats near the pay buttons (dead-click rule).
  // On while the CEO compares the three themes (2 Dec). Set NEXT_PUBLIC_THEME_PICKER=false once one is chosen.
  if (process.env.NEXT_PUBLIC_THEME_PICKER === "false" || /^\/(cart|checkout|admin)/.test(path)) return null;

  const choose = (id: ThemeId) => {
    document.documentElement.setAttribute("data-theme", id);
    try {
      localStorage.setItem(THEME_KEY, id);
    } catch {
      /* private mode: the choice lasts for this page view */
    }
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", THEMES.find((t) => t.id === id)!.page);
    setTheme(id);
  };

  return (
    <div className="fixed bottom-[calc(var(--bottom-bar)+var(--sticky-bar,0px)+1rem)] left-4 z-40 transition-[bottom] duration-300">
      <div
        role="radiogroup"
        aria-label="Site theme"
        className={`flex items-center gap-1 rounded-full bg-surface p-1 shadow-[var(--shadow-lift)] ring-1 ring-line ${open ? "" : "max-sm:[&>[data-opt]:not([aria-checked=true])]:hidden"}`}
      >
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="px-2.5 text-[0.6875rem] font-semibold tracking-[0.12em] text-graphite uppercase sm:pointer-events-none"
          aria-expanded={open}
          aria-label="Show theme options"
        >
          Theme
        </button>
        {THEMES.map((t) => (
          <button
            key={t.id}
            data-opt
            type="button"
            role="radio"
            aria-checked={theme === t.id}
            onClick={() => (choose(t.id), setOpen(false))}
            title={t.name}
            className="group flex items-center gap-2 rounded-full py-1 pr-3 pl-1 text-[0.8125rem] font-medium text-charcoal transition-colors aria-checked:bg-off"
          >
            <span aria-hidden className="relative size-6 overflow-hidden rounded-full ring-1 ring-black/10">
              <span className="absolute inset-0" style={{ background: t.page }} />
              <span className="absolute inset-y-0 right-0 w-1/2" style={{ background: t.ink }} />
              <span className="absolute right-0.5 bottom-0.5 size-2 rounded-full" style={{ background: t.buy }} />
            </span>
            <span className="max-md:hidden">{t.name}</span>
            <span className="sr-only md:hidden">{t.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
