import { GetMeSortedView } from "@/features/prepare/GetMeSortedView";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta({
  title: "Get me sorted",
  description: "Tell us what you need and your monthly budget. We prepare a cart for you to check; nothing is bought for you.",
  path: "/get-me-sorted",
});

export default function Page() {
  return <GetMeSortedView />;
}
