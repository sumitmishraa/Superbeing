import type { Metadata } from "next";
import { SuperheroView } from "@/features/superhero/SuperheroView";
import { pageMeta } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  title: "Superbeing Superheroes: share your story",
  description: "Share how your Superbeing routine is going, with Week 1 and Now photos if you like, and get ₹250 store credit when your story is approved.",
  path: "/superhero",
});

export default function Page() {
  return <SuperheroView />;
}
