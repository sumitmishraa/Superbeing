/**
 * Small flat drawings for Super Play: one medal per badge (theme colours, earned or locked) and simple
 * food art for the memory cards. Drawings only; each carries no meaning the text next to it lacks.
 */

import type { BadgeId } from "@/data/play";

const GLYPH: Record<BadgeId, React.ReactNode> = {
  quiz: (
    <>
      <path d="M28 30c0-5.5 3.4-8.5 8-8.5s8 3 8 7.4c0 5.6-7 5.8-7 11" fill="none" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" stroke="currentColor" />
      <circle cx="37" cy="48" r="2.8" fill="currentColor" />
    </>
  ),
  match: (
    <>
      <circle cx="29" cy="37" r="10" fill="none" stroke="currentColor" strokeWidth="4.5" />
      <circle cx="45" cy="37" r="10" fill="none" stroke="currentColor" strokeWidth="4.5" />
    </>
  ),
  memory: (
    <>
      <rect x="21" y="27" width="19" height="26" rx="4" fill="none" stroke="currentColor" strokeWidth="4.5" />
      <rect x="34" y="22" width="19" height="26" rx="4" fill="currentColor" />
    </>
  ),
  week: (
    <>
      {[0, 1, 2, 3].map((i) => (
        <circle key={i} cx={24 + i * 8.7} cy="31" r="3.3" fill="currentColor" />
      ))}
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={28.4 + i * 8.7} cy="43" r="3.3" fill="currentColor" />
      ))}
    </>
  ),
};

/** A flat medal on a ribbon. Earned: terracotta disc. Locked: a quiet field tone. */
export function Medal({ id, earned, size = 72 }: { id: BadgeId; earned: boolean; size?: number }) {
  const disc = earned ? "var(--haldi)" : "var(--off)";
  const ribbon = earned ? "var(--charcoal)" : "var(--off)";
  const ink = earned ? "var(--snow)" : "var(--graphite)";
  return (
    <svg width={size} height={(size * 88) / 72} viewBox="0 0 72 88" aria-hidden focusable="false" className="pl-medal" data-earned={earned}>
      <path d="M20 52h14l-6 32-8-9-9 2z" fill={ribbon} />
      <path d="M52 52H38l6 32 8-9 9 2z" fill={ribbon} opacity={earned ? 0.85 : 1} />
      <circle cx="37" cy="37" r="30" fill={disc} />
      <circle cx="37" cy="37" r="24.5" fill="none" stroke={ink} strokeWidth="1.5" opacity={earned ? 0.4 : 0.35} />
      <g style={{ color: ink }} opacity={earned ? 1 : 0.7}>
        {GLYPH[id]}
      </g>
    </svg>
  );
}

const ART: Record<string, React.ReactNode> = {
  Dal: (
    <>
      <path d="M8 31h48a24 22 0 0 1-48 0z" fill="#b8472f" />
      <ellipse cx="32" cy="31" rx="24" ry="6" fill="#e3a72c" />
      <ellipse cx="27" cy="30" rx="9" ry="2" fill="#f1c85a" />
      <path d="M40 27c2-4 6-5 8-4-1 4-4 6-8 4z" fill="#5f8f3a" />
    </>
  ),
  Roti: (
    <>
      <circle cx="32" cy="32" r="23" fill="#e9c47f" />
      <circle cx="32" cy="32" r="23" fill="none" stroke="#c99650" strokeWidth="3" strokeDasharray="1 9" strokeLinecap="round" />
      <circle cx="23" cy="26" r="3.2" fill="#b9803f" />
      <circle cx="39" cy="22" r="2.6" fill="#b9803f" />
      <circle cx="42" cy="38" r="3.4" fill="#b9803f" />
      <circle cx="27" cy="41" r="2.4" fill="#b9803f" />
    </>
  ),
  Guava: (
    <>
      <circle cx="32" cy="36" r="21" fill="#a3c76d" />
      <ellipse cx="25" cy="29" rx="6" ry="9" fill="#c0dd8d" opacity="0.7" transform="rotate(25 25 29)" />
      <path d="M32 15v-5" stroke="#6b4a2b" strokeWidth="3" strokeLinecap="round" />
      <path d="M33 13c5-6 12-5 14-3-3 6-9 7-14 3z" fill="#5f8f3a" />
      <circle cx="40" cy="42" r="1.6" fill="#7da24a" />
      <circle cx="34" cy="47" r="1.6" fill="#7da24a" />
    </>
  ),
  Paneer: (
    <>
      <rect x="9" y="30" width="24" height="24" rx="4" fill="#f4ecd6" />
      <rect x="31" y="34" width="24" height="20" rx="4" fill="#e6dab9" />
      <rect x="19" y="11" width="24" height="24" rx="4" fill="#fbf6e6" />
      <rect x="19" y="27" width="24" height="8" rx="2" fill="#efe5c8" />
    </>
  ),
  Ragi: (
    <>
      <path d="M32 58V30" stroke="#6b8a3a" strokeWidth="3" strokeLinecap="round" />
      {[-24, -12, 0, 12, 24].map((a) => (
        <g key={a} transform={`rotate(${a} 32 32)`}>
          <path d="M32 30V9" stroke="#8a5a34" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M32 30V9" stroke="#b88556" strokeWidth="1.6" strokeLinecap="round" strokeDasharray="1 4" />
        </g>
      ))}
    </>
  ),
  Bhindi: (
    <>
      <g transform="rotate(-28 32 32)">
        <path d="M32 6c6 4 9 15 8 31-1 9-3 15-8 19-5-4-7-10-8-19-1-16 2-27 8-31z" fill="#6f9a3f" />
        <path d="M32 12v40" stroke="#58802f" strokeWidth="2" strokeLinecap="round" />
        <rect x="28.5" y="49" width="7" height="8" rx="2" fill="#4c6e29" />
      </g>
      <g transform="rotate(22 32 32)">
        <path d="M32 10c5 3 8 13 7 27-1 8-3 13-7 17-4-4-6-9-7-17-1-14 2-24 7-27z" fill="#86b04c" />
        <path d="M32 15v36" stroke="#6b933b" strokeWidth="2" strokeLinecap="round" />
      </g>
    </>
  ),
};

/** Food art for one memory card. Unknown foods fall back to a plain disc. */
export function FoodArt({ food, size = 56 }: { food: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden focusable="false">
      {ART[food] ?? <circle cx="32" cy="32" r="20" fill="var(--off)" />}
    </svg>
  );
}
