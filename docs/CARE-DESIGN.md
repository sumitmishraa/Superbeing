# v10 "Care": design brief for the product page and the tool pages

Scope: the product page (PDP) and the new tools only: Get me sorted, SuperGuide, Food check, Super Play,
Build it with us, My space, Look closer, What changed? / Your rights here, Experience modes, and the tools
hub (`/universe`). Home, shop, cart, checkout and admin keep their look. Engines, prices, store logic,
API routes and compliance rules do not change.

Goal: more first orders and more monthly repeat buyers. Every page must answer three questions on its
first screen (what this is, what it does for me, what to do next) and must end with a next step, never
a dead end. The page should feel calm, honest and caring, like a good chemist who also cooks.

## The idea

Superbeing prints every dose on the label. So the signature device is **the label slip**: plans, doses,
totals, refill dates and steps are set as a printed slip with dotted leaders and an inverted total bar
(`Slip`, `SlipRow`, `SlipTotal`). On the PDP the live thing is the buy choice updating the slip (total,
per day, arrives by, runs out around). Use the slip wherever a page sums something up. Do not use it as
decoration.

Direction (tasteskill, seed 974021352, "split-stage"): the picture or pack holds one side while a calm
column scrolls on the other. Big type, whole fields of colour, real photographs.

## House rules (measured, no exceptions)

- Headlines are two lines or fewer at every width. Count characters: about 32 is safe for `c-display`.
- No eyebrow labels, no pill badge above a headline, no tiny uppercase letter-spaced labels.
- No hairline dividers, no 1px outlined boxes, no `divide-y` lists. Separate surfaces with a tone
  step (`c-field` on `c-ground`, `c-deep` for the strongest moment).
- No gradients, no glows, no shadows on things at rest (only `c-float` on menus, popovers, toasts).
- No glass or backdrop blur, no emoji, no decorative blobs, no 01/02 numbering, no monospace.
- No icon-topped card rows and no rows of identical cards. Vary composition section to section.
- No styled accent word in a headline (no italic, serif, coloured or underlined word).
- Sentence case. Running text in full ink at 16px or more; grey only for secondary notes.
- One surface radius (`--c-r`, 20px); controls are full pills.
- Buttons: the existing classes in `globals.css`. `btn` is terracotta and is used for buying only;
  `btn btn-dark` is navy for other primary actions; `btn btn-light` sits on deep fields;
  `btn btn-off` is quiet. Use one primary action per view.
- Real pictures over drawings. The photos below are real-looking scenes with the real labels.

## Where things live

- Styles: `src/app/care.css` (scoped under `.care`, imported by `globals.css`). Add new care classes
  there only if the kit cannot do it, keep them under `.care`, and use theme tokens only (`--snow`,
  `--surface`, `--off`, `--charcoal`, `--body`, `--graphite`, `--accent`, `--save`, `--haldi` = terracotta)
  so the blue, warm and night themes all work. Never edit tokens in `globals.css`.
- Kit: `src/components/care/index.tsx`.
  - `Care`: the `.care` page wrapper.
  - `ToolHero({ title, lead, image, crumbs, meta, children })`: the first screen of a tool.
  - `CareHead({ title, lead })`.
  - `Slip`, `SlipHead`, `SlipRow({ label, value, hint, emphasis })`, `SlipTotal`.
  - `Segmented({ options, value, onChange, label })`.
  - `Reveal({ summary, children })`: a native `details` drawer.
  - `RingMeter({ value, target, unit, label, tone, caption })` and `Bar({ value, max, label, tone })`.
  - `NextStep({ title, text, href, cta, image, secondary })` and `TrustStrip`.
  - Classes: `c-display c-h2 c-h3 c-lead c-text c-note c-num`, `c-raised c-field c-deep c-media`,
    `c-chip c-choice c-tick c-input c-link c-seg`, `c-enter c-pop c-press c-zoom c-float`.
- Existing pieces to reuse, not rebuild:
  - `src/components/sb/Kit.tsx`: ClaimList, SampleBadge, Disclaimer, ProductMini, Sheet, Empty,
    ShareRow, Verdict.
  - `src/components/ui`: AddToCart, BuyNow, Icon, VegMark, PackSizePicker.
  - `src/lib/store.ts`: `useStore().addToCart(slug, { qty, option, subscribe, open })`.
  - `src/lib/pricing.ts`: MONTHLY_OFF, packRate, COD_FEE, DELIVERY_FEE, quote, perDayLabel.
- New copy goes in `src/data/copy/<surface>.ts` (plain objects or functions returning strings). Every
  string there is linted by `src/engines/v9.test.ts`. Keep product claims out of copy files; read
  `p.claims` instead.

## Photographs (`public/media/v10/`, each also as `-720.webp`)

PDP "in your day" (4:5), one per live SKU, at `pdp/<slug>.webp`:

| Slug | Scene |
| --- | --- |
| hair-root | woman with chai at the kitchen counter |
| massbuild | man packing a gym bag |
| stresscalm-nutrition | woman at a desk under an evening lamp |
| indian-vegetarian-complete | mother packing tiffins |
| super-men-cleartone | man at an office desk |
| women-monthly-nutrition | woman on a sofa with a planner |

Tool heroes (4:5), at `tools/<name>.webp`:

| Name | Scene |
| --- | --- |
| get-me-sorted | two bottles, phone and notepad on a dining table |
| food-check | overhead home thali |
| super-play | friends playing a food memory-card game |
| build-it-with-us | hands with sticky notes and sketches |
| my-space | bedside table with a bottle, calendar and glass |
| rights | woman receiving a parcel at the door |

Alt text describes the scene plainly. Never imply a health outcome. QC photos (`v7/quality`) never appear.

## Compliance (FSSAI / ASCI): the linter in `src/lib/compliance.ts` is the source of truth

- Static copy may only restate `p.claims` word for word. Write no new health or benefit claims.
- Banned words and phrases:
  - Cure, treat, prevent, heal, any disease name.
  - Weight-loss, guaranteed, instant, fast or visible results, "clinically proven", fix, "no more".
  - GLP, skin-tone words, hangover, ORS.
  - Release or timing words ("slow release", "through the night", "overnight", "late-night") while
    `RELEASE_CLAIMS_VALIDATED=false`.
- Never surface MassBuild's `difference` sentence about working through the night, or the bead names
  "Overnight-recovery" or "Late-night".
- On the PDP, the safety list, the veg mark, allergens and `DISCLAIMER` stay visible without opening
  anything.
- Never show coating chemistry or excipients from the CM documents. Never show blocked SKUs or GLP
  naming.
- No invented proof: no reviews, ratings, "N people bought", counters, press or doctor endorsements.

## Fair-selling rules (CCPA dark patterns)

- No urgency, countdowns, "only N left" or false scarcity.
- Monthly delivery is never pre-selected. Buy once is the default. Where monthly is offered, say plainly:
  15% off, skip, pause or cancel any time with one WhatsApp reply, and the next date.
- Nothing is added to the bag without a tap that says so. Chips fill a field; they never submit.
- No confirm-shaming ("No thanks, I don't care about my health"). Decline options are neutral.
- Show the total with delivery (free from FREE_SHIPPING_AT, otherwise DELIVERY_FEE) and the COD fee
  before the bag.
- Super Play stays badges only: no prizes, no chance, no streak-loss warnings.

## Experience modes: keep these hooks

- `data-optional` on long story blocks (Express hides them).
- `data-decor` on decoration (Minimal hides it).
- `data-perday` on per-day figures.
- `data-parallax` only on pictures.
- `.sample-badge` / `SampleBadge` on sample data.
- Motion uses the existing attributes from `Providers.tsx` (`data-split` on headings, `data-rise` /
  `data-stagger` on blocks, `data-reveal="clip"` on pictures, `data-count` on real numbers) or
  `c-enter` / `c-pop` for things that appear after an action. Still modes (express, calm, accessible,
  minimal) already switch these off. Use transform and opacity only.

## Shared data between tools (device-local, additive)

- Food check writes its last result to localStorage key `sb-food-last`:
  `{ protein: number, proteinTarget: number, fibre: number, fibreTarget: number, at: string /* ISO */ }`.
  Write it only when the shopper's own day (not the example day) has at least one food. My space reads
  it.
- Super Play badges stay in `sb-play-badges` (array of badge ids) and the 7-day ticks in `sb-play-week`.
  An optional `sb-play-week-start` (ISO date) may be added; old data without it must still work.
- Read localStorage only after mount (`useSyncExternalStore` or an effect), never during server render.

## Accessibility

- One `h1` per page.
- Every control works by keyboard and has a name.
- Focus is visible.
- Results that appear after an action move focus to their heading (`tabIndex={-1}`) and announce
  themselves with `aria-live="polite"`.
- Touch targets are at least 44px.
- Contrast is AA in all three themes.

## Engineering

- Next.js 16 (cacheComponents): read `node_modules/next/dist/docs/` before touching Next APIs. Read
  `params` / `searchParams` inside a Suspense boundary.
- Tests: `node --import tsx --test src/**/*.test.ts` (vitest is blocked on this machine). Typecheck:
  `npm run typecheck`. Lint: `npm run lint`.
- A dev server is already running on http://localhost:3000. Do not start or stop servers.
- Do not commit or push. Do not delete components. Fold content in; don't remove it.
