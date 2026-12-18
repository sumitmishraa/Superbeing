# Dark-pattern self-audit, December 2026

The first yearly self-audit required by the Consumer Protection (E-Commerce) (Amendment) Rules, 2026, which apply from 1 January 2027. It checks the store against the 13 patterns in the CCPA Guidelines for Prevention and Regulation of Dark Patterns, 2023.

- **Who did it:** the build team. This is an internal review against the code, not an independent audit.
- **Scope:** the code on branch `v6-capsule-range` with the uncommitted v9 changes.
- **What the shopper sees:** the plain-language version of each answer is on `/consumer-rights`, in `DARK_PATTERNS` in `src/features/truth/TruthPages.tsx`. If the code changes, update both.

**Result:** 11 patterns pass. 2 need work before 1 January 2027.

| # | Pattern | Result | Evidence in the code |
|---|---|---|---|
| 1 | False urgency | Pass | No countdowns, stock warnings or "ends in" text anywhere in `src` (searched). No timed offers. |
| 2 | Basket sneaking | Pass | Nothing is added to the bag automatically. Get me sorted and the SuperGuide `prepare_cart` card only prepare a list; the shopper adds it with a button ("Add these N to my bag"). |
| 3 | Confirm shaming | Pass | Pop-ups close with a plain × button (labelled "Close") or a tap outside. No "no, I don't want to save" style wording anywhere (searched). |
| 4 | Forced action | Pass | Checkout works without an account. Free tools need no sign-up. |
| 5 | Subscription trap | **Watch** | Skip, pause and cancel are one tap in My pantry (`src/features/pantry/`, `src/app/api/subscriptions/route.ts`), and `/consumer-rights` says only that. The older subscribe page (`SubscribeView.tsx`) also promises "reply STOP/SKIP/PAUSE on WhatsApp", which works only once WhatsApp is live. Make WhatsApp live first, or change that copy before launch. |
| 6 | Interface interference | Pass | One-time purchase is the default in `BuyBox.tsx`. Monthly delivery is offered next to it, not in its place. |
| 7 | Bait and switch | Pass | The price in the bag comes from the same `pricing.ts` functions as the product page. |
| 8 | Drip pricing | Pass | Delivery is shown in the bag. The ₹49 cash-on-delivery fee is shown next to the COD option, in the bill and in the footer, before payment. |
| 9 | Disguised advertisement | Pass | No sponsored or affiliate content. No seeded reviews. |
| 10 | Nagging | Pass | The newsletter pop-up opens at most once per visitor, and never on cart, checkout or landing pages (`NewsletterPopup.tsx`). No push-notification prompts. |
| 11 | Trick question | Pass | No pre-ticked consent boxes found in cart, checkout or subscribe (searched for `defaultChecked`). |
| 12 | SaaS billing | Pass | No free trials that turn into paid plans. The trial pack is a one-off purchase. |
| 13 | Rogue malware | Pass | Nothing to download or install. |

## Other duties under the 2026 amendment

| Duty | Status | What's needed |
|---|---|---|
| Grievance officer named on the site; acknowledge within 48 hours, resolve within 1 month | **Missing data** | The company supplies the name, email and phone. They go in the `NEXT_PUBLIC_GRIEVANCE_*` variables (`src/lib/site.ts`). `/consumer-rights` shows the officer only once those are set. |
| Prior price: show a discount against the lowest price of the last 30 days | **Needs work** | Price changes are logged by hand in `src/data/changes.ts` (shown on `/what-changed`), and `/what-changed` promises to follow the 30-day rule. Nothing in the code enforces it, so an unlogged price change would break the promise. Before running any sale, add a check that compares the shown "before" price with the log. |
| Yearly self-audit | Done for 2026 | This document. Repeat it by December 2027, or sooner after a major checkout change. |

## Sources

- [SCC Online, the 2026 amendment explained](https://www.scconline.com/blog/post/2026/09/14/consumer-protection-e-commerce-amendment-rules-2026-explained/)
- [Argus Partners overview](https://www.argus-p.com/updates/updates/overview-of-the-consumer-protection-e-commerce-amendment-rules-2026/)
- [Mondaq, CCPA self-audit](https://www.mondaq.com/india/dodd-frank-consumer-protection-act/1635896/ccpas-crackdown-on-dark-patterns-mandates-self-audit-to-eliminate-dark-patterns-in-3-months)
- [Bar & Bench, dark patterns in India](https://www.barandbench.com/law-firms/view-point/dark-patterns-in-india-from-hidden-practices-to-regulatory-spotlight)
