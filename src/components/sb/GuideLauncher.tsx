"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { GuideChat } from "@/features/guide/GuideChat";
import { track } from "@/lib/analytics";
import { Sheet } from "./Kit";

const HIDDEN = ["/guide", "/admin", "/checkout", "/cart"];

/** Floating "Ask SuperGuide" button on every page; opens the chat in a sheet. */
export function GuideLauncher() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  if (HIDDEN.some((h) => path.startsWith(h))) return null;
  return (
    <>
      <button
        type="button"
        onClick={() => (setOpen(true), track("guide_open", { from: path }))}
        className="fixed right-4 bottom-[calc(var(--bottom-bar)+1rem)] z-40 flex items-center gap-2 rounded-full bg-charcoal py-3 pr-5 pl-4 font-display text-[0.875rem] font-semibold tracking-wide text-snow uppercase shadow-lg transition-transform hover:-translate-y-0.5"
        aria-haspopup="dialog"
      >
        <span className="grid size-6 place-items-center rounded-full bg-accent text-[0.75rem]" aria-hidden>
          ✦
        </span>
        Ask SuperGuide
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title="SuperGuide" wide>
        <GuideChat compact />
      </Sheet>
    </>
  );
}
