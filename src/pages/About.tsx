import { Link } from 'react-router-dom';
import { Reveal } from '../components/Reveal';
import { COMPANY, STATS } from '../data/content';
import { usePageMeta } from '../lib/meta';
import { btnPrimary, btnSecondary } from '../lib/ui';

const PILLARS = [
  {
    title: 'What We Print',
    image: '/images/work/corporate-polos.jpg',
    alt: 'Stack of branded corporate polo t-shirts printed by Systemagic Printers',
    text: 'Corporate apparel, caps, umbrellas and backpacks, plus bottles, mugs, badges, diaries, pens, mouse pads, ID cards, lanyards and corporate gifting. 17 catalogue products and 13 printing services, all ready for bulk branding.',
  },
  {
    title: 'How We Print',
    image: '/images/factory/dtf-heatpress.jpg',
    alt: 'Operator heat-pressing a DTF print onto a t-shirt at the Mandai works',
    text: 'Automatic 8-colour carousel screen printing, 12-needle multi-head embroidery, DTF lines and large-format sublimation — with Pantone colour matching, digital mockups in 24–48 hours and an on-site quality check before dispatch.',
  },
  {
    title: 'What You Get',
    image: '/images/work/umbrella-workshop.jpg',
    alt: 'Branded promotional umbrellas displayed at the Systemagic Printers showroom',
    text: 'Factory-direct pricing at MOQ, 50+ wash durability on printed apparel, 100% B2B GST invoicing and delivery across 61 localities in Pune and PCMC. ISO 9001, Form Registration and MOQ certificates are on file.',
  },
];

const CERTIFICATES = [
  {
    title: 'GST Registration',
    detail: 'Form GST REG-06 · GSTIN 27AAZCS8123L1ZG',
    image: '/images/certificates/gst-registration.jpg',
    alt: 'Form GST REG-06 registration certificate of Systemagic Printers Private Limited',
  },
  {
    title: 'ISO 9001:2015',
    detail: 'Quality Management System · MQA Certification',
    image: '/images/certificates/iso-9001.jpg',
    alt: 'MQA Certification ISO 9001:2015 certificate for Systemagic Printers Private Limited',
  },
  {
    title: 'Certificate of Incorporation',
    detail: 'Ministry of Corporate Affairs · CIN U93000PN2018PTC174628',
    image: '/images/certificates/certificate-of-incorporation.jpg',
    alt: 'Certificate of Incorporation issued by the Ministry of Corporate Affairs to Systemagic Printers Private Limited',
  },
];

export function About() {
  usePageMeta(
    'About Us — Systemagic Printers Pvt. Ltd., Pune',
    'Systemagic Printers Pvt. Ltd. is a B2B commercial printing and corporate merchandise manufacturer in Pune, with works at Mandai, Shukrawar Peth and a branch at Wakad for PCMC and the IT corridor.',
  );

  return (
    <>
      {/* Intro */}
      <section className="bg-cream">
        <div className="container-page pb-14 pt-14 sm:pb-20 sm:pt-20">
          <Reveal className="text-center">
            <p className="eyebrow text-gunmetal/60">About</p>
            <h1 className="mx-auto mt-5 max-w-4xl font-editorial text-[36px] font-medium leading-[1.08] text-gunmetal sm:text-[56px]">
              We don’t just print merchandise—
              <span className="block italic">we build your brand.</span>
            </h1>
          </Reveal>
          <Reveal delay={100}>
            <div className="mx-auto mt-10 grid max-w-4xl gap-6 text-[13.5px] leading-[1.85] text-gunmetal/80 sm:grid-cols-2 sm:gap-10 sm:text-[14px]">
              <p>
                From the first commercial printing run, {COMPANY.legalName} has worked to raise the standard of
                promotional apparel, corporate gifting and branded merchandise across Pune and PCMC. Every
                garment, umbrella and branded accessory carries your company’s prestige in front of clients,
                employees and stakeholders.
              </p>
              <p>
                From our central works at Mandai, Shukrawar Peth and our Wakad branch on the Hinjewadi corridor,
                we run automatic carousel presses, multi-head embroidery units and large-format sublimation
                lines. Whether it is 50 polo t-shirts for an IT startup in Hinjewadi or 10,000 promotional
                umbrellas for a campaign in Hadapsar, the result is crisp, colour-matched and built to last.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* From the founder */}
      <section className="bg-cream">
        <div className="container-page pb-16 sm:pb-24">
          <div className="grid gap-8 md:grid-cols-[0.85fr_1.15fr] md:gap-12 lg:gap-16">
            <Reveal>
              <figure className="overflow-hidden bg-sand">
                <img
                  src="/images/factory/embroidery.jpg"
                  alt="A Systemagic Printers operator checks a multi-head embroidery machine"
                  loading="lazy"
                  className="aspect-[4/5] w-full object-cover grayscale"
                />
              </figure>
            </Reveal>
            <Reveal delay={100}>
              <div className="flex h-full flex-col">
                <h2 className="font-editorial text-[40px] font-medium uppercase leading-[0.95] text-gunmetal sm:text-[64px]">
                  From the
                  <br />
                  Founder
                </h2>
                <div className="mt-6 max-w-xl space-y-4 text-[14px] leading-[1.85] text-gunmetal/80">
                  <p>
                    From the first day of commercial printing at Mandai, Systemagic Printers Pvt. Ltd. has held
                    one standard: the merchandise we print should look as sharp as the brand it represents.
                    Every garment, umbrella and branded accessory carries your company’s prestige in front of
                    clients, employees and stakeholders.
                  </p>
                  <p>
                    We invest in the machines and the people behind every run — automatic 8-colour carousel
                    presses, 12-needle multi-head embroidery units and large-format sublimation printers — so a
                    50-piece order for an IT startup in Hinjewadi and a 10,000-piece campaign in Hadapsar get
                    the same care. Crisp results, Pantone shade matching and fabrics built to last repeated
                    industrial laundering.
                  </p>
                </div>
                <div className="mt-8 flex items-end gap-5">
                  <img
                    src="/images/factory/qc-inspection.jpg"
                    alt="Quality check of printed apparel at the Mandai works"
                    loading="lazy"
                    className="h-28 w-24 shrink-0 object-cover grayscale sm:h-36 sm:w-28"
                  />
                  <div className="pb-1">
                    <p className="font-editorial text-[26px] italic leading-none text-gunmetal sm:text-[32px]">
                      Systemagic Printers
                    </p>
                    <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-gunmetal/55">
                      Pvt. Ltd. · Est. 1999 · Pune
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Pull quote */}
      <section className="bg-cream">
        <div className="container-page pb-16 sm:pb-24">
          <div className="grid items-center gap-8 md:grid-cols-2 md:gap-12 lg:gap-16">
            <Reveal>
              <div>
                <blockquote className="font-editorial text-[28px] leading-[1.25] text-gunmetal sm:text-[36px] lg:text-[42px]">
                  “Every shirt, cap and umbrella we make carries{' '}
                  <span className="italic">someone’s brand — we print it like it is our own.</span>”
                </blockquote>
                <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-gunmetal/55">
                  Systemagic Printers · Mandai Works, Pune
                </p>
              </div>
            </Reveal>
            <Reveal delay={100}>
              <figure className="overflow-hidden bg-sand">
                <img
                  src="/images/factory/screen-printing.jpg"
                  alt="Automatic 8-colour carousel screen printing press at the Mandai works"
                  loading="lazy"
                  className="aspect-[5/4] w-full object-cover grayscale"
                />
              </figure>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Beyond the brand */}
      <section className="bg-cream">
        <div className="container-page pb-16 sm:pb-24">
          <Reveal className="text-center">
            <h2 className="font-editorial text-[44px] font-medium leading-[0.98] text-gunmetal sm:text-[68px]">
              <span className="block italic">Beyond</span>
              <span className="mt-1 block uppercase">The Brand:</span>
            </h2>
            <p className="mx-auto mt-7 max-w-md text-[14px] leading-[1.85] text-gunmetal/80">
              A brand is more than a logo on a shirt. It is the hoodie your team reaches for on a Monday, the
              umbrella a client keeps for years, and the cap that introduces you before you say a word. We
              print those things every day — and we take that job seriously.
            </p>
            <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-gunmetal/55">
              Systemagic Printers Pvt. Ltd. · Est. 1999 · Pune, Maharashtra
            </p>
          </Reveal>

          <div className="mt-12 grid gap-8 text-left sm:grid-cols-3 sm:gap-6 lg:gap-8">
            {PILLARS.map((pillar, index) => (
              <Reveal key={pillar.title} delay={index * 90}>
                <article className="group">
                  <div className="overflow-hidden bg-sand">
                    <img
                      src={pillar.image}
                      alt={pillar.alt}
                      loading="lazy"
                      className="aspect-[4/3] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  </div>
                  <h3 className="mt-4 font-editorial text-[21px] font-medium text-gunmetal">{pillar.title}</h3>
                  <p className="mt-2 text-[13px] leading-[1.8] text-gunmetal/75">{pillar.text}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Certificates */}
      <section className="border-t border-gunmetal/10 bg-cream">
        <div className="container-page py-14 sm:py-16">
          <Reveal className="text-center">
            <p className="eyebrow text-gunmetal/60">Certificates</p>
            <h2 className="mt-3 font-editorial text-[30px] font-medium leading-tight text-gunmetal sm:text-[40px]">
              Registered and <span className="italic">certified</span>
            </h2>
            <p className="mx-auto mt-4 max-w-md text-[13.5px] leading-[1.8] text-gunmetal/75">
              Our registration and quality certificates are on file. Tap a certificate to view it in full size.
            </p>
          </Reveal>
          <div className="mt-10 grid gap-8 sm:grid-cols-3 sm:gap-6 lg:gap-8">
            {CERTIFICATES.map((cert, index) => (
              <Reveal key={cert.title} delay={index * 90} className="h-full">
                <a
                  href={cert.image}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex h-full flex-col"
                >
                  <figure className="overflow-hidden rounded-lg border border-line bg-white p-2.5 shadow-[0_14px_34px_-24px_rgba(41,50,65,0.35)] transition-all duration-300 group-hover:-translate-y-1 group-hover:border-sienna/40">
                    <img
                      src={cert.image}
                      alt={cert.alt}
                      loading="lazy"
                      className="aspect-[4/5] w-full object-cover"
                    />
                  </figure>
                  <h3 className="mt-4 font-editorial text-[20px] font-medium leading-snug text-gunmetal transition-colors duration-300 group-hover:text-sienna">
                    {cert.title}
                  </h3>
                  <p className="mt-1 text-[12px] leading-[1.7] text-gunmetal/65">{cert.detail}</p>
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Stats band */}
      <section className="border-y border-gunmetal/10 bg-cream">
        <div className="container-page grid grid-cols-2 gap-6 py-10 sm:grid-cols-4">
          {STATS.map((stat, index) => (
            <Reveal key={stat.label} delay={index * 70}>
              <div className="text-center">
                <p className="font-editorial text-[28px] leading-none text-gunmetal sm:text-[34px]">
                  {stat.value}
                </p>
                <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-gunmetal/55">
                  {stat.label}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Locations */}
      <section className="bg-white">
        <div className="container-page py-14 sm:py-16">
          <Reveal className="text-center">
            <p className="eyebrow text-gunmetal/60">Verified locations</p>
            <h2 className="mt-3 font-editorial text-[32px] font-medium text-gunmetal sm:text-[42px]">
              Visit our Pune offices
            </h2>
          </Reveal>
          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {COMPANY.offices.map((office, index) => (
              <Reveal key={office.name} delay={index * 90} className="h-full">
                <div className="group relative flex h-full flex-col overflow-hidden rounded-lg border border-line bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-sienna/40 hover:shadow-[0_18px_44px_-22px_rgba(41,50,65,0.28)]">
                  <span
                    aria-hidden="true"
                    className="absolute inset-y-0 left-0 w-[3px] origin-top scale-y-0 bg-sienna transition-transform duration-500 ease-out group-hover:scale-y-100"
                  />
                  <p className="text-[15px] font-semibold uppercase tracking-[0.15em] text-sienna">{office.role}</p>
                  <h3 className="mt-1.5 font-serif text-[24px] text-gunmetal transition-colors duration-300 group-hover:text-sienna">
                    {office.name}
                  </h3>
                  <p className="mt-3 text-[14.5px] leading-relaxed text-gunmetal/80">{office.address}</p>
                  <p className="mt-4 text-[14.5px]">
                    <span className="text-muted">Direct phone: </span>
                    <a
                      href={`tel:${office.phoneRaw}`}
                      className="font-medium text-yinmn hover:text-sienna hover:underline"
                    >
                      {office.phone}
                    </a>
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Systemagic Printers ${office.name} Pune`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-md border border-line px-3.5 py-2 text-[15px] font-medium text-gunmetal transition-colors hover:border-sienna hover:text-sienna"
                    >
                      Get directions
                    </a>
                    <a
                      href={`${COMPANY.whatsapp}?text=${encodeURIComponent('Hello Systemagic Printers, I would like to schedule an on-site meeting.')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-md border border-line px-3.5 py-2 text-[15px] font-medium text-gunmetal transition-colors hover:border-sienna hover:text-sienna"
                    >
                      WhatsApp
                    </a>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={80}>
            <div className="mt-10 flex flex-wrap justify-center gap-3">
              <Link to="/contact" className={`${btnPrimary} transition-colors hover:bg-sienna`}>
                Schedule an on-site meeting
              </Link>
              <Link to="/contact" className={`${btnSecondary} transition-colors`}>
                Contact our sales desks
              </Link>
              <Link to="/gallery" className={btnSecondary}>
                View the factory gallery
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
