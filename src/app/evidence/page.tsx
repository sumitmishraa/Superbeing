import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EvidenceView } from "@/features/truth/TruthPages";
import { FLAGS } from "@/lib/flags";
import { pageMeta } from "@/lib/site";

// Built but switched off (FLAGS.evidenceLibrary) until the science team and counsel approve it.
export const metadata: Metadata = FLAGS.evidenceLibrary
  ? pageMeta({ title: "What the research says", description: "What published studies found about some of our ingredients, how sure the research is, and its limits.", path: "/evidence" })
  : { title: "Not found", robots: { index: false } };

export default function Page() {
  if (!FLAGS.evidenceLibrary) notFound();
  return <EvidenceView />;
}
