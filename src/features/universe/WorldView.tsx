/**
 * One world of the universe (v10 Care). The question the world answers, then its tools as cards in
 * the same language as the hub. The Life world also holds the mode picker. Ends with a next step.
 */

import Link from "next/link";
import { WORLDS, WORLD_BY_ID, type WorldId } from "@/data/universe";
import { WORLD_PAGE as T } from "@/data/copy/tools";
import { Care, CareHead, NextStep, ToolHero } from "@/components/care";
import { ModePicker } from "@/components/sb/ModePicker";
import { ToolList } from "./ToolList";

export function WorldView({ id }: { id: WorldId }) {
  const w = WORLD_BY_ID[id];
  // The mode picker lives on this page, so its own row would only link to itself.
  const tools = id === "life" ? w.tools.filter((t) => !t.href.startsWith("/universe/life")) : w.tools;
  return (
    <Care>
      <ToolHero
        title={w.title}
        lead={w.lead}
        image={w.image}
        crumbs={[{ href: "/", label: "Home" }, { href: "/universe", label: "Tools" }, { label: w.name }]}
      >
        <Link href={tools[0].href} className="btn btn-dark">
          {tools[0].label}
        </Link>
      </ToolHero>
      <section className="wrap section-tight" aria-labelledby="tools-h">
        <CareHead id="tools-h" title={T.toolsTitle(w.name)} />
        <div className="mt-6">
          <ToolList tools={tools} colour={w.colour} start={T.start} />
        </div>
      </section>
      {id === "life" && (
        <div className="wrap section-tight">
          <ModePicker id="mode" />
        </div>
      )}
      <section className="wrap section-tight" aria-labelledby="others-h">
        <h2 id="others-h" className="c-h3">
          {T.othersTitle}
        </h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {WORLDS.filter((o) => o.id !== id).map((o) => (
            <li key={o.id}>
              <Link href={`/universe/${o.id}`} className="c-chip">
                <span aria-hidden data-decor className="size-2.5 rounded-full" style={{ background: o.colour }} />
                {o.name}: {o.title}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <NextStep title={T.next.title} text={T.next.text} href="/get-me-sorted" cta={T.next.cta} secondary={T.next.secondary} />
    </Care>
  );
}
