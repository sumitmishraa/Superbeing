import { ChangesView } from "@/features/truth/TruthPages";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta({
  title: "What changed?",
  description: "Every change to the Superbeing range, prices, delivery and policies, dated, including the ones that are worse for you.",
  path: "/what-changed",
});

export default function Page() {
  return <ChangesView />;
}
