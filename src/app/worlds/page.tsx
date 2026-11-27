import type { Metadata } from "next";
import { WorldsIndex } from "@/features/worlds/WorldsView";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({ title: "Worlds", description: "Shop by the kind of day you're having: hot days, gym, office, travel, night and more.", path: "/worlds" });

export default function Page() {
  return <WorldsIndex />;
}
