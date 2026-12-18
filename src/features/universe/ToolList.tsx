/**
 * Tool cards shared by the hub's world tabs and each world page (v10 Care). Tools with a photo get a
 * photo card; the rest are quieter text cards. Every card is one link. Server-safe; no client JavaScript.
 */

import Image from "next/image";
import Link from "next/link";
import type { Tool } from "@/data/universe";

function PhotoCard({ t, first, start, wide }: { t: Tool; first: boolean; start?: string; wide?: boolean }) {
  const img = t.image!;
  return (
    <Link href={t.href} className={`c-press c-field group flex h-full flex-col overflow-hidden outline-offset-2 focus-visible:outline-2 focus-visible:outline-charcoal ${wide ? "md:grid md:grid-cols-2" : ""}`}>
      <span className={`relative block aspect-[16/10] overflow-hidden ${wide ? "md:aspect-auto md:min-h-[320px]" : ""} ${img.contain ? "bg-off" : ""}`}>
        <Image
          src={img.src}
          alt={img.alt}
          fill
          sizes="(min-width: 768px) 40vw, 100vw"
          className={`c-zoom ${img.contain ? "object-contain p-6" : "object-cover"}`}
        />
      </span>
      <span className={`flex flex-1 flex-col gap-1.5 p-5 md:p-6 ${wide ? "md:justify-center md:p-10" : ""}`}>
        <span className="c-h3 group-hover:underline">{t.label}</span>
        <span className="c-text">{t.does}</span>
        {first && start && <span className="c-link mt-2 self-start">{start}</span>}
      </span>
    </Link>
  );
}

function TextCard({ t, colour }: { t: Tool; colour: string }) {
  return (
    <Link href={t.href} className="c-press c-raised group flex flex-col gap-1.5 p-5 outline-offset-2 focus-visible:outline-2 focus-visible:outline-charcoal md:p-6">
      <span className="c-h3 flex items-center gap-3 group-hover:underline">
        <span aria-hidden data-decor className="size-3 shrink-0 rounded-full" style={{ background: colour }} />
        {t.label}
      </span>
      <span className="c-text">{t.does}</span>
    </Link>
  );
}

/** Compact rows for the hub's tabs: a small photo (when there is one), the name and one sentence. */
function CompactCard({ t, colour }: { t: Tool; colour: string }) {
  return (
    <Link href={t.href} className="c-press c-raised group flex h-full items-center gap-4 p-4 outline-offset-2 focus-visible:outline-2 focus-visible:outline-charcoal">
      {t.image ? (
        <span className="c-media relative block size-16 shrink-0">
          <Image src={t.image.src} alt={t.image.alt} fill sizes="64px" className={`c-zoom ${t.image.contain ? "object-contain p-1" : "object-cover"}`} />
        </span>
      ) : (
        <span aria-hidden data-decor className="size-3 shrink-0 rounded-full" style={{ background: colour }} />
      )}
      <span className="grid gap-0.5">
        <span className="c-h3 !text-[1.0625rem] group-hover:underline">{t.label}</span>
        <span className="c-text !text-[0.9375rem]">{t.does}</span>
      </span>
    </Link>
  );
}

export function ToolList({ tools, colour, start, compact }: { tools: Tool[]; colour: string; start?: string; compact?: boolean }) {
  if (compact)
    return (
      <ul className="grid gap-3 sm:grid-cols-2">
        {tools.map((t) => (
          <li key={t.href}>
            <CompactCard t={t} colour={colour} />
          </li>
        ))}
      </ul>
    );
  const photo = tools.filter((t) => t.image);
  const rest = tools.filter((t) => !t.image);
  return (
    <div className="grid gap-4">
      {photo.length > 0 && (
        <ul className={`grid gap-4 ${photo.length > 1 ? "md:grid-cols-2" : ""}`}>
          {photo.map((t, i) => (
            <li key={t.href} className={photo.length % 2 === 1 && i === 0 && photo.length > 1 ? "md:col-span-2" : ""}>
              <PhotoCard t={t} first={i === 0} start={start} wide={photo.length === 1} />
            </li>
          ))}
        </ul>
      )}
      {rest.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2">
          {rest.map((t) => (
            <li key={t.href} className={rest.length % 2 === 1 && rest.length > 1 && t === rest[rest.length - 1] ? "sm:col-span-2" : ""}>
              <TextCard t={t} colour={colour} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
