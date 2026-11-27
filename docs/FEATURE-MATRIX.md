# Feature matrix: the head's 66 modules against the local build

## Status key

| Status | Meaning |
|---|---|
| **Built** | Works end to end locally. |
| **Preview** | Works, marked "Preview" in the UI, needs hardening. |
| **Partial** | Some items built; the gaps are listed. |
| **Designed** | Data model and architecture exist; no UI yet. |
| **Blocked** | Built but switched off by compliance (flag). |
| **Input** | Needs business data or keys. |
| **P2** | Not started by design. |

**How to read the Where column:** "API x" means `/api/x`. Bare names are files or functions in `src/`. In Module 22, "pantry" is the API route and "Pantry" is the page.

## Module by module

| # | Module | Status | What exists | Where | Gaps / needs |
|---|---|---|---|---|---|
| 1 | Core ecommerce | Built | Mobile-first site, catalogue, category, PDP, search, filters, sort, wishlist, recently viewed, cart, mini-cart, coupons, bundles via add-on rail, order confirmation, tracking, cancellation, returns/refund request, account, reorder, GST invoice print, WhatsApp click-to-chat | existing store; checkout, track, invoice; API orders | Payment gateway keys (**Input**); gift cards later; support number |
| 2 | Product discovery | Built | Goal, gender, format, life-stage (40+ world), budget, routine and lifestyle discovery; ingredient search; natural-language search via SuperGuide / For You; voice input | `/find`, `/goals/*`, SuperGuide, `/for-you`, `parseIntent` | Voice depends on browser Web Speech |
| 2b | 15 consumer goals | Built | 14 live goals; GLP Nutrition Support is **Blocked** (flag) | `goals.ts` | Approve 7 compliant renames (ARCHITECTURE §5) |
| 3 | 3D homepage & Body Explorer | Built | R3F hero figure, mouse/touch/drag, scroll-driven camera, lightweight tier, 10 zones → journey sheet | `src/three/*` | Production art (glTF) optional |
| 4 | Lifestyle worlds (13) | Preview | Situation → action → food → product → availability → buy | `/worlds/[world]` | Per-world 3D scenes |
| 5 | Category worlds | Preview | Gut (compare), Sleep (24h clock), Stress (workday timeline), HYDRA "What kind of day is it?", Women, Men | `/worlds/{gut,sleep,stress,hydra,women,men}` | GLP Arc World **Blocked**; digestive-journey animation |
| 6 | 3D product twin | Built | 360°, pinch/scroll zoom, front/back, open pack, sachet tear, pour animation, actual-size tablet/softgel vs ₹10 coin, serving water level, storage, components, recycling, QR | `src/three/Pack.tsx`, PDP | Stick-specific opening animation is shared with sachets; direct-to-mouth demo for melts |
| 7 | Product Truth Graph | Built | Formula, quantities, forms, active vs base, serving, servings, purpose, suitability flags, warnings, manufacturer, testing, formula and packaging version | `graph.ts`, PDP truth panel | Evidence references (**Input**: science team); real batch data |
| 8 | 3D ingredient explorer | Built | Floating orbit, tap for amount, form, source, reason, works-alongside, evidence status; list twin | `src/three/Ingredients.tsx` | Origin map |
| 9 | Fast information | Built | 3 Things to Know; 15s / 60s / full / visual; audio (speech synthesis); Hindi via SuperGuide | PDP `ScienceLayers` | Other regional languages need the AI key |
| 10 | Generative UI | Preview | Intent → ordered component registry (world, education, product, availability, trial, compare, Food First, tool, expert) | `/for-you`, `planPage` | LLM planner over the same registry |
| 11 | SuperGuide | Built | NLU, follow-ups, discovery, ingredients, formula, compare, overlap, format, budget, pantry via tools, order help, escalation (human / expert / adverse event), multilingual, voice in | `/guide`, launcher, `server/ai.ts` | Competitor comparison is ingredient-level only; needs `ANTHROPIC_API_KEY` for free-text multilingual |
| 12 | Give Me One | Built | One pick, why, confidence meter, trial, compare, "I need another answer", Food First, finish current, no product, expert | `components/sb/GiveMeOne.tsx` | — |
| 13 | Adaptive quick check | Built | Goal, format (only if it matters), routine, safety (only when flagged). **At most 3 questions**, unit-tested | `nextQuestion` | Diet/current-supplement questions route to Scan My Stack |
| 14 | Customer Experience Twin | Designed | `profiles` table, consent-gated PATCH API (goals, format, flavour, budget, rejected, language, depth, routine, channel, life moment) | API me | Preference-editing UI beyond the privacy centre |
| 15 | Scan My Stack | Built | Live barcode/QR (BarcodeDetector), label photo → AI extraction with confirmation, search, manual entry; Keep / Compare / Duplicate / Finish First / Simplify / Professional Review | `/scan`, API scan | Real GTIN database for other brands |
| 16 | My Current Routine | Built | Our and other brands' products, timeline, overlap, duplication, complexity, review flags | `/flow` + `/scan` + `/pantry` | — |
| 17 | Can I take these together? | Built | Product comparison, overlap with totals, duplicates, complexity, review triggers, "why we need more info" | `/together` | Counsel sign-off on wording (**Input**) |
| 18 | No-Buy intelligence | Built | Buy / Try smaller / Finish current / Replace / Food First / No product / Professional review | `noBuy`, PDP, Give Me One | — |
| 19 | Before I Buy | Built | All 7 questions on every live PDP, from pantry and orders | PDP `BeforeIBuy` | — |
| 20 | One-Tap Simplify | Preview | Removes duplicates, merges flexible timing, respects budget, before/after | `/flow`, `simplify` | Subscription simplification UI |
| 21 | Build My Flow | Built | Drag or tap onto 8 slots, timing from pack instructions, conflicts, actions, cost/day, save, share link and story image | `/flow`, API routines | — |
| 22 | My Pantry | Built | Owned items, quantity, servings left, unopened, batch, expiry, owner, subscription link, reorder, delay, pause, remove | `/pantry`, API pantry | — |
| 23 | Predictive refill | Built | Usage estimate, run-out and refill dates, "Still have enough?", delay, frequency | `predictRefill`, `/pantry` | Larger/smaller pack advice |
| 24 | Stay Stocked | Built | Subscribe in cart, skip, pause, delay, frequency, switch pack, one-tap cancel | `/pantry`, API subscriptions | Switch-product picker UI (API exists) |
| 25 | Subscription Value Guardian | Built | Checks stock, pause, open complaint, quantity → Ship / Delay / Reduce / Pause | API subscriptions | Scheduled job to act before dispatch |
| 26 | My Today | Preview | Next best move, routine, Food First, products, order status, refill, wins, one lesson, Ask SuperGuide | `/today` | — |
| 27 | My Journey | Partial | Orders, pantry history, routines, preferences stored | DB | Journey timeline UI |
| 28 | My Wins | Preview | Hydration check-ins, savings, skipped deliveries, routine moments | `/today` | Learning-completed tracking |
| 29 | Food First | Built | Interactive plate (8 groups), goal suggestions, share checklist; Food First on every goal, PDP and world | `/food-first` | 3D plate (SVG today) |
| 30 | Prevent & Thrive | Designed | Covered by goals and worlds (nutrition, hydration, movement, sleep, stress, gut, strength, ageing) | `goals.ts`, `WORLDS` | Dedicated 3D ecosystem scene |
| 31 | Life-moment personalisation | Preview | Travel, gym, office, exam, fasting, hot day, active 40+, healthy ageing worlds | `/worlds` | Night-shift and senior worlds; saving the moment to the profile |
| 32 | Pincode & local commerce | Built | Checker, availability, ETA, warehouse, quick-commerce flag, COD / part-COD / prepaid eligibility, trial availability | API pincode, PDP, checkout | Real serviceability feed (**Input**); authorised retailers |
| 33 | Need-moment commerce | Built | Declared context → product (hot → Hydra, gym → Move, travel → portable, running out → refill, evening → night routine) | `/for-you`, worlds, Today | — |
| 34 | Real-time inventory | Partial | Available / low / unavailable states, delivery promise | `operations.ts` | Live stock feed; restocking/preorder states in UI |
| 35 | Predictive cart | Built | Duplicate, pantry, recent order, overlap, downsize to trial, delay, consolidate shipments | cart `PredictiveCart` | — |
| 36 | Fast checkout | Built | Guest + session checkout, UPI-first, saved addresses (local), COD confirmation, part-prepaid COD, mobile pay bar | `/checkout` | Saved preferred payment; one-click repeat (reorder exists) |
| 37 | Product Passport | Built | QR target: SKU, batch, mfg, expiry, formula and packaging version, manufacturer, tests, authenticity, storage | `/passport/[sku]/[batch]` | Real batch data (**Input**) |
| 38 | What changed? | Designed | `formulaVersion` / `packagingVersion` on the truth graph; pantry holds batch | `graph.ts` | Diff UI for returning users |
| 39 | Reviews & social proof | Built | Verified-purchase capture (taste, convenience), moderation, scores API; empty by design | API reviews, track page | AI review summarisation once volume exists |
| 40 | Four perspectives | Built | Science / Expert / Customers / Creator kept separate | PDP `Perspectives` | Expert notes (**Input**); creator content **Blocked** |
| 41 | Creator commerce | Partial | Creator codes, attribution, creator profitability and CAC | admin, `creators` | Storefronts and video pages **Blocked** (ASCI wiring) |
| 42 | UGC | P2/P1 | — | — | Upload, moderation, rights |
| 43 | Shareable experiences | Built | Share compare, routine, Food First, HYDRA day, referral; WhatsApp card, Instagram story image, copy link | `ShareRow` | — |
| 44 | Referral | Built | Unique code, landing page, reward after delivered first order, stats, attribution into orders | `/refer`, `/r/[code]` | Referral wallet/credit redemption |
| 45 | Community | P1 | — | — | Campus, gym, clubs, challenges |
| 46 | Co-Create | P1 | Waitlist exists | API tickets (waitlist) | Voting, prototypes |
| 47 | Demand before inventory | Partial | Coming-soon pages + waitlist counts in admin | admin | Price tests, concept voting |
| 48 | Multilingual | Partial | SuperGuide answers in 9 languages with the AI key; Hindi explain on PDP | `server/ai.ts` | UI string translation |
| 49 | Accessibility | Built | 2D alternative, reduced motion, keyboard (zone buttons, toolbars), screen-reader labels, low-data tier, audio mode | `quality.ts`, `/privacy` | High-contrast and large-text toggles |
| 50 | Mobile-first performance | Built | Thumb tab bar (Shop / Find / Today / Cart), swipe goal cards, tap targets ≥44px, lazy 3D, one-tap WhatsApp, UPI-first, reorder | layout | Lighthouse run on a production build |
| 51 | Adaptive 3D quality | Built | Full / lite / motion / static from device, network, Save-Data, reduced motion; runtime downgrade; user override | `quality.ts`, `Stage.tsx` | — |
| 52 | Self-healing site | Partial | Fallbacks: AI → rules, WebGL → 2D, camera → typing, payment failure → retry/COD | throughout | Central monitoring/alerts |
| 53 | Self-updating truth | Designed | Single source → PDP, 3D labels, compare, explorer, SuperGuide all read the graph | `src/data` | Approval workflow for ads/CRM/marketplace sync |
| 54 | SEO / AEO / GEO | Built | Product, FAQ and breadcrumb schema; goal, ingredient and question pages; sitemap; `llms.txt` | `/learn`, `/ingredients`, `/goals` | Regional pages; robots currently blocks AI crawlers (decision needed) |
| 55 | Organic content engine | Partial | 8 seeded question pages in the Answer → Food First → Tool → Product format | `learn.ts` | Content calendar |
| 56 | Customer support | Built | AI first response, human handoff, WhatsApp, order/refund/product-use/complaint capture, adverse-event priority, chat history on device | SuperGuide, API tickets, admin | Agent inbox |
| 57 | Expert care | Partial | Escalation to expert / pharmacist / doctor pathway | SuperGuide, Give Me One | Booking and dietitian availability |
| 58 | Family Universe | P2 | Pantry `owner` field | `pantry` | Profiles per member |
| 59 | Privacy & trust | Built | Why am I seeing this, data used, edit preferences, clear history, personalisation off (deletes), consent centre | `/privacy`, API me | Anonymous browsing is the default |
| 60 | Low-CAC growth | Partial | Referral, SEO/AEO, shareable tools, WhatsApp, waitlists, free checkers | various | Community, UGC |
| 61 | Profitability engine | Built | Per-order contribution waterfall; SKU, order, pincode, campaign, creator, channel and shipping profitability | `economics.ts`, `/admin` | Real costs (**Input**) |
| 62 | CAC intelligence | Built | CAC by campaign, creator, product, pincode; ceiling rule; payback; Day-45 repeat; Day-90 contribution | `/admin` | Ad-platform spend import |
| 63 | Profitability firewall | Built | Coupon, free shipping, bundle, creator code, marketplace offer → approve / needs approval / reject | `/admin` | Wire into checkout coupon validation |
| 64 | Retention intelligence | Designed | Events, orders, pantry, tickets available | DB | Day-0/2/7/14/30 journeys, churn scores |
| 65 | Competitor intelligence | Input | Brief's competitor sheet | xlsx | Internal-only tool |
| 66 | Analytics | Built | First-party events across the journey; funnel and zero-result searches in admin; RTO, refund, delivery rates | API events, `/admin` | Day-45/90 cohort view by product |

## Head's P0 list → status

All built, except:

| P0 item | Status | Blocker |
|---|---|---|
| Trial packs | Built for U01 only | Only U01 has a trial pack in the brief. Other SKUs need a business decision. |
| CAC tracking | Built | Needs real spend data. |
