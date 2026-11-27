import type { Metadata } from "next";
import { PrivacyView } from "@/features/privacy/PrivacyView";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({ title: "Privacy centre", description: "Control what Superbeing remembers, why you see recommendations, and accessibility settings.", path: "/privacy" });

export default function Page() {
  return (
    <PrivacyView />
  );
}
