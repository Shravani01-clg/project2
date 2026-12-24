import { Link } from 'react-router-dom';
import { Accordion } from '../components/Accordion';
import { PageHero } from '../components/PageHero';
import { Reveal } from '../components/Reveal';
import { COMPANY, FAQS } from '../data/content';
import { usePageMeta } from '../lib/meta';
import { btnPrimary, btnSecondary } from '../lib/ui';

const HIGHLIGHTS = [
  { value: '20–25', label: 'MOQ for custom apparel' },
  { value: '24–48h', label: 'Digital mockups' },
  { value: '5–7 days', label: 'Standard production' },
  { value: '50+', label: 'Wash durability' },
];

export function Faq() {
  usePageMeta(
    'FAQ — MOQ, Artwork, Printing Methods, Pricing & Delivery | Systemagic Printers',
    'Answers to common questions about minimum order quantities, logo customisation, artwork uploads, printing methods, pricing, production time, bulk orders and samples.',
  );

  return (
    <>
      <PageHero
        eyebrow="Customer support & procurement FAQ"
        title="Frequently Asked Questions"
        intro="Everything you need to know about placing bulk custom printing and promotional merchandise orders with Systemagic Printers, Pune."
        crumbs={[{ label: 'Home', to: '/' }, { label: 'FAQ' }]}
      >
        <div className="accent-line mt-6 h-[3px] w-24 rounded-full bg-sienna" />
      </PageHero>

      {/* Highlights strip */}
      <section className="relative overflow-hidden border-b border-line bg-[linear-gradient(180deg,#ffffff_0%,#f7fafc_100%)]">
        <div
          aria-hidden="true"
          className="orb-drift pointer-events-none absolute -right-20 -top-16 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(238,108,77,0.16)_0%,rgba(238,108,77,0)_70%)]"
        />
        <div className="container-page relative grid grid-cols-2 gap-5 py-7 sm:grid-cols-4">
          {HIGHLIGHTS.map((item, index) => (
            <Reveal key={item.label} delay={index * 70}>
              <div className="group pl-3">
                <span aria-hidden="true" className="mb-2 block h-[3px] w-6 rounded-full bg-sienna/70 transition-all duration-300 group-hover:w-12 group-hover:bg-sienna" />
                <p className="font-serif text-[22px] leading-none text-gunmetal transition-colors duration-300 group-hover:text-sienna sm:text-[26px]">
                  {item.value}
                </p>
                <p className="mt-1.5 text-[11px] text-gunmetal/65">{item.label}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-white">
        <div className="container-page py-10 sm:py-14">
          <div className="grid gap-10 lg:grid-cols-[1fr_300px]">
            <div>
              <Reveal>
                <p className="eyebrow mb-4 flex items-center gap-2 text-yinmn">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-sienna" />
                  {FAQS.length} answers from our sales desk
                </p>
                <Accordion items={FAQS} defaultOpen={0} />
              </Reveal>
            </div>

            <aside className="lg:sticky lg:top-24 lg:self-start">
              <Reveal delay={100}>
                <div className="group relative overflow-hidden rounded-lg border border-line bg-mist p-5 transition-all duration-300 hover:border-sienna/40 hover:shadow-[0_18px_44px_-22px_rgba(41,50,65,0.28)]">
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-sienna transition-transform duration-500 ease-out group-hover:scale-x-100"
                  />
                  <h2 className="font-serif text-[21px] text-gunmetal">Still have questions?</h2>
                  <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
                    Talk directly with our technical printing team at our central Pune facility.
                  </p>
                  <div className="mt-4 space-y-2 text-[13px]">
                    <p>
                      <span className="block text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted">
                        Call direct
                      </span>
                      <a href={`tel:${COMPANY.phoneMandaiRaw}`} className="font-medium text-yinmn transition-colors hover:text-sienna hover:underline">
                        {COMPANY.phoneMandai}
                      </a>
                    </p>
                    <p>
                      <span className="block text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted">
                        Wakad / PCMC branch
                      </span>
                      <a href={`tel:${COMPANY.phoneWakadRaw}`} className="font-medium text-yinmn transition-colors hover:text-sienna hover:underline">
                        {COMPANY.phoneWakad}
                      </a>
                    </p>
                    <p>
                      <span className="block text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted">
                        Email
                      </span>
                      <a href={`mailto:${COMPANY.email}`} className="font-medium text-yinmn transition-colors hover:text-sienna hover:underline">
                        {COMPANY.email}
                      </a>
                    </p>
                  </div>
                  <div className="mt-5 flex flex-col gap-2.5">
                    <Link
                      to="/quote"
                      className={`${btnPrimary} w-full transition-colors hover:bg-sienna`}
                    >
                      Request a Quote
                    </Link>
                    <a
                      href={COMPANY.whatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${btnSecondary} w-full hover:border-sienna hover:text-sienna`}
                    >
                      WhatsApp desk
                    </a>
                  </div>
                </div>
              </Reveal>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
