import type { Metadata } from "next";
import { SubscribeView } from "@/features/subscribe/SubscribeView";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Subscribe and save 15%",
  description: "Your Superbeing capsules every 30 days at 15% off, paid by UPI Autopay, with a WhatsApp heads-up before each dispatch. Skip, pause or cancel anytime.",
  path: "/subscribe",
});

export default function Page() {
  return <SubscribeView />;
}
