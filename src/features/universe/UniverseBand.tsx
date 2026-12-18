/**
 * Home-page entrance to the universe (v9). One band, after "How it works" and before "Ways to buy".
 * Static: the SVG capsule only, so the home page loads no 3D code. Folded away in Express mode.
 */

import Link from "next/link";
import { WORLDS, TOOL_COUNT } from "@/data/universe";
import { CapsuleMap } from "./CapsuleMap";

export function UniverseBand() {
  return (
    <section aria-labelledby="universe-band-h" className="bleed border-y border-line bg-off" data-optional>
      <div className="wrap-wide grid items-center gap-8 py-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <h2 id="universe-band-h" className="font-display text-[clamp(1.5rem,1.1rem+1.3vw,2.25rem)] leading-[1.08] font-bold tracking-[-0.03em] text-charcoal">
            Not ready to buy? Explore first.
          </h2>
          <p className="mt-3 max-w-[48ch] text-body">
            {TOOL_COUNT} free tools in five worlds: {WORLDS.map((w) => w.name).join(", ")}. Check your protein and fibre, see what changed, play, or tell us what to make next.
          </p>
          <Link href="/universe" className="btn mt-6">Explore the five worlds</Link>
        </div>
        <CapsuleMap size="sm" className="max-w-[620px] justify-self-center" />
      </div>
    </section>
  );
}
