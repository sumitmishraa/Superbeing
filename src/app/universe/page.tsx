import { UniverseHub } from "@/features/universe/UniverseHub";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta({
  title: "Free tools",
  description: "Every free Super Being tool in one place: food checks, modes, proof, your own space and community. None of it is needed to shop.",
  path: "/universe",
});

export default function Page() {
  return <UniverseHub />;
}
