import type { MetadataRoute } from "next";
import { PRODUCTS } from "@/data/products";
import { ROUTINES } from "@/data/routines";
import { GOALS, WORLDS } from "@/data/truth/goals";
import { RECOMMENDABLE } from "@/data/truth/graph";
import { LEARN } from "@/data/truth/learn";
import { NUTRIENTS, type NutrientKey } from "@/data/truth/nutrients";
import { FLAGS } from "@/lib/flags";
import { absUrl } from "@/lib/site";

/** Public pages and every visible product. Coming-soon products are listed at a lower priority. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = [
    { url: absUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: absUrl("/shop"), changeFrequency: "weekly", priority: 0.9 },
    { url: absUrl("/the-range"), changeFrequency: "monthly", priority: 0.7 },
    { url: absUrl("/contact"), changeFrequency: "yearly", priority: 0.4 },
    ...["/find", "/body", "/scan", "/together", "/flow", "/compare", "/food-first", "/worlds", "/learn", "/guide", "/privacy"].map((path) => ({ url: absUrl(path), changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
  const discovery: MetadataRoute.Sitemap = [
    ...GOALS.filter((g) => !g.flag || FLAGS[g.flag]).map((g) => ({ url: absUrl(`/goals/${g.id}`), changeFrequency: "monthly" as const, priority: 0.7 })),
    ...[...["stress", "women", "men"], ...WORLDS.map((w) => w.id)].map((w) => ({ url: absUrl(`/worlds/${w}`), changeFrequency: "monthly" as const, priority: 0.5 })),
    ...LEARN.map((l) => ({ url: absUrl(`/learn/${l.slug}`), changeFrequency: "monthly" as const, priority: 0.6 })),
    ...[...new Set(RECOMMENDABLE.flatMap((n) => Object.keys(n.perDay)))].filter((k) => NUTRIENTS[k as NutrientKey].purpose).map((k) => ({ url: absUrl(`/ingredients/${k}`), changeFrequency: "monthly" as const, priority: 0.5 })),
  ];
  const products: MetadataRoute.Sitemap = PRODUCTS.map((p) => ({
    url: absUrl(`/products/${p.slug}`),
    changeFrequency: p.status === "live" ? "weekly" : "monthly",
    priority: p.status === "live" ? 0.8 : 0.3,
  }));
  const routines: MetadataRoute.Sitemap = [
    { url: absUrl("/routines"), changeFrequency: "weekly", priority: 0.7 },
    ...ROUTINES.map((r) => ({ url: absUrl(`/routines/${r.id}`), changeFrequency: "weekly" as const, priority: 0.7 })),
    { url: absUrl("/subscribe"), changeFrequency: "monthly", priority: 0.6 },
    { url: absUrl("/bulk"), changeFrequency: "monthly", priority: 0.5 },
    { url: absUrl("/superhero"), changeFrequency: "weekly", priority: 0.5 },
  ];
  // Ad landing pages (/lp/*) are noindex and deliberately left out.
  return [...pages, ...products, ...routines, ...discovery];
}
