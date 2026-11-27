import type { Metadata } from "next";
import { ReferView } from "@/features/refer/ReferView";
import { privateMeta } from "@/lib/site";

export const metadata: Metadata = privateMeta("Refer a friend", "/refer");

export default function Page() {
  return (
    <ReferView />
  );
}
