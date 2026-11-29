import Image from "next/image";
import { NEED_BY_ID, PRODUCT_BY_SLUG } from "@/data/products";
import { packAlt, packSrc } from "@/lib/media";
import { PageHeader, RailAsk } from "@/components/sb/PageHeader";
import { ContactForm } from "./ContactForm";
import { CONTACT_FAQ } from "./faq";

/** /contact: address and email, the contact form, and common questions. Server-rendered except the form. */
export function ContactPage() {
  const shown = PRODUCT_BY_SLUG["indian-vegetarian-complete"];
  return (
    <>
      <PageHeader
        id="contact-title"
        crumbs={[{ href: "/", label: "Home" }, { label: "Contact" }]}
        title="Contact"
        lead="About a label, an order, or whether a formula suits you. A person on our team reads every message."
      />

      <section className="wrap grid gap-12 pt-12 pb-20 md:pt-16 lg:grid-cols-12 lg:gap-10" aria-label="Write or visit">
        <div className="lg:col-span-6 lg:order-2 xl:col-span-5 xl:col-start-8">
          <h2 className="h-section mb-5">Write to us</h2>
          <ContactForm />
        </div>
        <div className="grid content-start gap-10 sm:grid-cols-2 lg:order-1 lg:col-span-6 lg:grid-cols-1 xl:grid-cols-2">
          <address className="text-[1rem] leading-relaxed not-italic" data-rise>
            <p className="mb-3 font-display text-[1.125rem] font-semibold text-charcoal">Write or visit</p>
            <p>Superbeing Nutrition</p>
            <p>Nuvexa Biotech Pvt. Ltd.</p>
            <p>Amar Complex, above Bank of Baroda</p>
            <p>Sarjapur Road, Indlabele, Attibele</p>
            <p>
              Bengaluru <span className="tnum">562107</span>, Karnataka
            </p>
            <a href="mailto:ceo@nuvexabio.com" className="link-u mt-3 inline-block">
              ceo@nuvexabio.com
            </a>
          </address>
          <div data-rise="0.1">
            <RailAsk title="Faster on WhatsApp" topic="a label or an order" />
          </div>
          <div className="relative aspect-[16/10] overflow-hidden rounded-[1.5rem] sm:col-span-2 lg:col-span-1 xl:col-span-2" style={{ background: NEED_BY_ID[shown.need].shade }} data-reveal="clip">
            <Image src={packSrc(shown, "macro")} alt={packAlt(shown, "macro")} fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" />
          </div>
        </div>
      </section>

      <section id="faq" className="bleed bg-off" aria-labelledby="faq-title">
        <div className="wrap grid gap-10 py-20 md:py-28 lg:grid-cols-12">
          <h2 id="faq-title" className="h2 lg:col-span-4" data-split>
            Questions
          </h2>
          <dl className="border-t border-line lg:col-span-8" data-stagger>
            {CONTACT_FAQ.map((f) => (
              <div key={f.q} id={f.id} className="grid scroll-mt-24 gap-2 border-b border-line py-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] md:gap-10">
                <dt className="font-display text-[1.125rem] font-semibold text-charcoal">{f.q}</dt>
                <dd className="max-w-[60ch] text-[1rem] leading-relaxed text-body">{f.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </>
  );
}
