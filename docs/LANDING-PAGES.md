# Landing pages for paid traffic

One landing page per ad angle, at `/lp/<slug>`. The ad and the page must match on three things: **persona** (who the ad speaks to), **offer** (what the ad promises: the product alone or its routine) and **angle** (the problem the ad opens with). When they match, the visitor feels they clicked into the same conversation. When they don't, they bounce.

Pages are `noindex, follow`: they exist for paid clicks, not search.

## How a page is put together

Every page follows advertorial order, rendered by `src/features/landing/LandingView.tsx` from one entry in `src/data/landing.ts`:

1. **Hook**: the H1, in the ad's exact words, with the bottle, price, price per day and the buy button.
2. **Problem**: two or three short paragraphs about the person's day (`problem`).
3. **Mechanism**: how the formula is built (`mechanism`) and the capsule cutaway, drawn from `src/data/capsules.ts`.
4. **Objections**: the questions people ask before buying (`objections`), plus the label warnings.
5. **Proof matched to the claim**: the label doses that back the hook (`keyActives`), the branded ingredients, and checkable facts (`proofPoints`).
6. **Risk reversal**: the real returns and delivery policy (read from `src/features/contact/faq.ts` and `src/lib/pricing.ts`), and WhatsApp for questions.
7. **Offer**: the routine (both products, 10% off) or the product alone (`cta`), plus the monthly option.

Desktop keeps a sticky buy rail on the right. Phones get a buy bar once the hook's buttons scroll away.

## Add an angle

1. Copy an entry in `src/data/landing.ts` and give it a new `slug`.
2. Write the `hook` in the **ad's exact words**. If the ad says "More hair on your comb than last month?", that is the H1, word for word.
3. Keep persona, offer and angle consistent with the ad:
   - `persona` and `angle` are notes for the team (not shown). Write who the ad targets and what it opens with.
   - `cta: "routine"` only if the ad sells the pair; `cta: "product"` if it sells one bottle.
4. Write `problem` about the person's day in plain, specific Indian context (the commute, the tiffin, the chai), benefit first and feature second. Ask "so what?" of every sentence.
5. Benefits may only restate the product's own `claims` or `tagline`. Take facts for `mechanism`, `objections` and `proofPoints` from `src/data/capsules.ts`. Never invent results, stats, testimonials, ratings, timelines or scarcity.
6. `keyActives` are exact label line names from the product's `formula`; the test fails if one doesn't match.
7. Run `npm test`. `src/data/landing.test.ts` lints every string with `lint()` from `src/lib/compliance.ts` and rejects em dashes, ClearTone tone words and results or timing language.
8. Link the ad to the page with UTM tags, for example:

   ```
   https://<domain>/lp/hair-shedding?utm_source=meta&utm_medium=paid&utm_campaign=hair-shedding-v1&utm_content=comb-hook
   ```

   Use `utm_campaign` for the angle and variant and `utm_content` for the creative, so Admin can split revenue by both.

### Compliance, in short (FSSAI / ASCI)

- No disease words: cure, treat, prevent, heal, insomnia, anxiety, depression, anaemia, diabetes, PCOS, IBS.
- No weight-loss, "clinically proven", "fix", "visible / instant / fast results", "guaranteed", "testosterone booster".
- ClearTone: never tone, fair, lighten, brighten or skin tone.
- No release-timing claims ("multi-release", "timed release", "releases over N hours", any "N-hour"). Describe beads as design: "protected bead", "steady-release bead".

## Test landers like ads

Treat each landing page like a creative: test it, judge it by money, kill the losers.

1. **Build three variants per angle.** Copy the entry to `<slug>-b` and `<slug>-c` and change the hook, the problem framing or the offer (`routine` vs `product`). Point one ad set at each, with the same creative and budget.
2. **Judge by revenue per visitor**, not by conversion rate or add-to-cart. A page that sells fewer, bigger orders (the routine) can win. In Admin, compare revenue ÷ sessions for each `/lp/` path over **7 days**. The `lp_cta` event records which button was tapped (`hook`, `rail`, `sticky`, `offer`) and which offer (`routine` or `product`).
3. **Kill the losers** after 7 days: pause their ad sets and delete their entries.
4. **Iterate on the winner.** Make it the new control and build two new challengers from it.
5. **When traffic is small, change one thing at a time** (only the hook, or only the offer), so you know what moved the number. With a few hundred visitors a week, three big rewrites at once tell you nothing.
