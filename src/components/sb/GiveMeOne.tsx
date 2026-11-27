"use client";

import Link from "next/link";
import { useState } from "react";
import { PRODUCT_BY_SLUG } from "@/data/products";
import { GOAL_BY_ID } from "@/data/truth/goals";
import { giveMeOne, type GiveMeOneInput, type GiveMeOneResult } from "@/engines/advisor";
import { track } from "@/lib/analytics";
import { whatsappLink } from "@/lib/api";
import { ProductMini, Verdict } from "./Kit";

const OUTCOME_LABEL: Record<GiveMeOneResult["outcome"], string> = {
  product: "One place to start",
  "food-first": "Food First",
  "finish-current": "Finish what you have",
  "no-product": "No product needed",
  expert: "Talk to an expert",
};

/** Give Me One result (Module 12): one pick, why, confidence, trial, compare, or a no-buy answer. */
export function GiveMeOneCard({ result, onAnother }: { result: GiveMeOneResult; onAnother?: () => void }) {
  const goal = result.goal ? GOAL_BY_ID[result.goal] : null;
  const conf = result.confidence;
  return (
    <div className="space-y-4" aria-live="polite">
      <div className="flex flex-wrap items-center gap-2">
        <Verdict tone={result.outcome === "product" ? "good" : result.outcome === "expert" ? "stop" : "neutral"}>{OUTCOME_LABEL[result.outcome]}</Verdict>
        {goal && <span className="text-[0.875rem] text-graphite">for {goal.label}</span>}
      </div>

      {result.outcome === "product" && result.slug && <ProductMini slug={result.slug} trial={result.trial} />}
      {result.outcome === "finish-current" && result.slug && <ProductMini slug={result.slug} note="Already in your pantry." />}

      {result.why.length > 0 && (
        <div>
          <p className="label">Why</p>
          <ul className="mt-1 space-y-1 text-[0.9375rem] text-body">
            {result.why.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </div>
      )}

      {result.outcome === "product" && (
        <div>
          <div className="flex items-center justify-between text-[0.8125rem] text-graphite">
            <span>How sure we are</span>
            <span className="tnum font-semibold text-charcoal">{conf.level === "high" ? "High" : conf.level === "medium" ? "Medium" : "Low"}</span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-off" role="meter" aria-valuemin={0} aria-valuemax={100} aria-valuenow={conf.score} aria-label="Confidence">
            <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${conf.score}%` }} />
          </div>
          <p className="mt-1 text-[0.75rem] text-graphite">Based on {conf.because.join(", ") || "your goal"}. Answer more to raise it.</p>
        </div>
      )}

      {(result.outcome !== "product" || result.food.length > 0) && result.food.length > 0 && (
        <details className="rounded-xl bg-off p-4" open={result.outcome !== "product"}>
          <summary className="cursor-pointer font-display font-semibold text-charcoal">Food First: try these too</summary>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[0.9375rem]">
            {[...result.food, ...result.habits].map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </details>
      )}

      {result.comingSoon.length > 0 && (
        <p className="text-[0.8125rem] text-graphite">Coming soon for this goal: {result.comingSoon.map((s) => PRODUCT_BY_SLUG[s]?.name).join(", ")}.</p>
      )}

      <div className="flex flex-wrap gap-2">
        {result.outcome === "product" && result.alternatives.length > 0 && (
          <Link className="btn btn-sm btn-outline" href={`/compare?skus=${[result.slug, ...result.alternatives].join(",")}`} onClick={() => track("compare_use", { from: "give-me-one" })}>
            Compare options
          </Link>
        )}
        {onAnother && result.outcome === "product" && (
          <button type="button" className="btn btn-sm btn-outline" onClick={onAnother}>
            I need another answer
          </button>
        )}
        {result.outcome === "expert" ? (
          <a className="btn btn-sm" href={whatsappLink("Hi, I'd like advice from the Superbeing nutrition team.")} target="_blank" rel="noopener noreferrer">
            Talk to an expert on WhatsApp
          </a>
        ) : (
          <Link className="btn btn-sm btn-off" href="/guide">
            Ask SuperGuide
          </Link>
        )}
      </div>
    </div>
  );
}

/** Self-contained Give Me One: runs the engine on the device, keeps a "rejected" list for re-asks. */
export function GiveMeOne({ input, cta = "Give me one" }: { input: GiveMeOneInput; cta?: string }) {
  const [result, setResult] = useState<GiveMeOneResult | null>(null);
  const [rejected, setRejected] = useState<string[]>([]);
  const run = (rej = rejected) => {
    const r = giveMeOne({ ...input, rejected: rej });
    setResult(r);
    track("give_me_one", { outcome: r.outcome, goal: r.goal, slug: r.slug });
  };
  return (
    <div>
      {!result ? (
        <button type="button" className="btn" onClick={() => run()}>
          {cta}
        </button>
      ) : (
        <GiveMeOneCard
          result={result}
          onAnother={() => {
            const next = result.slug ? [...rejected, result.slug] : rejected;
            setRejected(next);
            run(next);
          }}
        />
      )}
    </div>
  );
}
