import { SuperPlayView } from "@/features/play/SuperPlayView";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta({
  title: "Super Play",
  description: "Free nutrition games of skill: a quiz, match the nutrient, memory match and a 7-day Food First challenge. No prizes, no luck, nothing to buy.",
  path: "/super-play",
});

export default function Page() {
  return <SuperPlayView />;
}
