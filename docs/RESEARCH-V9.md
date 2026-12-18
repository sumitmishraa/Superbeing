# v9 research: rules, money, nutrition and demand

Research behind the v9 "two-speed" build and the report for the head. Researched December 2026.

Every finding has a source and a confidence label:

- **High**: primary source (the regulator, a gazette, ICMR-NIN), or several independent secondary sources that agree.
- **Medium**: one reputable secondary source (a law firm note, trade press).
- **Low**: a vendor page, a single survey, or a figure I could not trace to its method.

Nothing here is legal advice. The items marked **Ask legal** need a lawyer's view before launch.

---

## 1. Rules that change what we build

### 1.1 E-commerce rules: dark patterns become binding on 1 January 2027 (High)

The Consumer Protection (E-Commerce) (Amendment) Rules, 2026 (G.S.R. 789(E)) were notified on 9 September 2026 and apply from 1 January 2027. They make the CCPA's 2023 dark-pattern guidelines a binding duty and add:

- A grievance officer, named on the site, who acknowledges a complaint within 48 hours and resolves it within one month.
- A "prior price" rule: a discount must be shown against the lowest price of the last 30 days.
- A yearly self-audit for dark patterns, with a self-declaration.

Sources: [SCC Online explainer](https://www.scconline.com/blog/post/2026/09/14/consumer-protection-e-commerce-amendment-rules-2026-explained/), [Argus Partners overview](https://www.argus-p.com/updates/updates/overview-of-the-consumer-protection-e-commerce-amendment-rules-2026/), [IAPP commentary](https://iapp.org/news/a/india-s-ccpa-guidelines-on-dark-patterns-welcome-signal-but-law-is-still-soft), [Mondaq on the self-audit](https://www.mondaq.com/india/dodd-frank-consumer-protection-act/1635896/ccpas-crackdown-on-dark-patterns-mandates-self-audit-to-eliminate-dark-patterns-in-3-months), [AZB Partners](https://www.azbpartners.com/bank/regulatory-crackdown-on-dark-patterns-ccpas-enforcement-actions-and-emerging-compliance-landscape-in-indian-e-commerce/).

**What v9 did:**

- Added `/consumer-rights`, which explains returns, refunds and how to complain.
- Added a `GRIEVANCE` block in `src/lib/site.ts` that reads the officer's details from environment variables. It is empty until the company supplies them (see section 6).
- Wrote `docs/DARK-PATTERN-AUDIT.md`, a first self-audit against the 13 patterns.

The store already avoided countdowns, fake stock warnings and pre-ticked boxes.

### 1.2 FSSAI is enforcing supplement claims in 2026 (High)

| Case | What happened | Source |
|---|---|---|
| Decode Age NMN | NMN named an unapproved ingredient; platforms told to de-list it | [NutraIngredients, Aug 2026](https://www.nutraingredients.com/Article/2026/08/03/nmn-an-unapproved-ingredient-for-supplement-use-in-india-says-the-fssai/) |
| Bournvita | Health and nutrient claims flagged; Mondelez removed them from e-commerce listings | [Organiser, Aug 2026](https://organiser.org/2026/08/26/377051/bharat/fssai-flags-bournvita-claims-mondelez-removes-health-nutrient-claims-from-e-commerce-platforms/) |
| Folineuro and others | Sale stopped over misleading claims | [Telangana Today](https://telanganatoday.com/fssai-bans-sale-of-folineuro-syrup-neuherbs-true-vitamin-over-misleading-claims) |
| Labelling lapses | Supplement makers warned over mandatory warning statements | [Outlook India](https://www.outlookindia.com/national/fssai-warns-nutraceutical-and-health-supplement-makers-over-labelling-lapses) |
| Ashwagandha | Only root or root extract allowed; leaves not permitted in food products | [FSSAI advisory, Apr 2026](https://fssai.gov.in/upload/advisories/2026/04/69e0d84fcac2fAdvisory%20on%20non%20use%20of%20ashwagandha%20leaves%20in%20crude%20or%20extract%20or%20any%20other%20form%20in%20food%20products-%20reg.pdf), [SCC Online](https://www.scconline.com/blog/post/2026/05/07/fssai-advisory-ashwagandha-root-use-only-in-ayush-products/) |
| Order of 6 May 2026 | FSSAI order on supplements | [FSSAI PDF](https://www.fssai.gov.in/upload/advisories/2026/05/69fb29a607ad7Order%20dt%2006.05.2026.pdf) |

Background rules: [FSSAI advertising and claims compendium](https://fssai.gov.in/upload/uploadfiles/files/Compendium_Advertising_Claims_Regulations_16_11_2021.pdf) and [Nutraceutical Regulations FAQ](https://fssai.gov.in/upload/uploadfiles/files/FAQs_Nutraceutical_Regulations_06_10_2020.pdf).

**What this means for us:**

- Truth World (Scan my stack, the pack passport, "What changed?") fits the moment, because regulators are checking exactly these claims.
- Our copy linter (`lint()` in `src/lib/compliance.ts`) already bans cure, treat, prevent and the related disease words. In v9 every new screen's copy, including the games, is run through it in `src/engines/v9.test.ts`.
- **Check with the supplier:** StressCalm and MassBuild both use KSM-66® ashwagandha, which its maker sells as a root-only extract. That fits the April 2026 advisory, but keep the supplier's certificate of analysis on file to prove it. Both product pages already carry the ashwagandha caution.

### 1.3 "Preventive" wording is a claim risk (High, from our own rules)

The spec names Parts 10–20 "Preventive". Words built on "prevent" fail our own linter, because they suggest a disease claim. On screen, v9 calls this area **"Everyday foundations"**. The spec's numbering stays the same in the coverage file so each item can still be traced.

### 1.4 Chance games are held (Medium; Ask legal)

The Promotion and Regulation of Online Gaming Act, 2025 bans online money games. Its Rules came into force on 1 May 2026. Searches did not find a clear ruling on brand loyalty mechanics such as spin wheels, scratch cards or mystery boxes, especially where a prize has money value.

Sources: [PRS bill summary](https://prsindia.org/billtrack/the-promotion-and-regulation-of-online-gaming-bill-2025), [PIB release on the Rules](https://pib.gov.in/PressReleasePage.aspx?PRID=2254606), [Mondaq on the Rules](https://www.mondaq.com/india/gaming/1790256/promotion-and-regulation-of-online-gaming-rules-2026), [Khaitan & Co note](https://www.khaitanco.com/sites/default/files/2026-04/29%20April%202026_ERGO_Online%20Gaming%20Rules_2026.pdf), [Business Today](https://www.businesstoday.in/amp/technology/story/what-are-the-new-online-gaming-rules-and-why-do-they-matter-527105-2026-04-23).

**What v9 did:** Super Play has only skill and learning games: a quiz, ingredient matching, a memory game and a 7-day food challenge. Nothing is left to chance, nothing has to be bought, and the only reward is a badge. Spin, Scratch and Mystery Box are listed under "blocked" in the coverage file until the company has a legal view.

### 1.5 Children's data (High)

The DPDP Rules 2025 need verifiable parental consent before processing a child's data, and they bar tracking, behavioural monitoring and targeted ads aimed at children. Most duties start about 18 months after notification, around May 2027.

Sources: [Bar & Bench](https://www.barandbench.com/view-point/meity-notifies-final-digital-personal-data-protection-rules-2025), [Legal500, the 18-month countdown](https://www.legal500.com/firms/237811-saga-legal/c-india/news-and-developments/the-privacy-timer-starts-now-analysing-the-dpdp-rules-and-its-18-month-countdown), [ORF on child data](https://www.orfonline.org/expert-speak/dpdp-rules-and-the-future-of-child-data-safety).

**What v9 did:** no child profiles and no supplements for children. Family features stay on the roadmap as food content led by parents.

---

## 2. The head's profit model, checked

The head's inputs reproduce the spec's figures exactly. This is checked in code: `HEAD_TARGET` and `targetModel()` in `src/engines/economics.ts`, with a unit test.

| Input | Value |
|---|---|
| Order value | ₹1,100 |
| Direct cost | ₹715 |
| CAC (cost to win one customer) | ₹250 |
| Repeat rate | 50% |
| Revenue target | ₹100 crore a year |

| Output | Value |
|---|---|
| Contribution per order | ₹385 |
| First order after CAC | **₹135** |
| One customer including expected repeat | **₹307.5** |
| Orders a day for ₹100 crore | **2,491** |
| Highest CAC that still breaks even with the repeat | ₹557.5 |

**Where the market differs:**

| Input | Head's value | What the market reports | Confidence | Effect |
|---|---|---|---|---|
| CAC | ₹250 | ₹800–1,200 for Indian D2C | Medium | First order loses ₹415–815. Above ₹557.5 even the repeat order doesn't recover it. |
| Repeat | 50% (target 70–80%) | Most brands 10–30%; Wellbeing Nutrition says about 50% return within 12 months | Medium | The repeat plan needs subscriptions and reminders that work |
| COD returns | — | About 37.5% of COD orders come back undelivered (RTO) | Low–Medium | Our cost model assumes 17%. The real figure needs our own data. |
| Order value | ₹1,100 | Our packs sell at ₹1,799–2,199 | High (our prices) | A higher order value helps the margin. The model should be re-run on real orders. |

Sources: [Clickpost, COD statistics](https://www.clickpost.ai/blog/cash-on-delivery-statistics-india), [Clickpost, RTO statistics](https://www.clickpost.ai/blog/ecommerce-rto-statistics-india), [Base, COD return rates by category 2026](https://base.com/en-IN/blog/cod-return-rates-by-product-category-in-india-2026-report/), [Base, D2C statistics 2026](https://base.com/en-IN/blog/d2c-ecommerce-india-statistics-in-2026/), [Unicommerce D2C report 2026](https://unicommerce.com/india-d2c-report-2026-april/), [Inc42 on quick commerce in 2026](https://inc42.com/features/quick-commerce-in-2026-a-tale-of-two-balance-sheets/), [Entrackr, Wellbeing Nutrition FY25](https://entrackr.com/fintrackr/wellbeing-nutrition-claims-rs-170-cr-revenue-in-fy25-retail-share-at-25-9765078).

The admin "Target" panel shows the head's model next to real orders once orders exist. The report page lets you move CAC and repeat rate to see the effect.

---

## 3. Nutrition safety: daily amounts against Indian RDAs

Values come from our formulas in the code, compared with ICMR-NIN 2020 values ([brief note](https://www.nin.res.in/rdabook/brief_note.pdf)).

| Formula | Nutrient | Per day | Reference | Multiple |
|---|---|---|---|---|
| Indian Vegetarian Complete | Vitamin B12 | 250 mcg | RDA 2.2 mcg | about 114× |
| Indian Vegetarian Complete | Iron | 18 mg | RDA 19 mg (men) / 29 mg (women) | under 1× |
| Indian Vegetarian Complete | Zinc | 10 mg | RDA 17 mg (men) / 13.2 mg (women) | under 1× |
| Hair Root | Biotin | 5,000 mcg | AI 40 mcg | about 125× |
| Hair Root | Iron | 18 mg | as above | under 1× |
| Hair Root | Zinc | 15 mg | as above | about 0.9× (men) / 1.1× (women) |
| Women Monthly Nutrition | Iron | 30 mg | RDA 29 mg (women) | about 1× |
| Women Monthly Nutrition | Vitamin B6 | 50 mg | RDA 1.9 mg | about 26× |
| Women Monthly Nutrition | Folate | 400 mcg | RDA 220 mcg (women) | about 1.8× |

**What we found while testing:** "Get me sorted" (the cart helper) was putting Hair Root and Indian Vegetarian Complete in the same cart. Together that is about 36 mg of iron and 25 mg of zinc a day. Our own overlap engine flags that combination for professional review.

**The fix:** every cart the helper prepares now goes through the same overlap check as Scan my stack. If a product would clash with one already in the cart, it is left out, and the shopper is told why and who to ask. Tests in `src/engines/v9.test.ts` stop this combination from coming back.

**Ask the regulatory lead:** FSSAI's nutraceutical rules cap some vitamins and minerals at one RDA per day. B12, biotin and B6 sit far above one RDA here. That may be allowed under the category the products are licensed in, but it needs confirming before launch. This is a question, not a finding of breach. Background: [NutraIngredients on India's RDA rules](https://www.nutraingredients.com/Article/2021/07/26/India-s-new-RDA-rules-see-increase-in-vitamin-A-C-zinc-levels-while-biotin-remains-unchanged), [FSSAI news on RDA enforcement](https://mail.fssai.gov.in/upload/media/FSSAI_News_RDA_FNB_28_01_2020.pdf).

Consumer context: a LocalCircles survey reported that about 1 in 4 supplement users had side effects ([YourStory, Dec 2026](https://yourstory.com/2026/12/localcircles-survey-1-in-4-users-side-effects-supplements)). Confidence: Low–Medium, since it is a self-reported survey.

---

## 4. Food values behind Protein Check and Fibre Check

- Food values come from the Indian Food Composition Tables 2017 ([IFCT 2017, NIN](https://www.nin.res.in/ebooks/IFCT2017.pdf); [machine-readable copy](https://github.com/nodef/ifct2017)).
- Portion guidance comes from [NIN Dietary Guidelines 2024](https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI24thJune2024fin.pdf).
- Fibre context comes from [CEEW](https://www.ceew.in/node/4796).

Confidence: High for the table values. Portions are typical home servings, rounded, and the tool says so on screen.

---

## 5. Demand: 24 white-space ideas, now measured

The spec lists many new product and service ideas. Public sources can't tell us which ones Superbeing's shoppers want, so v9 measures it.

- **Build it with us** (`/build-it-with-us`) lets each person vote once per idea. They can take a vote back.
- The admin "Demand" panel ranks ideas by votes.
- Votes are stored without identities. The API was probed for duplicate votes, forged cookies, oversized bodies and rate limits (60 per hour per IP).

Votes are the first demand signal we measure ourselves. Until there are real votes, the report shows no ranking and makes up no counts.

**Competitors:** the existing teardown covers SuperYou, Decode Age, OZiva and Yoga Bar (`docs/COMPETITOR-TEARDOWN.md`). Extending it to AG1, Ritual, Thorne, ZOE, HealthKart, Wellbeing Nutrition and HealthifyMe was planned, but I did not finish a verified feature-by-feature check this round, so no comparison is claimed. The spec's list of 250 competitors also remains unaudited, as the spec itself says.

---

## 6. Facts only the company can supply

Until real values are set, the site leaves these out or marks them as pending (the grievance officer shows as "Being appointed"). It never shows a placeholder that looks real.

| Fact | Where it goes | Why |
|---|---|---|
| Grievance officer: name, email, phone | `NEXT_PUBLIC_GRIEVANCE_*` environment variables | E-commerce Rules from 1 Jan 2027 |
| FSSAI licence number(s) | Footer, pack passport | FSSAI labelling and display rules |
| Country of origin and manufacturer or marketer address | Product pages | Legal Metrology and e-commerce rules |
| Customer-care phone and hours | Contact, footer | E-commerce Rules |
| Real batch records and lab reports | Pack passport (shows "Example record" until then) | Truth World only works with real data |
| Supplier certificate that the KSM-66® in StressCalm and MassBuild is root-only | Internal file | FSSAI advisory, April 2026 |
| Legal view on prize mechanics | Super Play roadmap | Online Gaming Act and Rules |
| Confirmation of the daily amounts above RDA | Formulas and labels | FSSAI nutraceutical rules |
| Real CAC, repeat rate and COD return rate | Admin target panel | Replaces market estimates |

---

## 7. What I did not check

- The spec text stops in Part 21 (marketplace categories 1 and 19 of 35). Anything after that is not covered.
- No Higgsfield images were made: the account is on the free plan with 0 credits (see `docs/HIGGSFIELD-LOG.md`).
- The HawkScan security scan did not run, because no `HAWK_API_KEY` is set. I checked the new votes API by hand instead (section 5).
- Ingredient evidence for the six capsules is not published. The evidence library stays behind the `evidenceLibrary` flag (off) until the science team approves it.
