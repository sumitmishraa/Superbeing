import Image from "next/image";
import Link from "next/link";
import { FREE_SHIPPING_AT, NEED_BY_ID, PRODUCTS, PRODUCT_BY_SLUG, formatINR, type NeedId } from "@/data/products";
import { NEED_TILE, packAlt, packSrc } from "@/lib/media";
import { COD_FEE, DELIVERY_FEE } from "@/lib/pricing";
import { DISCLAIMER } from "@/lib/compliance";
import { JsonLd } from "@/lib/jsonld";
import { Icon } from "@/components/ui";

/* ───────── Shop by need: real-life photo tiles on the navy band ───────── */

const NEED_TILES: { need: NeedId; lead: string; img: string; alt: string }[] = (
  [
    ["hair", "hair-root"],
    ["muscle", "massbuild"],
    ["stress", "stresscalm-nutrition"],
    ["foundational", "indian-vegetarian-complete"],
    ["skin", "super-men-cleartone"],
    ["womens", "women-monthly-nutrition"],
  ] as const
).flatMap(([need, lead]) => {
  const t = NEED_TILE[need];
  return t ? [{ need, lead, img: t.src, alt: t.alt }] : [];
});

export function ShopByNeed() {
  return (
    <section aria-labelledby="needs-title" className="bleed section overflow-hidden bg-night text-white" data-sweep>
      <div className="wrap flex flex-wrap items-end justify-between gap-6">
        <h2 id="needs-title" className="h2 max-w-[14ch] !text-white" data-split>
          Start with what you need.
        </h2>
        <Link href="/find" className="btn btn-light" data-rise data-magnetic>
          Not sure? Three questions
          <Icon.ChevronRight className="size-4" />
        </Link>
      </div>

      <ul className="no-scrollbar mt-10 flex snap-x snap-mandatory scroll-px-[var(--gutter)] gap-3 overflow-x-auto px-[var(--gutter)] pb-3 md:mt-14 wide:grid wide:grid-cols-6 wide:overflow-visible" data-batch>
        {NEED_TILES.map((t, i) => {
          const need = NEED_BY_ID[t.need];
          const lead = PRODUCT_BY_SLUG[t.lead];
          const count = PRODUCTS.filter((p) => p.need === t.need && p.status === "live").length;
          return (
            <li key={t.need} className="w-[76vw] shrink-0 snap-start sm:w-[42vw] lg:w-[19rem] wide:w-auto">
              <Link href={`/shop?need=${t.need}`} className="group flex h-full flex-col overflow-hidden rounded-[1.25rem] bg-night-2 ring-1 ring-white/10 transition-[box-shadow] hover:ring-sky-2/60">
                <span className="relative block aspect-[4/5] overflow-hidden">
                  <Image src={t.img} alt={t.alt} fill sizes="(min-width: 1440px) 16vw, (min-width: 1024px) 19rem, 78vw" className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-out)] group-hover:scale-[1.05]" />
                  <span className="tnum absolute top-0 left-0 bg-sky-2 px-3 py-1.5 font-display text-[0.8125rem] font-bold text-night">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </span>
                <span className="flex flex-1 flex-col p-5">
                  <span className="block font-display text-[1.5rem] leading-tight font-bold text-white">{need.name}</span>
                  <span className="mt-1 block text-[0.9375rem] leading-snug text-white/70">{need.question}</span>
                  {lead && (
                    <span className="mt-auto flex items-center gap-3 border-t border-white/12 pt-4">
                      <Image src={packSrc(lead)} alt={packAlt(lead)} width={40} height={40} className="size-10 shrink-0 rounded-full bg-white object-contain p-1" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[0.875rem] font-medium text-white">{lead.name}</span>
                        <span className="block text-[0.75rem] text-white/55">
                          {count} {count === 1 ? "formula" : "formulas"}
                        </span>
                      </span>
                      <Icon.ChevronRight className="size-4 shrink-0 text-sky-2 transition-transform group-hover:translate-x-1" />
                    </span>
                  )}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ───────── How it works: the routine photo bleeds off the left edge; three ruled steps ───────── */

const STEPS = [
  { n: "01", title: "Pick one need", body: "Start from the problem, not a catalogue: hair, stress, strength, skin, vegetarian gaps or your monthly cycle. Or answer three questions and we'll suggest where to start." },
  { n: "02", title: "Two capsules a day", body: "With breakfast and dinner, or both before bed for MassBuild, as the label says. Each capsule holds a powder and coated bead groups, so there is nothing to mix." },
  { n: "03", title: "Give it eight weeks", body: "Nutrition works slowly and quietly. Take it daily alongside good food, then check in with how your days feel. Subscribe to save 15% and never run out." },
];

export function HowItWorks() {
  return (
    <section aria-labelledby="how-title" className="section">
      <div className="grid items-stretch gap-10 lg:grid-cols-2 lg:gap-0">
        <div className="relative min-h-[22rem] overflow-hidden bg-off max-lg:mx-[var(--gutter)] max-lg:rounded-[1.5rem] lg:min-h-[40rem] lg:rounded-r-[2.5rem]" data-reveal="clip">
          <span className="absolute inset-x-0 -inset-y-[10%] block" data-parallax="0.15">
            <Image src="/media/v5/how-routine.webp" alt="Hands holding a plain sachet over a glass of water on a kitchen counter" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </span>
          <span className="absolute bottom-0 left-0 bg-snow px-5 py-3 font-display text-[0.9375rem] font-semibold text-charcoal lg:left-[var(--gutter)]">
            Two minutes, once a day
          </span>
        </div>
        <div className="flex flex-col justify-center px-[var(--gutter)] lg:pl-16 xl:pl-24">
          <h2 id="how-title" className="h2" data-split>
            Three steps. No guesswork.
          </h2>
          <ol className="mt-10 border-t border-line" data-stagger>
            {STEPS.map((s) => (
              <li key={s.n} className="grid grid-cols-[4.5rem_1fr] gap-4 border-b border-line py-7 sm:grid-cols-[6.5rem_1fr]">
                <span aria-hidden className="tnum font-display text-[3rem] leading-[0.8] font-extrabold tracking-[-0.05em] text-accent sm:text-[4.25rem]">
                  {s.n}
                </span>
                <div>
                  <h3 className="font-display text-[1.375rem] font-bold text-charcoal">{s.title}</h3>
                  <p className="mt-1.5 max-w-[38rem] text-[0.9375rem] text-body">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

/* ───────── FAQ: plain answers, with FAQPage structured data for search and AI answers ───────── */

const FAQS = [
  {
    q: "What is Superbeing?",
    a: "Superbeing Nutrition is an Indian food-supplement brand by Nuvexa Biotech. Each formula is built for one everyday need, such as hair, stress, strength, skin, vegetarian nutrition gaps or a woman's monthly needs, and every active ingredient and its dose is printed on the pack.",
  },
  {
    q: "How do I choose the right formula?",
    a: "Start from the one thing you most want support with. Tap a point on the person at the top of this page, browse by need, or answer three questions on Find my fit. If two needs matter, our stack check shows any overlap between products before you buy.",
  },
  {
    q: "How long before I notice anything?",
    a: "Nutrition is not instant. Take your formula daily as the label directs for four to eight weeks, alongside a balanced diet, before you judge how it fits your routine. A subscription saves 15% and you can skip or pause it any month.",
  },
  {
    q: "Can I take Superbeing with my medicines?",
    a: "If you take any prescription medicine, are pregnant or breastfeeding, or have a medical condition, please ask your doctor before starting any supplement, including ours. The full label is on every product page so you can show it to them.",
  },
  {
    q: "How do payment and delivery work?",
    a: `Pay by UPI, card, wallet or net banking. Cash on delivery is available with a ₹${COD_FEE} cash-handling fee, shown before you pay. Delivery is free on orders of ${formatINR(FREE_SHIPPING_AT)} or more (any two bottles, or a routine) and ${formatINR(DELIVERY_FEE)} below that; you can check your pincode on any product page.`,
  },
  {
    q: "Are the products vegetarian?",
    a: "Yes. All six are vegetarian: clear HPMC capsule shells, algal DHA and vegan vitamin D3, with the FSSAI green mark on every bottle.",
  },
  {
    q: "What is a hybrid-fill capsule?",
    a: "Each capsule holds a fast-dissolving powder plus two or three groups of tiny coated beads. Ingredients that work best apart, like iron and zinc, sit in different beads. The bead groups are colour-coded with natural colours, and each is made and tested on its own.",
  },
  {
    q: "How does the monthly subscription work?",
    a: "Choose monthly auto-delivery on any product, or build a mix on the Subscribe page. You save 15%, pay by UPI Autopay, and get a WhatsApp message three days before each dispatch so you can ship, skip or pause.",
  },
  {
    q: "Do you take bulk or business orders?",
    a: "Yes, for corporate wellness, gyms, clinics, stores and gifting, from 10 bottles per product with a GST invoice. Send an enquiry on the Bulk orders page and we reply with a quote.",
  },
];

export function HomeFAQ() {
  const ld = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <section aria-labelledby="faq-title" className="wrap section">
      <JsonLd data={ld} />
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)] lg:gap-20">
        <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:self-start">
          <p className="eyebrow" data-rise>
            Questions
          </p>
          <h2 id="faq-title" className="h2 mt-3" data-split>
            Before you buy.
          </h2>
          <p className="mt-4 max-w-[24rem] text-[0.9375rem] text-graphite" data-rise>
            Still unsure? Ask SuperGuide in the corner, or{" "}
            <Link href="/contact" className="link-u">
              write to our nutrition team
            </Link>
            .
          </p>
        </div>
        <div className="border-t border-line" data-stagger>
          {FAQS.map((f, i) => (
            <details key={f.q} className="group border-b border-line py-6" open={i === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 font-display text-[1.1875rem] font-semibold text-charcoal [&::-webkit-details-marker]:hidden">
                <span className="flex items-baseline gap-5">
                  <span aria-hidden className="tnum text-[0.8125rem] font-semibold text-accent">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {f.q}
                </span>
                <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full ring-1 ring-line text-charcoal transition-transform duration-300 group-open:rotate-45 group-open:bg-charcoal group-open:text-snow group-open:ring-charcoal">
                  <Icon.Plus className="size-4" />
                </span>
              </summary>
              <p className="mt-3 max-w-[68ch] pr-10 pl-10 text-[0.9375rem] leading-relaxed text-body">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────── Final call to action: a full-bleed band, the packs, and the label facts on a loop ───────── */

const FACTS = ["Every dose on the label", "No proprietary blends", "Hybrid-fill capsules", "All six vegetarian", "Subscribe and save 15%", "UPI first, COD available", "From Bengaluru"];

export function FinalCTA() {
  const packs = ["hair-root", "massbuild", "indian-vegetarian-complete"].map((s) => PRODUCT_BY_SLUG[s]).filter(Boolean);
  return (
    <section aria-labelledby="cta-title" className="bleed isolate overflow-hidden border-t border-line bg-off">
      <span aria-hidden className="mega-crop absolute -bottom-[0.18em] -left-[0.04em] -z-10 text-accent-soft">
        Every dose.
      </span>
      <div className="wrap grid items-center gap-10 pt-[clamp(3.5rem,2rem+5vw,7rem)] pb-10 md:grid-cols-[1.3fr_1fr]">
        <div>
          <h2 id="cta-title" className="font-display text-[clamp(2.5rem,1.2rem+4vw,5.5rem)] leading-[0.95] font-bold tracking-[-0.045em] text-charcoal" data-split>
            One need. One formula. <span className="font-serif text-accent">Every dose shown.</span>
          </h2>
          <p className="mt-6 max-w-[32rem] text-[1.125rem] text-body" data-rise>
            Find the formula for what you&apos;re dealing with in under a minute, or browse the whole range.
          </p>
          <div className="mt-9 flex flex-wrap gap-3" data-rise="0.1">
            <Link href="/find" className="btn" data-magnetic>
              Find my formula
            </Link>
            <Link href="/shop" className="btn btn-outline" data-magnetic>
              Shop all
            </Link>
          </div>
        </div>
        <div className="relative mx-auto flex h-64 w-full max-w-[28rem] items-end justify-center md:h-96" aria-hidden data-parallax="0.2">
          {packs.map((p, i) => (
            <Image
              key={p.slug}
              src={packSrc(p)}
              alt=""
              width={260}
              height={260}
              className="absolute bottom-0 w-[46%] object-contain drop-shadow-[0_30px_30px_rgb(2_29_66/0.3)]"
              style={{ left: `${i * 27}%`, transform: `rotate(${(i - 1) * 8}deg) translateY(${i === 1 ? -22 : 0}px)`, zIndex: i === 1 ? 2 : 1 }}
            />
          ))}
        </div>
      </div>
      <div className="mt-6 overflow-hidden border-y border-line bg-snow/70 py-4">
        <ul className="gap-0" data-marquee="50" aria-label="What every pack promises">
          {FACTS.map((f) => (
            <li key={f} className="flex shrink-0 items-center gap-6 pr-6 font-display text-[clamp(1.125rem,0.9rem+0.8vw,1.625rem)] font-semibold whitespace-nowrap text-charcoal">
              {f}
              <span aria-hidden className="size-2 rounded-full bg-accent" />
            </li>
          ))}
        </ul>
      </div>
      <p className="wrap py-8 text-[0.75rem] leading-relaxed text-graphite">
        <span className="block max-w-[90ch]">{DISCLAIMER}</span>
      </p>
    </section>
  );
}
