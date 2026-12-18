import { IdeasView } from "@/features/ideas/IdeasView";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta({
  title: "Build it with us",
  description: "24 things we could make next. Vote for the ones you would actually use; the most wanted get looked at first.",
  path: "/build-it-with-us",
});

export default function Page() {
  return <IdeasView />;
}
