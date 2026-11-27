import type { Metadata } from "next";
import Link from "next/link";
import { LEARN } from "@/data/truth/learn";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({ title: "Learn", description: "Straight answers to the nutrition questions people actually ask. Food first, then tools, then products only if relevant.", path: "/learn" });

export default function Page() {
  return (
    <div className="wrap max-w-[860px] pt-8 pb-24 md:pt-12">
      <h1 className="h-display">Learn</h1>
      <ul className="mt-8 divide-y divide-line">
        {LEARN.map((l) => (
          <li key={l.slug} className="py-4">
            <Link href={"/learn/" + l.slug} className="font-display text-[1.25rem] font-semibold text-charcoal hover:text-accent">
              {l.question}
            </Link>
            <p className="mt-1 text-[0.9375rem]">{l.short}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
