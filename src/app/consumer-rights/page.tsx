import { RightsView } from "@/features/truth/TruthPages";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta({
  title: "Your rights here",
  description: "How to complain, what you can return, and the rules Superbeing follows so the shop has no dark patterns.",
  path: "/consumer-rights",
});

export default function Page() {
  return <RightsView />;
}
