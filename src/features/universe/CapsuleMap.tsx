/**
 * 2D twin of the universe capsule: the same open capsule and five beads, drawn in SVG with real
 * links laid over it. Used on every tier without live 3D, in the home band, and as the first
 * paint before the 3D island loads. No client JavaScript.
 */

import Link from "next/link";
import { WORLDS, type WorldId } from "@/data/universe";

// Bead centres as % of the box, matching the 3D arc.
const POS: Record<WorldId, [number, number]> = {
  body: [31, 36],
  life: [41, 66],
  truth: [50, 30],
  me: [60, 62],
  community: [69, 40],
};

export function CapsuleMap({ size = "lg", active, className = "" }: { size?: "sm" | "lg"; active?: WorldId; className?: string }) {
  const bead = size === "lg" ? "size-[clamp(2.75rem,7vw,4.25rem)]" : "size-10";
  return (
    <nav aria-label="Five worlds" className={`relative aspect-[16/7] w-full ${className}`}>
      <svg viewBox="0 0 640 280" className="absolute inset-0 h-full w-full" aria-hidden="true" data-decor>
        <defs>
          <linearGradient id="cm-shell" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#EAF1FB" />
            <stop offset="1" stopColor="#D6E3F5" />
          </linearGradient>
        </defs>
        {/* Left half: rounded end on the left, open on the right. */}
        <path d="M200 52 H126 a88 88 0 0 0 0 176 H200" fill="url(#cm-shell)" fillOpacity="0.55" stroke="#9DB4D6" strokeWidth="2" />
        <ellipse cx="200" cy="140" rx="14" ry="88" fill="none" stroke="#9DB4D6" strokeWidth="2" />
        {/* Right half, mirrored. */}
        <path d="M440 52 H514 a88 88 0 0 1 0 176 H440" fill="url(#cm-shell)" fillOpacity="0.55" stroke="#9DB4D6" strokeWidth="2" />
        <ellipse cx="440" cy="140" rx="14" ry="88" fill="none" stroke="#9DB4D6" strokeWidth="2" />
        {/* A faint arc the beads sit on. */}
        <path d="M198 100 C 260 220, 380 220, 442 112" fill="none" stroke="#C7D6EC" strokeWidth="1.5" strokeDasharray="3 6" />
      </svg>
      <ul className="absolute inset-0">
        {WORLDS.map((w) => {
          const [x, y] = POS[w.id];
          const on = active === w.id;
          return (
            <li key={w.id} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${x}%`, top: `${y}%` }}>
              <Link
                href={`/universe/${w.id}`}
                aria-current={on ? "page" : undefined}
                className="group flex flex-col items-center gap-1.5 rounded-full outline-offset-4 focus-visible:outline-2 focus-visible:outline-charcoal"
              >
                <span
                  className={`${bead} block rounded-full shadow-[inset_-6px_-8px_14px_rgba(0,0,0,0.18),inset_5px_6px_10px_rgba(255,255,255,0.55)] ring-offset-2 transition-shadow duration-200 motion-reduce:transition-none ${on ? "ring-2 ring-charcoal" : "group-hover:ring-2 group-hover:ring-charcoal/40"}`}
                  style={{ background: w.colour }}
                />
                <span className={`rounded-full px-2 py-0.5 font-display font-semibold whitespace-nowrap ${size === "lg" ? "text-[0.9375rem]" : "text-[0.8125rem]"} ${on ? "bg-charcoal text-snow" : "bg-snow/85 text-charcoal"}`}>{w.name}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
