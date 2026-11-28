/**
 * The hybrid-fill capsule, drawn from each product's own formula (src/data/capsules.ts):
 * a clear HPMC shell holding a fast-dissolving powder and two or three colour-coded bead groups.
 *
 * <CapsuleArt> is the SVG. Every particle carries two positions: inside the closed capsule (rendered)
 * and in its group's cluster (data-x / data-y), so the home story can tween the capsule open with GSAP.
 * <CapsuleDiagram> is the static block for product pages: the art, a legend of every group with its
 * actives and label doses, and the anatomy of one bead.
 *
 * Wording rule: bead roles describe how the capsule is designed. No release times or "multi-release"
 * claims until three consecutive batches pass dissolution (RELEASE_CLAIMS_VALIDATED in lib/compliance).
 * The CM's coating chemistry is confidential and never appears here.
 */

import type { CapsuleGroup } from "@/data/capsules";

const W = 640;
const CY = 170;
const SEG = { x0: 168, x1: 472 };
const INNER_R = 66;

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hash = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);

export function shade(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${f(n >> 16)} ${f((n >> 8) & 255)} ${f(n & 255)})`;
}

/** A point inside the capsule's inner volume, at least r from the wall. */
function inside(rand: () => number, r: number) {
  for (;;) {
    const x = SEG.x0 - INNER_R + rand() * (SEG.x1 - SEG.x0 + 2 * INNER_R);
    const y = CY - INNER_R + rand() * 2 * INNER_R;
    const cx = Math.max(SEG.x0, Math.min(SEG.x1, x));
    if (Math.hypot(x - cx, y - CY) <= INNER_R - r) return [x, y];
  }
}

export interface Particle {
  g: number;
  r: number;
  x: number;
  y: number;
  ox: number;
  oy: number;
}

/** Closed and open positions for every particle. Deterministic per product, so SSR and the client agree. */
export function particles(groups: CapsuleGroup[], seed: string, clusterY = 470): Particle[] {
  const rand = rng(hash(seed));
  const n = groups.length;
  const out: Particle[] = [];
  groups.forEach((grp, g) => {
    const powder = grp.kind === "powder";
    const count = powder ? 130 : 15;
    const r = powder ? 2.1 : 7.6;
    const ccx = (W * (g + 0.5)) / n;
    for (let k = 0; k < count; k++) {
      const [x, y] = inside(rand, r);
      const d = (powder ? 3.05 : 8.9) * Math.sqrt(k + 0.5);
      const a = k * 2.39996;
      out.push({ g, r, x: +x.toFixed(1), y: +y.toFixed(1), ox: +(ccx + d * Math.cos(a)).toFixed(1), oy: +(clusterY + d * Math.sin(a) * 0.82).toFixed(1) });
    }
  });
  // Paint powder first, then beads, so beads sit on top of the powder.
  return out.sort((a, b) => (groups[a.g].kind === "powder" ? 0 : 1) - (groups[b.g].kind === "powder" ? 0 : 1) || a.x - b.x);
}

export function CapsuleArt({
  groups,
  seed,
  story = false,
  open = false,
  title,
  className = "",
}: {
  groups: CapsuleGroup[];
  seed: string;
  /** Taller canvas with room for the opened clusters (home story). */
  story?: boolean;
  /** Render particles in their cluster positions (static open state). */
  open?: boolean;
  title: string;
  className?: string;
}) {
  const h = story ? 560 : 340;
  const clusterY = story ? 452 : 300;
  const pts = particles(groups, seed, clusterY);
  const gid = `cap-${hash(seed) >>> 0}`;
  return (
    <svg viewBox={`0 0 ${W} ${h}`} className={className} role="img" aria-label={title}>
      <defs>
        {groups.map((g, i) => (
          <radialGradient key={g.key} id={`${gid}-g${i}`} cx="34%" cy="30%" r="75%">
            <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
            <stop offset="0.32" stopColor={g.colour} />
            <stop offset="1" stopColor={shade(g.colour, 0.72)} />
          </radialGradient>
        ))}
        <linearGradient id={`${gid}-shell`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.32" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.08" />
          <stop offset="1" stopColor="#fff" stopOpacity="0.22" />
        </linearGradient>
        <linearGradient id={`${gid}-cap`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.88" />
          <stop offset="0.55" stopColor="#f3f1ec" stopOpacity="0.62" />
          <stop offset="1" stopColor="#e4e0d7" stopOpacity="0.8" />
        </linearGradient>
      </defs>

      {/* Back of the clear body. */}
      <g data-body>
        <rect x="300" y={CY - 76} width="255" height="152" rx="76" fill={`url(#${gid}-shell)`} stroke="var(--capsule-line, rgb(3 40 89 / .28))" strokeWidth="1.5" />
      </g>

      {/* Contents: powder and beads. */}
      <g>
        {pts.map((p, i) => {
          const powder = groups[p.g].kind === "powder";
          return (
            <circle
              key={i}
              data-pt={p.g}
              data-x={p.ox}
              data-y={p.oy}
              cx={open ? p.ox : p.x}
              cy={open ? p.oy : p.y}
              r={p.r}
              fill={powder ? groups[p.g].colour : `url(#${gid}-g${p.g})`}
              stroke={powder ? "rgb(3 40 89 / .14)" : "rgb(3 40 89 / .2)"}
              strokeWidth={powder ? 0.4 : 0.6}
            />
          );
        })}
      </g>

      {/* Cap (left half): frosted, so the fill shows faintly through it. */}
      <g data-cap>
        <rect x="81" y={CY - 81} width="262" height="162" rx="81" fill={`url(#${gid}-cap)`} stroke="var(--capsule-line, rgb(3 40 89 / .3))" strokeWidth="1.5" />
        <path d={`M120 ${CY - 52} C 150 ${CY - 70}, 250 ${CY - 72}, 320 ${CY - 70}`} stroke="#fff" strokeOpacity="0.9" strokeWidth="5" strokeLinecap="round" fill="none" />
      </g>
      {/* Gloss on the clear body. */}
      <g data-body>
        <path d={`M360 ${CY - 60} C 420 ${CY - 66}, 480 ${CY - 64}, 520 ${CY - 48}`} stroke="#fff" strokeOpacity="0.75" strokeWidth="4" strokeLinecap="round" fill="none" />
      </g>

      {/* Cluster labels (open state). */}
      {(story || open) &&
        groups.map((g, i) => (
          <text
            key={g.key}
            data-cl
            x={(W * (i + 0.5)) / groups.length}
            y={clusterY + 64}
            textAnchor="middle"
            fontSize="15"
            fontWeight="600"
            fill="var(--capsule-label, currentColor)"
            opacity={open ? 1 : 0}
          >
            {g.short}
          </text>
        ))}
    </svg>
  );
}

/** One bead in cross-section: the actives at the core, then seal, release and colour coats. */
export function BeadAnatomy({ colour, role }: { colour: string; role: string }) {
  const layers = [
    { r: 64, fill: colour, label: "Colour coat", note: "A natural colour, so each bead group is easy to tell apart" },
    { r: 55, fill: "rgb(160 178 205 / .6)", label: role, note: "Sets how this group opens up" },
    { r: 47, fill: "#ffffff", label: "Seal coat", note: "Keeps the actives in the core stable" },
    { r: 41, fill: "#f1e7d2", label: "Core", note: "The actives, layered onto a plant-fibre core" },
  ];
  const cx = 78;
  const cy = 84;
  return (
    <svg viewBox="0 0 560 172" className="w-full" role="img" aria-label={`Cross-section of one bead: ${layers.map((l) => l.label).join(", ")}`}>
      {layers.map((l) => (
        <circle key={l.label} cx={cx} cy={cy} r={l.r} fill={l.fill} stroke="rgb(3 40 89 / .2)" strokeWidth="0.8" />
      ))}
      {Array.from({ length: 26 }, (_, i) => {
        const a = i * 2.39996;
        const d = 3.4 * Math.sqrt(i + 0.5);
        return <circle key={i} cx={(cx + d * Math.cos(a)).toFixed(2)} cy={(cy + d * Math.sin(a)).toFixed(2)} r="2.2" fill={colour} opacity="0.6" />;
      })}
      {layers.map((l, i) => {
        const y = 24 + i * 40;
        const ang = -0.85 + i * 0.5;
        const ax = cx + (l.r - 3) * Math.cos(ang);
        const ay = cy + (l.r - 3) * Math.sin(ang);
        return (
          <g key={l.label}>
            <path d={`M${ax.toFixed(1)} ${ay.toFixed(1)} L 180 ${y} L 194 ${y}`} stroke="currentColor" strokeOpacity="0.35" fill="none" />
            <circle cx={ax.toFixed(1)} cy={ay.toFixed(1)} r="2.5" fill="currentColor" />
            <text x="202" y={y - 2} fontSize="14" fontWeight="700" fill="currentColor">
              {l.label}
            </text>
            <text x="202" y={y + 15} fontSize="12" fill="currentColor" opacity="0.72">
              {l.note}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

export function Swatch({ colour, className = "size-7" }: { colour: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={`inline-block shrink-0 rounded-full ring-1 ring-black/10 ${className}`}
      style={{ background: `radial-gradient(circle at 34% 30%, #fff 0 10%, ${colour} 42%, ${shade(colour, 0.74)})` }}
    />
  );
}

/** Static block for the product page: capsule, legend with every active and dose, one bead in section. */
export function CapsuleDiagram({ groups, seed, productName }: { groups: CapsuleGroup[]; seed: string; productName: string }) {
  if (!groups.length) return null;
  const beads = groups.filter((g) => g.kind === "bead");
  const name = productName.replace("™", "");
  return (
    <section className="rounded-[1.75rem] bg-off p-5 ring-1 ring-line sm:p-8" aria-labelledby="capsule-h">
      <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6">
          <p className="eyebrow">Inside this capsule</p>
          <h2 id="capsule-h" className="h2 mt-2">
            One capsule. A powder and {beads.length} coated bead groups.
          </h2>
          <p className="lead mt-3">
            {name} is a hybrid-fill capsule. Ingredients that work best apart are kept apart, each group in its own coated bead, next to a powder
            that dissolves first.
          </p>
        </div>
        <div className="text-charcoal lg:col-span-6">
          <CapsuleArt groups={groups} seed={seed} className="mx-auto w-full max-w-[36rem]" title={`Cutaway of the ${name} capsule: a powder and ${beads.length} bead groups`} />
        </div>
      </div>

      <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {groups.map((g) => (
          <li key={g.key} className="rounded-2xl bg-surface p-4 ring-1 ring-line">
            <div className="flex items-center gap-3">
              <Swatch colour={g.colour} />
              <span className="min-w-0">
                <span className="block text-[0.9375rem] leading-tight font-semibold text-charcoal">{g.name}</span>
                <span className="block text-[0.75rem] text-graphite">
                  {g.roleLabel}
                  {g.pantone ? ` · Pantone ${g.pantone}` : ""}
                </span>
              </span>
            </div>
            <p className="mt-3 text-[0.8125rem] leading-snug text-body">{g.note}</p>
            <ul className="mt-3 space-y-1.5 border-t border-line pt-3">
              {g.actives.map((a) => (
                <li key={a.name} className="flex items-baseline justify-between gap-3 text-[0.8125rem]">
                  <span className="text-charcoal">{a.name}</span>
                  {a.dose && (
                    <span className="tnum shrink-0 font-semibold text-charcoal">
                      {a.dose}
                      {a.shared && <span className="ml-1 text-[0.6875rem] font-medium text-graphite">split</span>}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>

      {beads[0] && (
        <div className="mt-8 grid gap-6 rounded-2xl bg-surface p-5 text-charcoal ring-1 ring-line md:grid-cols-12 md:items-center">
          <div className="md:col-span-4">
            <p className="eyebrow">One bead, in section</p>
            <p className="mt-2 text-[0.9375rem] text-body">Each bead is about a millimetre across. Every group is made and tested on its own before it goes into the capsule.</p>
          </div>
          <div className="md:col-span-8">
            <BeadAnatomy colour={beads[0].colour} role={beads[0].roleLabel.replace(" bead", " coat")} />
          </div>
        </div>
      )}
      <p className="mt-5 text-[0.75rem] text-graphite">
        Doses are per day (two capsules). &ldquo;Split&rdquo; means the dose is shared between the powder and a bead, or between two beads. The release
        profile is designed by our R&amp;D team and is being validated batch by batch.
      </p>
    </section>
  );
}
