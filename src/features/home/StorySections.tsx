import Image from "next/image";
import Link from "next/link";
import { NEED_BY_ID, PRODUCTS, PRODUCT_BY_SLUG, type NeedId } from "@/data/products";
import { NEED_TILE, packAlt, packSrc } from "@/lib/media";
import { COD_FEE } from "@/lib/pricing";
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
    <section aria-labelledby="needs-title" className="section bg-night text-white">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow !text-sky-2" data-rise>
              Shop by need
            </p>
            <h2 id="needs-title" className="h2 mt-3 !text-white" data-rise>
              Start with what <span className="font-serif text-sky-2">you</span> need.
            </h2>
          </div>
          <Link href="/find" className="btn btn-light" data-rise>
            Not sure? Three questions
            <Icon.ChevronRight className="size-4" />
          </Link>
        </div>

        <ul className="no-scrollbar -mx-[var(--gutter)] mt-10 flex snap-x snap-mandatory scroll-px-[var(--gutter)] gap-3 overflow-x-auto px-[var(--gutter)] pb-3" data-stagger>
          {NEED_TILES.map((t) => {
            const need = NEED_BY_ID[t.need];
            const lead = PRODUCT_BY_SLUG[t.lead];
            const count = PRODUCTS.filter((p) => p.need === t.need && p.status === "live").length;
            return (
              <li key={t.need} className="w-[76vw] shrink-0 snap-start sm:w-[42vw] lg:w-[19rem]">
                <Link href={`/shop?need=${t.need}`} className="group relative block aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-night-2">
                  <Image src={t.img} alt={t.alt} fill sizes="(min-width: 1024px) 23rem, 78vw" className="object-cover transition-transform duration-[1.2s] ease-[var(--ease-out)] group-hover:scale-[1.05]" />
                  <span aria-hidden className="absolute inset-0 bg-[linear-gradient(180deg,rgb(2_29_66/0.05)_30%,rgb(2_29_66/0.92))]" />
                  <span className="absolute top-4 left-4 rounded-full bg-white/90 px-3 py-1 text-[0.75rem] font-semibold text-charcoal backdrop-blur">
                    {count} {count === 1 ? "formula" : "formulas"}
                  </span>
                  <span className="absolute inset-x-0 bottom-0 p-5">
                    <span className="block font-display text-[1.625rem] leading-tight font-bold text-white">{need.name}</span>
                    <span className="mt-1 block text-[0.9375rem] leading-snug text-white/80">{need.question}</span>
                    {lead && (
                      <span className="mt-4 flex items-center gap-3 rounded-2xl bg-white/12 p-2 pr-3 ring-1 ring-white/15 backdrop-blur-md">
                        <Image src={packSrc(lead)} alt={packAlt(lead)} width={44} height={44} className="size-11 shrink-0 rounded-xl bg-white/90 object-contain p-1" />
                        <span className="min-w-0 flex-1 truncate text-[0.875rem] font-medium text-white">{lead.name}</span>
                        <Icon.ChevronRight className="size-4 shrink-0 text-white transition-transform group-hover:translate-x-1" />
                      </span>
                    )}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ───────── How it works: three steps beside one real routine photo ───────── */

const STEPS = [
  { n: "01", title: "Pick one need", body: "Start from the problem, not a catalogue: hair, stress, strength, skin, vegetarian gaps or your monthly cycle. Or answer three questions and we'll suggest where to start." },
  { n: "02", title: "Two capsules a day", body: "With breakfast and dinner, or both before bed for MassBuild, as the label says. Each capsule holds a powder and coated bead groups, so there is nothing to mix." },
  { n: "03", title: "Give it eight weeks", body: "Nutrition works slowly and quietly. Take it daily alongside good food, then check in with how your days feel. Subscribe to save 15% and never run out." },
];

export function HowItWorks() {
  return (
    <section aria-labelledby="how-title" className="wrap section">
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-off" data-rise>
          <Image src="/media/v5/how-routine.webp" alt="Hands holding a plain sachet over a glass of water on a kitchen counter" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          <span className="absolute bottom-4 left-4 rounded-full bg-white/90 px-3.5 py-1.5 text-[0.8125rem] font-semibold text-charcoal backdrop-blur">Two minutes, once a day</span>
        </div>
        <div>
          <p className="eyebrow" data-rise>
            How it works
          </p>
          <h2 id="how-title" className="h2 mt-3" data-rise>
            Three steps. <span className="font-serif text-cobalt">No guesswork.</span>
          </h2>
          <ol className="mt-8 space-y-3" data-stagger>
            {STEPS.map((s) => (
              <li key={s.n} className="relative overflow-hidden rounded-3xl bg-surface p-6 shadow-[var(--shadow-soft)] ring-1 ring-line/60">
                <span aria-hidden className="absolute -top-3 right-4 font-display text-[4.5rem] leading-none font-extrabold tracking-[-0.05em] text-accent-soft">
                  {s.n}
                </span>
                <h3 className="relative font-display text-[1.25rem] font-bold text-charcoal">{s.title}</h3>
                <p className="relative mt-1.5 max-w-[36rem] text-[0.9375rem] text-body">{s.body}</p>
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
    a: `Pay by UPI, card, wallet or net banking. Cash on delivery is available with a ₹${COD_FEE} cash-handling fee, shown before you pay. Delivery is free on orders over ₹999; you can check your pincode on any product page.`,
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
      <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-16">
        <div>
          <p className="eyebrow" data-rise>
            Questions
          </p>
          <h2 id="faq-title" className="h2 mt-3" data-rise>
            Before you <span className="font-serif text-cobalt">buy.</span>
          </h2>
          <p className="mt-4 max-w-[24rem] text-[0.9375rem] text-graphite" data-rise>
            Still unsure? Ask SuperGuide in the corner, or{" "}
            <Link href="/contact" className="link-u">
              write to our nutrition team
            </Link>
            .
          </p>
        </div>
        <div className="divide-y divide-line rounded-[1.75rem] bg-surface px-6 shadow-[var(--shadow-soft)] ring-1 ring-line/60" data-stagger>
          {FAQS.map((f, i) => (
            <details key={f.q} className="group py-5" open={i === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-[1.0625rem] font-semibold text-charcoal [&::-webkit-details-marker]:hidden">
                {f.q}
                <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-off text-charcoal transition-transform duration-300 group-open:rotate-45 group-open:bg-cobalt group-open:text-white">
                  <Icon.Plus className="size-4" />
                </span>
              </summary>
              <p className="mt-3 pr-10 text-[0.9375rem] leading-relaxed text-body">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ───────── Final call to action ───────── */

export function FinalCTA() {
  const packs = ["hair-root", "massbuild", "indian-vegetarian-complete"].map((s) => PRODUCT_BY_SLUG[s]).filter(Boolean);
  return (
    <section aria-labelledby="cta-title" className="wrap pb-[clamp(3.5rem,2rem+5vw,6.5rem)]">
      <div className="relative isolate overflow-hidden rounded-[2.25rem] bg-[radial-gradient(70%_90%_at_90%_100%,#5e9ff2_0%,#2f66d6_40%,#032859_100%)] px-6 py-14 text-white md:px-14 md:py-20">
        <div aria-hidden className="absolute -right-24 -bottom-24 -z-10 size-[28rem] rounded-full border border-white/15" />
        <div aria-hidden className="absolute -right-8 -bottom-8 -z-10 size-[18rem] rounded-full border border-white/15" />
        <div className="grid items-center gap-10 md:grid-cols-[1.3fr_1fr]">
          <div>
            <h2 id="cta-title" className="font-display text-[clamp(2.25rem,1.3rem+3vw,4rem)] leading-[0.98] font-bold tracking-[-0.04em] text-white" data-rise>
              One need. One formula. <span className="font-serif text-sky-2">Every dose shown.</span>
            </h2>
            <p className="mt-5 max-w-[30rem] text-[1.0625rem] text-white/80" data-rise>
              Find the formula for what you&apos;re dealing with in under a minute, or browse the whole range.
            </p>
            <div className="mt-8 flex flex-wrap gap-3" data-rise>
              <Link href="/find" className="btn">
                Find my formula
              </Link>
              <Link href="/shop" className="btn btn-light">
                Shop all
              </Link>
            </div>
          </div>
          <div className="relative mx-auto flex h-56 w-full max-w-[24rem] items-end justify-center md:h-72" aria-hidden>
            {packs.map((p, i) => (
              <Image
                key={p.slug}
                src={packSrc(p)}
                alt=""
                width={220}
                height={220}
                className="absolute bottom-0 w-[46%] object-contain drop-shadow-[0_30px_30px_rgb(2_29_66/0.45)]"
                style={{ left: `${i * 27}%`, transform: `rotate(${(i - 1) * 8}deg) translateY(${i === 1 ? -18 : 0}px)`, zIndex: i === 1 ? 2 : 1 }}
              />
            ))}
          </div>
        </div>
        <p className="mt-12 max-w-[75ch] text-[0.75rem] leading-relaxed text-white/55">{DISCLAIMER}</p>
      </div>
    </section>
  );
}
