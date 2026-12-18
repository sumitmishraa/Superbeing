import { FoodCheckView } from "@/features/food/FoodCheckView";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta({
  title: "Protein and fibre check",
  description: "Add a normal day of Indian meals and see your protein and fibre against ICMR-NIN reference numbers, with everyday foods to close the gap.",
  path: "/food-check",
});

export default function Page() {
  return <FoodCheckView />;
}
