"use client";

import { LOOK_HINTS } from "@/data/copy/look";

type Kind = "leaflet" | "desiccant" | "seal" | "sachet" | "container";

function kindOf(part: string): Kind {
  if (/leaflet/i.test(part)) return "leaflet";
  if (/desiccant/i.test(part)) return "desiccant";
  if (/seal/i.test(part)) return "seal";
  if (/sachet/i.test(part)) return "sachet";
  return "container";
}

const CX = 118;

function Shape({ kind, cy, room }: { kind: Kind; cy: number; room: number }) {
  const h = Math.min(room - 18, 92);
  switch (kind) {
    case "leaflet":
      return (
        <g>
          <rect x={CX - 48} y={cy - Math.min(h, 62) / 2} width={96} height={Math.min(h, 62)} rx={6} fill="var(--surface)" />
          {[0.28, 0.5, 0.72].map((t) => (
            <rect key={t} x={CX - 34} y={cy - Math.min(h, 62) / 2 + Math.min(h, 62) * t} width={68 - t * 14} height={4} rx={2} fill="var(--graphite)" opacity={0.35} />
          ))}
        </g>
      );
    case "desiccant":
      return <circle cx={CX} cy={cy} r={Math.min(18, h / 2)} fill="var(--accent)" />;
    case "seal":
      return <ellipse cx={CX} cy={cy} rx={52} ry={Math.min(11, h / 2)} fill="var(--graphite)" />;
    case "sachet":
      return (
        <g>
          {[-1, 0, 1].map((i) => (
            <rect key={i} x={CX - 38 + i * 12} y={cy - Math.min(h, 66) / 2 + i * 6} width={64} height={Math.min(h, 66) - 12} rx={8} fill="var(--accent)" stroke="var(--c-field)" strokeWidth={3} />
          ))}
        </g>
      );
    default:
      return <rect x={CX - 60} y={cy - h / 2} width={120} height={h} rx={18} fill="var(--c-deep)" />;
  }
}

/**
 * The pack taken apart: PACK_COMPONENTS laid out as an exploded stack. Each part drops in with a short
 * stagger (c-enter; the still modes switch animation off, so the stack simply appears).
 */
export function Exploded({ name, parts }: { name: string; parts: string[] }) {
  const n = Math.max(parts.length, 1);
  const top = 28;
  const total = 304;
  const slot = total / n;
  return (
    <svg viewBox="0 0 400 360" role="img" aria-label={LOOK_HINTS.explodedLabel(name, parts)} className="lk-exploded absolute inset-0 m-auto h-full w-full p-4 md:p-8">
      <line data-guide data-decor x1={CX} x2={CX} y1={top - 8} y2={top + total + 8} />
      {parts.map((part, i) => {
        const cy = top + slot * i + slot / 2;
        const delay = `${i * 0.16}s`;
        return (
          <g key={part} className="c-enter" style={{ animationDelay: delay }}>
            <Shape kind={kindOf(part)} cy={cy} room={slot} />
            <text x={CX + 84} y={cy + 5}>
              {part}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/** A tiny version for the angle picker. */
export function ExplodedThumb() {
  return (
    <svg viewBox="0 0 80 80" aria-hidden className="absolute inset-0 h-full w-full">
      <rect x="18" y="8" width="44" height="18" rx="6" fill="var(--c-deep)" />
      <rect x="22" y="31" width="36" height="16" rx="6" fill="var(--accent)" />
      <ellipse cx="40" cy="60" rx="20" ry="5" fill="var(--graphite)" />
      <circle cx="40" cy="72" r="4" fill="var(--accent)" />
    </svg>
  );
}
