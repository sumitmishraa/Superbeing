import type { MetadataRoute } from "next";
import { PRODUCTS } from "@/data/products";
import { ROUTINES } from "@/data/routines";
import { GOALS } from "@/data/truth/goals";
import { RECOMMENDABLE } from "@/data/truth/graph";
import { LEARN } from "@/data/truth/learn";
import { NUTRIENTS, type NutrientKey } from "@/data/truth/nutrients";
import { FLAGS } from "@/lib/flags";
import { absUrl } from "@/lib/site";
import { WORLDS } from "@/data/universe";

/** Public pages and every visible product. Coming-soon products are listed at a lower priority. */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: MetadataRoute.Sitemap = [
    { url: absUrl("/"), changeFrequency: "weekly", priority: 1 },
    { url: absUrl("/shop"), changeFrequency: "weekly", priority: 0.9 },
    { url: absUrl("/the-range"), changeFrequency: "monthly", priority: 0.7 },
    { url: absUrl("/contact"), changeFrequency: "yearly", priority: 0.4 },
    ...["/find", "/compare", "/learn", "/guide", "/privacy"].map((path) => ({ url: absUrl(path), changeFrequency: "monthly" as const, priority: 0.6 })),
  ];
  // v9 two-speed site: the universe hub, its five worlds, the tools that came back from v8 and the new public tools.
  // Private pages (/my-space, /pantry, /today) are noindex and left out; /evidence is listed only once it is switched on.
  const universe: MetadataRoute.Sitemap = [
    { url: absUrl("/universe"), changeFrequency: "monthly", priority: 0.6 },
    ...WORLDS.map((w) => ({ url: absUrl(`/universe/${w.id}`), changeFrequency: "monthly" as const, priority: 0.5 })),
    ...["/body", "/for-you", "/worlds", "/scan", "/together", "/flow", "/food-first"].map((path) => ({ url: absUrl(path), changeFrequency: "monthly" as const, priority: 0.5 })),
    ...["/food-check", "/get-me-sorted", "/look-closer", "/super-play", "/build-it-with-us", "/what-changed", "/consumer-rights", ...(FLAGS.evidenceLibrary ? ["/evidence"] : [])].map((path) => ({
      url: absUrl(path),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
  const discovery: MetadataRoute.Sitemap = [
    ...GOALS.filter((g) => !g.flag || FLAGS[g.flag]).map((g) => ({ url: absUrl(`/goals/${g.id}`), changeFrequency: "monthly" as const, priority: 0.7 })),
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
  return [...pages, ...products, ...routines, ...discovery, ...universe];
}
