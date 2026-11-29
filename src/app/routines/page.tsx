import { ROUTINES } from "@/data/routines";
import { RoutineCard } from "@/features/routines/RoutineCard";
import { RoutinesBand } from "@/features/routines/RoutinesBand";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta({
  title: "Routines",
  description: "Three routines, each a pair of Superbeing capsules. Buy both one-time and save 10% on the pair, applied in the cart.",
  path: "/routines",
});

export default function Page() {
  return (
    <>
      <RoutinesBand />
      <section className="wrap section-tight" aria-labelledby="routines-all-h">
        <h2 id="routines-all-h" className="h-section">
          Compare the three
        </h2>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {ROUTINES.map((r) => (
            <RoutineCard key={r.id} routine={r} source="routines-index" />
          ))}
        </div>
      </section>
    </>
  );
}
