import type { Metadata } from "next";
import { TodayView } from "@/features/today/TodayView";
import { privateMeta } from "@/lib/site";

export const metadata: Metadata = privateMeta("My Today", "/today");

export default function Page() {
  return (
    <TodayView />
  );
}
