# CRO playbook

## The one number: revenue per visitor (RPV)
`RPV = revenue ÷ unique visitors`. Judge every change by it.

Conversion rate and AOV can each go up while the business earns less. Conversion rate also falls naturally as you buy more cold traffic.

The figures are in **Admin → Revenue per visitor**:
- **RPV:** daily, plus the last 7 days against the 7 before.
- **Funnel by visitor:** visit → product → cart → checkout → buy. The step with the lowest share is the biggest leak.
- **RPV per landing page and per `utm_campaign`.**
- **Change log:** every change you ship gets a date, and it shows as a dashed line on the RPV chart.

### How to test at our size
Until the store does roughly ₹2.5 crore a month, there is not enough traffic for statistically valid A/B tests on a single page. Use this routine instead:
1. Pick one change from the backlog below (highest score first).
2. Ship it, and log it in Admin with the date.
3. Wait 7 days with no other changes on the same page.
4. Compare RPV for the week before and the week after. Keep the change, revert it, or iterate.

### Landing pages
Test landing pages the way you test ads. See `LANDING-PAGES.md`.

## What is already in place (v6.1)
**Offer**
- Routines: two-product pairs at 10% off, applied automatically when both are in the cart.
- Free delivery from ₹2,999, so a second bottle ships free.
- A one-tap "upgrade to the routine" card in the cart.
- A one-tap add-on after purchase while the order is being packed.
- Subscribe and save 15%, with one-time as the default (no pre-ticked boxes).

**Product page above the fold (mobile)**
- What it is: name and outcome line.
- Price and price per day.
- Purchase options, then Add to cart in the first screen.
- Delivery date and payment options.
- Trust chips. The FSSAI licence number appears once `NEXT_PUBLIC_FSSAI_LICENCE` is set.
- A sticky buy bar whenever the main button is off screen.

**Message match**
- Six advertorial landing pages at `/lp/*`, one per product angle, each set to `noindex`.

**Friction**
- Add to cart:
  - answers at once
  - ignores double taps
  - opens the cart
- The checkout form asks only first name, mobile and address; last name and email are optional.
- The total including all fees shows at the top of checkout.
- No floating widgets on cart or checkout.

**Measurement**
- A first-party anonymous visitor id.
- `page_view`, `pdp_view`, `add_to_cart`, `checkout_start`, `purchase`, `bundle_upgrade`, `upsell_accept` and `lp_cta` events.
- Microsoft Clarity heatmaps once `NEXT_PUBLIC_CLARITY_ID` is set and the visitor accepts.

## Backlog (ICE: impact × confidence × ease, each out of 10)
| # | Change | I | C | E | Score |
|---|---|---|---|---|---|
| 1 | FSSAI licence number and batch lab report (COA) linked from the trust chips | 7 | 8 | 8 | 448 |
| 2 | Real reviews with photos on product pages, once there are 20+ verified buyers (sorted photos first, matched to each product's claim) | 9 | 8 | 6 | 432 |
| 3 | A second landing-page variant for the best-selling angle (new hook, same offer) | 8 | 6 | 8 | 384 |
| 4 | UPI intent buttons (GPay / PhonePe / Paytm) once the gateway is live | 8 | 7 | 6 | 336 |
| 5 | Free gift on routines once a low-cost item is in stock (the `GIFT` slot in `pricing.ts`) | 7 | 6 | 7 | 294 |
| 6 | Quiz (`/find`) result page offers the matching routine first | 6 | 6 | 8 | 288 |
| 7 | WhatsApp abandoned-cart message 1 hour after checkout start (opted-in only) | 8 | 7 | 5 | 280 |
| 8 | Price anchoring on routines: show the saving in ₹ and as % side by side | 5 | 6 | 9 | 270 |

Re-score as you learn. Customer research beats guessing: ask recent buyers what nearly stopped them from buying, and turn the answers into product-page FAQs.
