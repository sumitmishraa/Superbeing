import type { MetadataRoute } from "next";
import { absUrl } from "@/lib/site";

/** Per-visitor pages: nothing for a search engine to index. */
const PRIVATE = ["/checkout", "/cart", "/account", "/login", "/wishlist", "/search", "/pantry", "/today", "/admin", "/track/", "/invoice/", "/refer", "/r/", "/passport/", "/api/"];

/**
 * Crawlers that collect pages to train AI models. Blocking them here is a request, not an
 * enforcement: well-behaved bots honour it, scrapers ignore it. Search engines are unaffected.
 */
const AI_TRAINING_BOTS = [
  "GPTBot",
  "CCBot",
  "Google-Extended",
  "anthropic-ai",
  "ClaudeBot",
  "Bytespider",
  "Applebot-Extended",
  "meta-externalagent",
  "cohere-ai",
  "Diffbot",
];

/**
 * Crawlers that fetch pages to answer a person's question and cite the source (ChatGPT search,
 * Perplexity, Claude search). Allowed, so Superbeing can be quoted in AI answers (AEO).
 */
const AI_SEARCH_BOTS = ["OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "Perplexity-User", "Claude-SearchBot", "Claude-User"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: PRIVATE },
      { userAgent: AI_SEARCH_BOTS, allow: "/", disallow: PRIVATE },
      { userAgent: AI_TRAINING_BOTS, disallow: "/" },
    ],
    sitemap: absUrl("/sitemap.xml"),
  };
}
