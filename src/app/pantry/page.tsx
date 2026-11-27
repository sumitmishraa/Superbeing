import type { Metadata } from "next";
import { PantryView } from "@/features/pantry/PantryView";
import { privateMeta } from "@/lib/site";

export const metadata: Metadata = privateMeta("My Pantry", "/pantry");

export default function Page() {
  return (
    <PantryView />
  );
}
