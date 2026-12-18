"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { GuideSheetChat } from "@/features/guide/GuideChat";
import { track } from "@/lib/analytics";
import { GUIDE_CHAT as T } from "@/data/copy/sorted";
import { Sheet } from "./Kit";

const HIDDEN = ["/guide", "/admin", "/checkout", "/cart"];

/**
 * Floating "Ask SuperGuide" button; opens the chat in a sheet. It sits bottom-right and lifts above the
 * mobile tab bar and the product page's sticky buy bar (--bottom-bar and --sticky-bar), so it never
 * covers a buy button. The theme picker owns the bottom-left corner.
 */
export function GuideLauncher() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  if (HIDDEN.some((h) => path.startsWith(h))) return null;
  return (
    <>
      <button
        type="button"
        onClick={() => (setOpen(true), track("guide_open", { from: path }))}
        className="fixed right-4 bottom-[calc(var(--bottom-bar)+var(--sticky-bar,0px)+1rem)] z-40 flex size-12 items-center justify-center gap-2.5 rounded-full bg-charcoal font-display text-[0.9375rem] font-semibold text-snow transition-[transform,bottom,background-color] duration-300 hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-95 sm:size-auto sm:min-h-12 sm:px-5"
        aria-haspopup="dialog"
        aria-label={T.openLabel}
      >
        <svg viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
          <path d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-7l-4 3.5V17H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" strokeLinejoin="round" />
        </svg>
        <span className="max-sm:hidden">{T.openLabel}</span>
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={T.name} wide>
        <GuideSheetChat />
      </Sheet>
    </>
  );
}
