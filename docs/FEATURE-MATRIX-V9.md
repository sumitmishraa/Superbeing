# Feature matrix v9: the head's master spec, item by item

Generated from `docs/spec-coverage.json` on 2026-12-18 by `tools/spec-coverage/render.mjs`. Do not edit by hand.
Every evidence path is checked by `src/engines/v9.test.ts`, so nothing below is marked built without a file behind it.

**Cut-off:** Part 21 stops after marketplace categories #1 and #19 of the 35 planned. Everything after that point was not received and is not counted.

## Totals

| Status | Meaning | Items |
|---|---|---|
| live | Already on the site before v9, working | 11 |
| returned | Built earlier, parked in v8, back in v9 inside a world | 1 |
| new | Built in v9 | 10 |
| partial | Part of the item is built; the rest is named in the note | 14 |
| later | Planned for a later phase; not built | 8 |
| blocked | Held for a legal, safety or regulatory reason | 3 |
| needs-input | Needs a decision or a fact from the company | 2 |
| **all** | | **49** |

## By part

| Part | Section | Item | Status | Evidence | Note |
|---|---|---|---|---|---|
| 1 | 1. Fundamental business objectives | India-first D2C store selling only what can be sold legally today | live | `src/app/shop/page.tsx`<br>`src/lib/compliance.ts` | Six capsules on sale. Blocked SKUs stay hidden by the compliance module. |
| 1 | 2. Final customer segments | 20 customer segments | partial | `src/data/universe.ts`<br>`src/app/worlds/page.tsx` | Adults, women, men, vegetarians, gym, shift and office workers are served by goals, worlds and Find my fit. Children and teens: parent-led food content only, no child profiles (DPDP child-data rules). International: later. |
| 2 | 3. Five signature 3D worlds | Body, Life, Truth, Me and Community worlds | new | `src/app/universe/page.tsx`<br>`src/app/universe/[world]/page.tsx`<br>`src/three/Universe.tsx`<br>`src/features/universe/CapsuleMap.tsx` | Live 3D capsule hub where the device allows it, SVG twin everywhere else. 25 tools and pages grouped into the five worlds. |
| 2 | 4. Eleven selectable experience modes | Energy, Calm, Truth, Value, Express, Explore, Accessible, Minimal | new | `src/lib/modes.ts`<br>`src/lib/mode.ts`<br>`src/components/sb/ModePicker.tsx` | 8 of 11 built. Applied before first paint, remembered on the device, nothing sent to a server. |
| 2 | 4. Eleven selectable experience modes | Creator, Family, Local modes | later | – | Need creator storefronts, family profiles with parental consent, and regional-language content first. Shown as 'planned', not as empty options. |
| 2 | 5. Five-angle 3D product visualisation | Front, back, inside, exploded and usage views | new | `src/app/look-closer/page.tsx`<br>`src/three/Pack.tsx`<br>`src/features/product/LookCloserView.tsx` | Built from the real pack renders and label data. No coating chemistry or excipients shown (CM documents are restricted). |
| 2 | 5. Five-angle 3D product visualisation | 360° rotation, ingredient hotspots, tappable labels, recycling info | live | `src/app/products/[slug]/page.tsx`<br>`src/three/Pack.tsx` | Product page twin, label X-ray and pack recycling notes. |
| 2 | 5. Five-angle 3D product visualisation | AR scale and virtual unboxing | later | – | Needs measured pack dimensions and a USDZ/GLB pipeline. |
| 2 | 5. Five-angle 3D product visualisation | Batch-linked digital product twin | partial | `src/app/passport/[sku]/[batch]/page.tsx` | Passport pages exist; records are examples and now say so on screen. Real batch data comes from the manufacturer at launch. |
| 3 | 6. Main navigation and Gen Z terminology | 28 customer-facing labels | partial | `src/components/layout/Header.tsx`<br>`src/components/layout/MenuOverlay.tsx`<br>`src/data/universe.ts` | Header keeps five plain buying links plus Explore (v8 finding: fewer choices sold more). Find My Fit, Check My Stack, Get Me Sorted, My Super Space, Super Play, Build It With Us and Proof, Not Hype are live under those names inside the worlds. |
| 4 | 7. Personalised 3D homepage (sections 1–9) | Homepage sections | live | `src/features/home/HomePage.tsx` | One new band leads to the universe. Express mode folds the story sections away. |
| 4 | 8. Preventive wellness universe (sections 10–20) | Wellness education sections | partial | `src/app/learn/page.tsx`<br>`src/app/goals/[goal]/page.tsx`<br>`src/app/food-check/page.tsx` | Called 'everyday foundations' on site: 'preventive' is a disease-claim risk under FSSAI rules and our own linter. |
| 4 | 9. Personalised commerce (sections 21–30) | Personalised commerce | live | `src/app/find/page.tsx`<br>`src/app/compare/page.tsx`<br>`src/app/subscribe/page.tsx`<br>`src/app/get-me-sorted/page.tsx` | Find my fit, compare, subscribe, and the new Get me sorted cart. |
| 4 | 10. Family universe (sections 31–39) | Family profiles and caregiver tools | later | – | Needs verifiable parental consent under the DPDP Rules before any child or family profile. |
| 4 | 11. Journey, rewards and repeat purchases (sections 40–47) | Orders, refills, referral | live | `src/app/account/page.tsx`<br>`src/app/refer/page.tsx`<br>`src/app/my-space/page.tsx` | Rewards points (Super Perks) not built; see Part 10. |
| 4 | 12. Play, learn, community and co-creation (sections 48–52) | Play, learn, co-create | new | `src/app/super-play/page.tsx`<br>`src/app/build-it-with-us/page.tsx`<br>`src/app/learn/page.tsx` |  |
| 4 | 13. Global nutrition and knowledge (sections 53–57) | Global knowledge sections | later | – | India first. Global needs a country-by-country claims review. |
| 5 | 14A. Sixteen established categories | 16 categories to outperform | partial | `src/data/products.ts` | 6 of 16 territories covered by the live capsules (daily basics, women, men, hair, stress, strength). Hydration, gut, strips and children: blocked or later (ORS, GLP, child-safety and claim limits). |
| 5 | 14B. Twenty-four white-space opportunities | 24 white-space ideas | new | `src/data/ideas.ts`<br>`src/app/api/votes/route.ts`<br>`src/features/admin/TargetDemand.tsx` | Turned into a one-vote-per-person demand test, ranked in /admin. Still hypotheses until votes and pre-orders show demand. |
| 6 | 15. SuperGuide conversational AI | SuperGuide | live | `src/app/guide/page.tsx`<br>`src/server/ai.ts` | Facts come only from the engines; every reply passes the compliance linter. v9 adds the prepare_cart tool. |
| 6 | 16. Find My Fit decision engine | Find My Fit | live | `src/app/find/page.tsx`<br>`src/engines/advisor.ts` |  |
| 6 | 17. Generative UI: Build My Page | Build My Page | returned | `src/app/for-you/page.tsx` | Back in the Life world. |
| 6 | 18. Agentic checkout: Get Me Sorted | Steps 1–9: understand, check, compare, cost, offers, prepare, review | new | `src/app/get-me-sorted/page.tsx`<br>`src/engines/prepare.ts` | Budget-aware, never adds blocked SKUs, and every set passes the Scan My Stack overlap check. |
| 6 | 18. Agentic checkout: Get Me Sorted | Step 10: complete the transaction | blocked | – | Deliberately not built: the shopper always pays at checkout. Autonomous payment needs RBI e-mandate rules and an explicit consent design. |
| 7 | 19. Product detail page features | Doses, claims, how to take, warnings, recycling | live | `src/app/products/[slug]/page.tsx` |  |
| 7 | 20. Super Truth features | Passport, overlap check, change log, consumer rights | new | `src/app/what-changed/page.tsx`<br>`src/app/consumer-rights/page.tsx`<br>`src/app/scan/page.tsx`<br>`src/app/together/page.tsx`<br>`docs/DARK-PATTERN-AUDIT.md` | What changed? and Your rights here are new; Scan and Together returned. |
| 7 | 20. Super Truth features | Ingredient evidence library | blocked | `src/app/evidence/page.tsx`<br>`src/data/evidence.ts` | Built and switched off (flags.evidenceLibrary) until the science team and counsel approve the wording. |
| 8 | Super Life: 30 consumer applications | 30 apps | partial | `src/app/pantry/page.tsx`<br>`src/app/today/page.tsx`<br>`src/app/flow/page.tsx`<br>`src/app/my-space/page.tsx` | Built as web tools, not native apps: pantry, today, flow, scan, together, food check, my space. Native apps are a later phase. |
| 8 | 21. Ten additional mini applications | Use What I Have, Monthly Nutrition, Refill Check, Compare Anything | partial | `src/app/pantry/page.tsx`<br>`src/app/my-space/page.tsx`<br>`src/app/compare/page.tsx` | Lunchbox, Recipe Rescue and Appointment Ready: later. |
| 9 | All 80 consumer-first UX features | 80 UX features | partial | `docs/CRO-PLAYBOOK.md` | The honesty features (no fake urgency, price history, example-data markers) are live. Not mapped one by one in this pass. |
| 10 | 22. All 20 original games | Skill and learning games | new | `src/app/super-play/page.tsx`<br>`src/data/play.ts` | 4 built: quiz, match the nutrient, memory match, 7-day Food First challenge. Facts sourced from NIN and IFCT 2017. |
| 10 | 22. All 20 original games | Spin, scratch and mystery-box games | blocked | – | Chance-based prizes need a legal view under the Online Gaming Act 2025 and Rules 2026. |
| 10 | 23. Super Perks loyalty | Points and tiers | later | – | Badges only for now; points need accounting and expiry rules. |
| 10 | 24. Community and co-creation | Co-creation, referrals, stories | partial | `src/app/build-it-with-us/page.tsx`<br>`src/app/refer/page.tsx`<br>`src/app/superhero/page.tsx` | Forums and creator storefronts: later, with moderation. |
| 11 | 25. Online commerce essentials | Cart, checkout, COD, tracking, invoices | live | `src/app/checkout/page.tsx`<br>`src/app/track/[id]/page.tsx`<br>`src/app/invoice/[id]/page.tsx` | ₹49 COD fee on full COD only. |
| 11 | 26. Omnichannel sales integration | Marketplaces, quick commerce, retail | later | – |  |
| 11 | 27. Supply chain intelligence | Stock, refill prediction, pincode check | partial | `src/app/api/pincode`<br>`src/engines/advisor.ts` | Stock levels are example data until the warehouse feed exists. |
| 12 | 28. 250-competitor benchmark | 250 competitors | partial | `docs/COMPETITOR-TEARDOWN.md` | A handful audited by hand (see the teardown). The 250 list is unaudited, as the spec itself says. |
| 12 | 31. Continuous market research engine | Demand research | new | `src/app/api/votes/route.ts`<br>`docs/RESEARCH-V9.md` | Votes are the first measured demand signal. |
| 13 | 32–33. Product development and manufacturing | R&D cycle | needs-input | – | Formulation, pilots and stability work sit with the science team and the contract manufacturer. |
| 14 | 34. 25 central AI capabilities | Central AI brain | partial | `src/server/ai.ts`<br>`src/engines/advisor.ts` | Intent, tool use and on-device memory exist in SuperGuide. Enterprise memory and multi-agent orchestration: later. |
| 15 | 48 proprietary MCP service families | 48 MCP services | later | – | SuperGuide's 8 engine tools are the seed. Exposing them as MCP services is a later phase. |
| 16 | 60 AI intelligence engines | 60 engines | partial | `src/engines/advisor.ts`<br>`src/engines/overlap.ts`<br>`src/engines/food.ts`<br>`src/engines/prepare.ts`<br>`src/engines/economics.ts` | Five tested engines cover the Indian Food Context, Affordability, Regret Prevention, Decision Fatigue and Trust items. The rest are named, not built. |
| 17 | 38–40. Low-CAC acquisition | Referral, landing pages, SEO, llms.txt | live | `src/app/lp/[slug]/page.tsx`<br>`src/app/refer/page.tsx`<br>`public/llms.txt`<br>`src/app/sitemap.ts` |  |
| 18 | 41–42. Retention system | Subscriptions, refill reminders, pause | live | `src/app/subscribe/page.tsx`<br>`src/app/api/subscriptions`<br>`src/app/pantry/page.tsx` |  |
| 19 | 43–45. 48 monetisation models and memberships | Monetisation | partial | `src/app/bulk/page.tsx`<br>`src/app/subscribe/page.tsx` | D2C, subscriptions and bulk are live. Paid memberships and ads: later. |
| 20 | 47. Target commercial model | ₹1,100 order, ₹715 cost, ₹250 CAC, 50% repeat | new | `src/engines/economics.ts`<br>`src/features/admin/TargetDemand.tsx` | Reproduces ₹135, ₹307.5, 35% and 2,491 orders a day. Target versus actual in /admin. |
| 21 | 48. Marketplace-ready architecture | Super Market marketplace | later | – | Spec cut off after categories #1 and #19 of 35. |
| – | Facts the site needs | Grievance officer, country of origin, FSSAI licence, phone numbers | needs-input | `src/lib/site.ts` | Fields exist and show 'Being appointed' until filled. Required before 1 January 2027. |
