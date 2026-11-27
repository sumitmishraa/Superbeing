# Competitor teardown: SuperYou, Decode Age, OZiva, Yoga Bar

Studied 2026-11-27, during all four brands' Black Friday sales. For each site we read the homepage, a collection page and a product page, and opened the cart as a guest. Nothing was bought and no account was used. OZiva renders client-side (Shopify Hydrogen) and was read in a real browser.

## At a glance

| | SuperYou | Decode Age | OZiva | Yoga Bar |
|---|---|---|---|---|
| **Says who / what / why in the first screen** | Weak: the hero is an image only | Medium: longevity message plus a quiz tile | Weak: promo hero, mission far down | Best of the four, but framed as food |
| **Navigation** | Flat list by format | Shop All mega-menu, quiz, Biome test | By concern and by category | By format |
| **Collection filters** | None | Best: goal, ingredient, form, price, rating | None | None |
| **Card** | Rating, macro chips, MRP/% | Badge, dose, 1/2/3 pack picker on the card | Badge plus rating, benefit* | ₹/gram, size pills |
| **Product page** | Lab-report tab, trial sachets | Per-capsule price ladder, pincode/COD check, coupon, sticky add-to-cart, FSSAI number | Packs named by duration, value stack, studies tab, fake scarcity | Story, delivery check, sticky add-to-cart |
| **Cart** | Drawer, free-shipping bar, add-ons, coins | Drawer, bought-together, COD ₹99 advance | Full page, 3-step, auto coupon plus gift | Drawer, 3-tier gift bar |
| **Look** | Red/black, sporty | Blue/white, clinical | Green/cream, urgency badges | Purple/yellow, playful |

## Table stakes (and how v5 meets them)
1. **MRP, sale price and % off.** v5 shows price and ₹/day. There is no MRP until a real one exists, because a made-up reference price is a CCPA dark pattern.
2. **Pack-size picker on the card or product page:** already on the product page (PackSizePicker); the card shows the price range.
3. **Cart drawer with an add-on rail:** CartDrawer plus AddOnRail ("Pairs with your routine").
4. **Free-shipping progress bar:** TierProgress at ₹999.
5. **Prepaid nudge:** UPI first. COD carries a ₹49 fee, shown everywhere COD is mentioned.
6. **Offer bar and coupon:** AnnouncementBar plus OffersSheet.
7. **Benefit chips:** the dose chip on cards and claim lines on the product page.
8. **Sticky add-to-cart:** StickyBuyBar.
9. **Support and FAQ:** SuperGuide plus the new home FAQ with FAQPage JSON-LD.

## Where v5 beats them
1. **The hero answers who, what and why.** A real person turns in 360°, and each point on the body shows the everyday problem and the formula made for it, with price, ₹/day and Add. None of the four does this; the closest are Decode's goal chips and OZiva's concern menu.
2. **Problem-first storytelling.** A "Sound familiar?" strip of real-life moments comes before any product grid.
3. **Dose on the card.** The lead active and its printed dose appear on every card. Only Decode shows dose, and it cuts titles off with "…".
4. **Integrity.** No stars, review counts, "#1" or scarcity until verified reviews exist (`flags.verifiedReviews`). Decode claims "2L+ reviews" on a product with 1 review, and OZiva shows "less than 58 left".
5. **Evidence.** The label X-ray, dose labels, science layers and the body explorer already go deeper than any competitor's "backed by science" badge.

## Compliance traps seen on competitor sites and kept out of ours
- "No side effects" (OZiva).
- GLP-1 claims (OZiva).
- Comparative efficacy claims ("faster than salicylic acid").
- Scarcity counters.
- Site-wide review totals that don't match per-product counts.

All v5 copy was run through `lint()` in `src/lib/compliance.ts`: 333 strings, 0 hits.

## Open follow-ups this teardown points to
- Real MRP, so % off can be shown honestly.
- Desktop filter rail on the shop page. The current toolbar plus drawer already covers need, format, line and sort.
- A per-day ladder by pack size on the product page, and packs named by duration ("1 month / 2 months").
- A batch lab report (CoA) slot and the FSSAI licence number once issued (`src/data/truth/operations.ts` says "to be printed at launch").
