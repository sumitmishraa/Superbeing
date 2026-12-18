import { SpaceView } from "@/features/space/SpaceView";
import { privateMeta } from "@/lib/site";

export const metadata = privateMeta("My super space", "/my-space");

export default function Page() {
  return <SpaceView />;
}
