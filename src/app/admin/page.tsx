import type { Metadata } from "next";
import { AdminView } from "@/features/admin/AdminView";
import { privateMeta } from "@/lib/site";

export const metadata: Metadata = privateMeta("Admin", "/admin");

export default function Page() {
  return (
    <AdminView />
  );
}
