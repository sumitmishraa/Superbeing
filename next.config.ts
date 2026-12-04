import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

/**
 * Content Security Policy.
 *
 * Everything the store loads is same-origin: scripts and CSS from /_next, fonts self-hosted by
 * next/font, images from /public, and the Open Graph image from /opengraph-image. Nothing is
 * fetched from another host.
 *
 * script-src needs 'unsafe-inline' because Next.js streams the page's React data as small inline
 * <script> tags (self.__next_f.push) and these pages are prerendered (cacheComponents / partial
 * prerendering). A per-request nonce would force every page to render dynamically, which Next
 * documents as incompatible with partial prerendering, and per-page hashes cannot go in one global
 * header. The risk 'unsafe-inline' leaves is script injection through markup; the store renders no
 * user-supplied HTML and its only dangerouslySetInnerHTML is escaped JSON-LD (see src/lib/jsonld.tsx).
 * 'unsafe-eval' is added in development only, where React needs it for error overlays.
 */
// Microsoft Clarity (heatmaps/recordings) is allowed only when a project id is configured; it loads after consent.
const clarity = process.env.NEXT_PUBLIC_CLARITY_ID ? " https://www.clarity.ms https://*.clarity.ms" : "";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}${clarity}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob:${clarity}${clarity ? " https://c.bing.com" : ""}`,
  "font-src 'self'",
  "media-src 'self'",
  `connect-src 'self'${isDev ? " ws:" : ""}${clarity}`,
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "frame-src 'none'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(self), microphone=(self), geolocation=(), payment=(), usb=(), interest-cohort=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-site" },
  { key: "X-DNS-Prefetch-Control", value: "off" },
];

/** Product slugs from earlier ranges that are no longer sold (kept in src/data/products.ts, not shown). */
const RETIRED = [
  "bloat-gut-reset", "daily-fibre-gap", "gut-brain-nutrition", "night-recovery-magnesium", "deep-sleep-mouth-melt",
  "brain-age-40-plus", "omega-precision", "healthy-waist-muscle", "satiety-craving-control", "hydra-heat", "hydra-move",
  "hydra-zero", "hydra-night-out-recovery", "glp-prime", "sarcoanchor", "sarcobridge", "eat-sleep-burn-pm-women",
  "collagen-glow-matrix", "eat-sleep-burn-pm-men",
];

const nextConfig: NextConfig = {
  // Lets a verification build run beside a live `next start` (NEXT_DIST_DIR=.next-verify next build).
  ...(process.env.NEXT_DIST_DIR ? { distDir: process.env.NEXT_DIST_DIR } : {}),
  cacheComponents: true,
  partialPrefetching: true,
  // Migrations run at request time from ./drizzle, which static tracing cannot see. Ship it with every API route.
  outputFileTracingIncludes: { "/api/**/*": ["./drizzle/**/*"] },
  // Do not advertise the framework, and never ship readable source maps to browsers.
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // v6 sells six capsules. Old product URLs (shared links, search results) land on the shop instead of a 404.
  async redirects() {
    return [
      ...RETIRED.map((slug) => ({ source: `/products/${slug}`, destination: "/shop", permanent: true })),
      // v8 CRO pass: nine "help me choose" tools for six products confused people. They are parked (code kept,
      // temporary redirects) so each journey ends in Find my fit or the shop. Remove a line to bring a tool back.
      ...["/for-you", "/body", "/worlds", "/worlds/:world"].map((source) => ({ source, destination: "/find", permanent: false })),
      ...["/scan", "/together", "/flow", "/pantry", "/food-first"].map((source) => ({ source, destination: "/shop", permanent: false })),
      { source: "/today", destination: "/account", permanent: false },
    ];
  },
};

export default nextConfig;
