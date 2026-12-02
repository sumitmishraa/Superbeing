"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { Icon } from "@/components/ui";

/**
 * One static line above the header (v8 CRO pass: rotating messages were hard to read and hid the offer that
 * matters). Any two bottles cross the ₹2,999 free-delivery line, so that is the whole message.
 */
export function AnnouncementBar() {
  const closed = useStore((s) => s.annClosed);
  const close = useStore((s) => s.closeAnnouncement);
  if (closed) return null;
  return (
    <div className="relative bg-accent text-snow">
      <div className="wrap flex h-9 items-center justify-center overflow-hidden pr-12 sm:pr-[var(--gutter)]">
        <Link href="/shop" className="truncate font-display text-[0.8125rem] font-medium tracking-[0.01em] hover:underline sm:text-[0.9375rem]">
          Free delivery on any 2 bottles · Cash on delivery available
        </Link>
      </div>
      <button type="button" onClick={close} className="absolute top-1/2 right-1 flex min-h-10 min-w-11 -translate-y-1/2 items-center justify-center" aria-label="Close announcement">
        <Icon.Close className="size-4" />
      </button>
    </div>
  );
}
