import type { Metadata } from "next";
import { BodyExplorer } from "@/three/BodyExplorer";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({ title: "Body explorer", description: "Tap an area of the body to find one place to start, Food First ideas and every dose on the label.", path: "/body" });

export default function Page() {
  return <BodyExplorer tall />;
}
