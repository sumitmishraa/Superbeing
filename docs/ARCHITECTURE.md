# Superbeing Nutrition: platform architecture

**Status:** P0 built and running locally, P1 as working previews, P2 designed only. Nothing is committed or deployed.
**Audience:** the head and the UI/UX, 3D, frontend, backend, AI, data, commerce and growth teams.

The product, in one line:

> Tell Super Being what I'm trying to solve → understand it visually → check what I already use → simplify the choices → show me the science → let me start small → make buying easy → help me use it correctly → remind me only when useful → keep my routine simple.

---

## 1. System at a glance

```
Browser (Next.js 16 App Router · React 19 · Tailwind 4 · GSAP/Lenis · Zustand)
 ├─ Experience layer
 │    3D islands (React Three Fiber 9 + drei 10), each with a 2D/SVG twin
 │    Adaptive quality tier: full → lite → motion → static (src/lib/quality.ts)
 ├─ Client state (Zustand: cart, wishlist, prefs) + device-only drafts (stack, flow, chat)
 └─ fetch /api/*  ──►  Route handlers (thin)  ──►  Domain engines (pure TypeScript, unit-tested)
                                                    • overlap   (src/engines/overlap.ts)
                                                    • advisor   (src/engines/advisor.ts)
                                                    • economics (src/engines/economics.ts)
                                               ──►  AI adapter (src/server/ai.ts, optional)
                                                    Claude calls the SAME engines as tools
                                                    → every reply goes through the compliance linter
                                               ──►  Drizzle ORM → libSQL/SQLite (.data/superbeing.db)

Static, version-controlled truth: src/data/products.ts + src/data/truth/*
(catalogue, formula graph, goals, worlds, science layers, ops/batches, learn content)
```

### Design principles

1. **Engines are pure and shared.** The same functions power the page, the API and SuperGuide's tools. The AI path and the no-AI path return the same facts.
2. **Product facts live in code, not the database.** The catalogue and truth graph are TypeScript, so a formula change is a reviewed diff (Module 53: changes are approved before they reach the PDP, 3D, compare, FAQ or SuperGuide). The database holds only operational data: orders, pantry, events and costs.
3. **Claims are never generated.** Benefit copy only ever comes from `product.claims`, verbatim. AI returns structured picks, and the UI renders the approved claims.
4. **Every 3D experience has a 2D twin.** It serves low-end devices, reduced motion, screen readers and keyboard users, and it is also the fallback when WebGL fails.
5. **Fall back in steps.** Full experience → reduced experience → standard ecommerce. For example: no API key → rules engine; no WebGL → SVG; camera blocked → type the label in.

---

## 2. Data model

### 2.1 Product Truth Graph (static) in `src/data/truth/`

| File | Contents |
|---|---|
| `graph.ts` | Builds a typed graph from the catalogue at import time.<br>• `FormulaLine {group, name, dose, amount, unit, nutrient, role: active\|base, purpose}`<br>• `perDay` totals per nutrient, e.g. KSM-66® AM + PM = 600 mg<br>• Flags derived from mandatory label text (iron, pregnancy, mood medication, sedatives, blood thinners, antidiabetic…)<br>• `ROUTINE_META` (slots, actions/day, servings/day, water, format), taken from the brief's "How to take"<br>• Formula and packaging version, evidence status |
| `nutrients.ts` | 48 nutrient keys: label, category, purpose (education only), source, food sources, `reviewOnOverlap`. Also the label-dose parser (`"10B CFU"`, `"~10mg"`, `"1,000IU"`). |
| `goals.ts` | 15 consumer goals (renamed where the compliance skill requires, see §5), 10 body zones, 13 lifestyle worlds. |
| `science.ts` | 3 Things to Know, 15-second summary, 60-second science and full science, generated from the catalogue. |
| `operations.ts` | Pincode serviceability, inventory and delivery promise, batches/manufacturer/testing for the Product Passport, storage, recycling, pack components, demo barcodes. **All demo values are flagged.** |
| `learn.ts` | Question pages for SEO/AEO: Answer → Food First → Tool → Product only if relevant. |

### 2.2 Operational database (Drizzle + libSQL) in `src/server/db/schema.ts`

The database is created and migrated on the first request (`drizzle/0000_init.sql`) and seeded with clearly-flagged demo rows (`demo = 1`).

| Area | Tables |
|---|---|
| Identity & privacy | `users` (anonymous until OTP login), `profiles` (Experience Twin; only written with consent), `consents`, `otps` |
| Commerce | `orders` (lines, address, timeline, attribution, GSTIN), `addresses`, `subscriptions`, `coupons` |
| Retention | `pantry` (any brand, servings, batch, expiry, owner), `routines` (shareable), `referrals`, `reviews` (verified-purchase only, moderated) |
| Growth & ops | `events` (first-party analytics), `campaigns`, `creators`, `tickets` (support / adverse events / expert), `waitlist`, `settings` (cost config) |

**Production path:** the same schema runs on Turso/libSQL, or on Postgres with a dialect switch. Product facts stay in code.

---

## 3. Engines and their contracts

| Engine | Function | Feeds |
|---|---|---|
| overlap | `analyzeStack(items, {takesMedication, pregnant})` → shared nutrients with daily totals, duplicates, label warnings, complexity, review reasons, per-item verdict (Keep / Compare / Duplicate / Finish First / Simplify / Professional Review). **Never says "safe".** | Scan My Stack, Together, Pantry, Flow, Predictive Cart, SuperGuide |
| advisor | `nextQuestion` (at most 3 questions), `giveMeOne` (one pick, why, confidence, trial, alternatives, or Food First / finish current / no product / expert), `noBuy`, `predictiveCart`, `predictRefill`, `checkFlow`, `simplify`, `parseIntent`, `planPage` (generative UI) | Find My Fit, Give Me One, Before I Buy, Cart, Pantry, Today, For You, SuperGuide |
| economics | `contribution(order)` (ex-GST waterfall), `rollup`, `cacByCampaign` (CAC, Day-45 repeat, Day-90 contribution, payback, scale/hold/cut), `firewall(promo)` (approve / needs-approval / reject at worst-case COD + regional freight) | Admin, coupon creation |

**Tests:** `npm test` runs 32 tests on Node's built-in runner, covering compliance, the 3-question cap, the iron/KSM-66 overlap cases, no-buy, refill, contribution and firewall maths, and serviceability.

---

## 4. AI: SuperGuide and label reading (`src/server/ai.ts`)

- **Hybrid mode.** Without `ANTHROPIC_API_KEY`, a deterministic intent parser answers using the engines. With a key, Claude Opus 5.5 (effort `low`, server-side refusal fallback, cached system prompt) runs a tool loop over the same engines: `find_products`, `explain_product`, `compare_products`, `check_stack`, `do_i_need_it`, `products_with_ingredient` and `escalate`. Tool schemas are `strict` and enum-constrained to real slugs.
- **Languages.** It replies in the shopper's language (Hindi, Kannada, Tamil, Telugu, Malayalam, Marathi, Bengali, Punjabi) using natural wording, not literal translation.
- **Hard guards outside the model:**
  - Any medical context (conditions, pregnancy, medication, children, reactions) is routed to an expert before the model is called.
  - All model text is linted, and sentences with banned terms are dropped.
  - Product cards render approved claims from data.
- **Label reading.** Claude vision with a Zod structured-output schema extracts brand, product, serving, suggested use, every ingredient and dose, and warnings. The shopper confirms or edits before the stack check runs.
- **Generative UI** (`planPage`): today a deterministic registry planner. An LLM planner can pick from the same component registry under a JSON schema.

---

## 5. Compliance gating (source: `superbeing-compliance-check` skill + brief)

| Item in the head's list | How it's built |
|---|---|
| GLP Arc™ World, GLP Nutrition Support, U16–U18 | Built behind `FLAGS.glpArc = false`; hidden SKUs never enter the graph. |
| Hydra Heat (U12), Night Out (U15), Deep Sleep (U05), U10, W02, M01, M03 | "Coming soon" with no claims. Never recommended; the HYDRA selector suggests an available alternative. |
| Reviews & social proof | Verified purchase only, moderated, start empty. No seeded reviews or ratings. |
| Creator content | Built but `FLAGS.creatorContent = false` until ASCI disclosure wiring is signed off. |
| Competitor comparison | Ingredient-level only via Scan My Stack. No competitor names in public UI. |
| Can I take these together? | Label comparison with totals and mandatory warnings. Never a yes/no. Escalates when medication, pregnancy or review flags apply. Wording pending counsel. |
| Evidence references | Shown as "pending science review". No invented citations. |
| Sitewide | Food-supplement disclaimer in the footer, banned-term linter on generated text. |

### Goal labels that needed a compliant rename (please approve)

| Head's label | Built as | Why |
|---|---|---|
| Fix My Gut | Gut Comfort | "Fix" is an implied cure claim. |
| Sleep Better | Wind Down & Sleep | Result claim; the permitted claim is "supports sleep quality". |
| Stress Less | Calm & Resilience | Reduction claim; the permitted claim is "supports stress resilience and calm". |
| Stay Sharp | Focus & Memory | Kept close to the permitted claim wording. |
| Healthy Weight + Strength | Fuller & Stronger | Weight-loss language is not permitted. |
| Hydrate Fast | Hydrate | "Fast" implies speed of results. |
| Get Stronger | Strength & Recovery | Guaranteed-result phrasing. |

---

## 6. 3D architecture (Modules 3, 6, 8, 51)

- **Stage** (`src/three/Stage.tsx`):
  - DPR capped (`[1,2]` full, `[1,1.25]` lite).
  - Rendering pauses off-screen via IntersectionObserver (`frameloop="never"`), and is `demand` on lite.
  - `PerformanceMonitor` steps the tier down on slow frames; WebGL context loss degrades to 2D.
  - Lights are local (Lightformers), because CDN HDRIs would break the same-origin CSP.
- **Body Explorer:** a procedural, gender-neutral figure (lathe and capsules, ~12k triangles, no licensed model). It has need-coloured hotspots, pointer parallax, drag-rotate and a scroll-driven camera. Every zone is also a real button, and the SVG body map is the 2D twin.
- **Product digital twin:** procedural packs (carton, stick, melt, bottle, tub) with canvas-printed labels from the catalogue. Modes:
  - rotate, front, back
  - open pack / tear / open cap
  - pour & mix (instanced powder into a glass)
  - actual size beside a ₹10 coin
  - serving water level

  The motion tier falls back to the existing 36-frame turntable.
- **Ingredient orbit:** actives sized by log(daily amount) and coloured by category, with tap for detail. It has an accessible list/select twin.
- **Quality tiers** (`src/lib/quality.ts`) are chosen from WebGL2, device memory, cores, pointer type, Save-Data/2G and reduced motion. Users can override in the Privacy centre or the 3D/2D toggle; `?quality=` is for QA.
- **Recommended next step for production art:** model hero packs in Blender, export glTF with Draco/meshopt and KTX2 textures (≤1 MB per model, ≤50k triangles), and swap them into `PackTwin` behind the same props.

---

## 7. Route map

| Area | Routes |
|---|---|
| Acquisition | `/` (hero → 3D body explorer → goals → Give Me One → tools → moments), `/find`, `/goals/[goal]`, `/body`, `/worlds`, `/worlds/[world]`, `/for-you?q=`, `/learn`, `/learn/[slug]`, `/ingredients/[slug]`, `/compare` |
| Product | `/products/[slug]` adds: pincode promise, 3 Things to Know + science modes + listen + Hindi, digital twin, truth panel, Before I Buy, four separated sources, Food First |
| Stack intelligence | `/scan`, `/together`, `/flow`, `/food-first` |
| Commerce | `/cart` (predictive cart), `/checkout` (server-priced, pincode/COD rules, UPI-first mock gateway, part-prepaid COD), `/track/[id]`, `/invoice/[id]` (GST print), `/passport/[sku]/[batch]` |
| Retention | `/pantry` (+ Stay Stocked + Value Guardian), `/today`, `/refer`, `/r/[code]`, `/privacy` |
| Internal | `/admin` (contribution waterfall, profit by SKU / pincode / channel / creator / payment / zone, CAC, funnel, zero-result searches, waitlists, support queue, promotion firewall) |
| API | `/api/me` `/api/auth` `/api/orders` `/api/orders/[id]` `/api/pantry` `/api/subscriptions` `/api/routines` `/api/events` `/api/pincode/[pin]` `/api/referral` `/api/tickets` `/api/reviews` `/api/guide` `/api/scan` `/api/admin` |

---

## 8. Security, privacy, performance

- **Sessions:** HMAC-signed httpOnly cookie. An anonymous user is created on the first API call, and OTP login merges it into the phone account. Admin is password-gated (`ADMIN_PASSWORD`).
- **Server trust:** prices are always recomputed server-side with `quote()`. Inputs are cleaned with the existing validators, request sizes are capped, and only live SKUs can be ordered or subscribed.
- **CSP and permissions:** CSP stays same-origin; Claude is called server-side only. Permissions-Policy now allows `camera=(self)` (barcode) and `microphone=(self)` (voice).
- **Consent:** analytics are first-party and dropped if analytics consent is off. Turning personalisation off **deletes** the stored profile.
- **Performance:**
  - 3D chunks are lazy (`next/dynamic`, `ssr:false`) and load below the LCP hero image.
  - Product, goal, world, learn and ingredient pages are prerendered; params are read inside Suspense (Cache Components instant navigation).
  - Scroll entrances wait for hydration (no mismatches).

---

## 9. What needs business input before launch

| Item | Status |
|---|---|
| Prices | Placeholders. Hydra pack counts are also placeholders. |
| COGS, freight, payment fees, RTO rates | Demo assumptions in `DEFAULT_COSTS`. Finance should replace them via `settings.costs`. |
| Manufacturer, FSSAI licence, batch and test data, GTIN barcodes | Demo. |
| Payment gateway | Razorpay keys and webhook. The adapter shape is ready in `/api/orders/[id]`. |
| SMS/WhatsApp | An OTP provider and WhatsApp Business API; click-to-chat works today with a placeholder number. |
| Counsel | Sign-off on the overlap/interaction wording, the affron® warning, "Not an ORS", and the goal renames above. |
| Science team | Evidence references per ingredient. |
| AI | `ANTHROPIC_API_KEY` for multilingual SuperGuide and label photos. |
| AI crawlers | `robots.ts` blocks AI crawlers, which conflicts with the AEO/GEO goal. Decide whether to allow answer-engine crawlers (and keep blocking training-only ones). |

---

## 10. Roadmap

- **P1, to harden from preview:**
  - Experience Twin UI on top of `profiles`.
  - Today wins history.
  - LLM generative-UI planner.
  - Real lifestyle-world 3D scenes.
  - Multilingual UI strings (SuperGuide already answers in Indian languages).
  - UGC upload and moderation, creator storefronts, community.
- **P2, designed only:** Family Universe (the `owner` field already exists on the pantry), expert marketplace and booking, wearable and lab integrations, Seller Central and Brand Registry, Fulfilled by Nuvexa, agent-ready commerce (MCP endpoint over the engines), global marketplace.
