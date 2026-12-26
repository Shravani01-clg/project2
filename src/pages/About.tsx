import { Link } from 'react-router-dom';
import { PageHero } from '../components/PageHero';
import { Reveal } from '../components/Reveal';
import { COMPANY, STATS } from '../data/content';
import { usePageMeta } from '../lib/meta';
import { btnPrimary, btnSecondary } from '../lib/ui';

const FACTS = [
  { value: '500+', label: 'Corporate clients' },
  { value: '61', label: 'Pune & PCMC service localities' },
  { value: '100%', label: 'B2B GST invoicing' },
];

const MACHINERY = [
  'Automatic 8-colour carousel screen printing presses',
  '12-needle multi-head computerized embroidery units',
  'Industrial DTF lines and pneumatic heat presses',
  'Large-format sublimation printers',
];

const CERTIFICATES = ['ISO 9001 certificate', 'Form Registration', 'MOQ Certificate'];

export function About() {
  usePageMeta(
    'About Us — Systemagic Printers Pvt. Ltd., Pune',
    'Systemagic Printers Pvt. Ltd. is a B2B commercial printing and corporate merchandise manufacturer in Pune, with works at Mandai, Shukrawar Peth and a branch at Wakad for PCMC and the IT corridor.',
  );

  return (
    <>
      <PageHero
        eyebrow="Established commercial printing excellence"
        title="The trusted name in B2B printing across Pune"
        intro="From our central manufacturing facility in Mandai, Shukrawar Peth to our Wakad branch serving the IT corridor, Systemagic Printers empowers enterprises with custom merchandise."
        crumbs={[{ label: 'Home', to: '/' }, { label: 'About Us' }]}
      >
        <div className="accent-line mt-6 h-[3px] w-24 rounded-full bg-sienna" />
      </PageHero>

      {/* Story */}
      <section className="relative overflow-hidden bg-white">
        <div
          aria-hidden="true"
          className="orb-drift pointer-events-none absolute -right-24 top-10 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(238,108,77,0.16)_0%,rgba(238,108,77,0)_70%)]"
        />
        <div className="container-page relative grid gap-10 py-14 sm:py-16 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
          <Reveal>
            <p className="eyebrow flex items-center gap-2 text-yinmn">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-sienna" />
              Our story
            </p>
            <h2 className="mt-3 font-serif text-[28px] leading-tight text-gunmetal sm:text-[34px]">
              Pioneering precision printing &amp;{' '}
              <span className="relative inline-block">
                corporate apparel
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-0.5 h-[3px] rounded-full bg-sienna/60"
                />
              </span>{' '}
              in Pune
            </h2>
            <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-gunmetal/80">
              <p>
                From the initial launch of our commercial printing operations, {COMPANY.legalName} has committed to
                elevating the standard of promotional apparel and corporate gifting throughout Pune and PCMC. We
                understand that every garment, umbrella and branded accessory represents your company’s prestige
                in front of clients, employees and stakeholders.
              </p>
              <p>
                We operate modern automatic carousel screen printing machines, multi-head computer embroidery
                units, high-pressure digital heat presses and large-format sublimation printers.
              </p>
              <p>
                Whether manufacturing 50 polo t-shirts for an IT startup in Hinjewadi or 10,000 promotional
                umbrellas for a corporate campaign in Hadapsar, we deliver crisp results, exact Pantone shade
                matching and durable fabrics that withstand repeated industrial laundering.
              </p>
            </div>

            <dl className="mt-8 grid grid-cols-3 gap-4 border-t border-line pt-6">
              {FACTS.map((fact) => (
                <div key={fact.label} className="group relative pl-3">
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-0 h-full w-[2px] rounded-full bg-sienna/70 transition-all duration-300 group-hover:bg-sienna"
                  />
                  <dd className="font-serif text-[26px] leading-none text-gunmetal transition-colors duration-300 group-hover:text-sienna sm:text-[30px]">
                    {fact.value}
                  </dd>
                  <dt className="mt-1.5 text-[14px] leading-snug text-muted">{fact.label}</dt>
                </div>
              ))}
            </dl>
          </Reveal>

          <Reveal delay={80}>
            <div className="group relative overflow-hidden rounded-lg border border-line bg-mist p-6 transition-all duration-300 hover:-translate-y-1 hover:border-sienna/40 hover:shadow-[0_18px_44px_-20px_rgba(238,108,77,0.45)] sm:p-7">
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-sienna transition-transform duration-500 ease-out group-hover:scale-x-100"
              />
              <img
                src="/images/company/logo.png"
                alt="Systemagic Printers Pvt. Ltd. logo"
                className="h-16 w-auto object-contain"
              />
              <h3 className="mt-5 font-serif text-[21px] text-gunmetal">Why teams choose Systemagic</h3>
              <ul className="mt-3 space-y-2.5 text-[14px] leading-relaxed text-gunmetal/80">
                <li className="flex gap-2">
                  <span aria-hidden="true" className="text-sienna">✓</span>
                  <span>100% on-site manufacturing at our Mandai works — no job-work hand-offs.</span>
                </li>
                <li className="flex gap-2">
                  <span aria-hidden="true" className="text-sienna">✓</span>
                  <span>Pantone true-colour matching with spectral colorimetric validation.</span>
                </li>
                <li className="flex gap-2">
                  <span aria-hidden="true" className="text-sienna">✓</span>
                  <span>Digital mockups in 24–48 hours and written sign-off before every production run.</span>
                </li>
                <li className="flex gap-2">
                  <span aria-hidden="true" className="text-sienna">✓</span>
                  <span>50+ wash durability standard on printed apparel.</span>
                </li>
                <li className="flex gap-2">
                  <span aria-hidden="true" className="text-sienna">✓</span>
                  <span>100% B2B GST invoicing with input tax credit.</span>
                </li>
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Stats band */}
      <section className="relative overflow-hidden border-y border-[#dbe8f1] bg-[linear-gradient(180deg,#f5fafc_0%,#eaf4fa_100%)]">
        <div
          aria-hidden="true"
          className="orb-drift pointer-events-none absolute -left-16 bottom-0 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(238,108,77,0.18)_0%,rgba(238,108,77,0)_70%)]"
        />
        <div className="container-page relative grid grid-cols-2 gap-6 py-10 sm:grid-cols-4">
          {STATS.map((stat, index) => (
            <Reveal key={stat.label} delay={index * 70}>
              <div className="group text-center">
                <p className="font-serif text-[28px] leading-none text-yinmn transition-colors duration-300 group-hover:text-sienna sm:text-[34px]">
                  {stat.value}
                </p>
                <span
                  aria-hidden="true"
                  className="mx-auto mt-2 block h-[2px] w-8 origin-center scale-x-50 rounded-full bg-sienna/70 transition-transform duration-300 group-hover:scale-x-100"
                />
                <p className="mt-2 text-[14px] text-gunmetal/65">{stat.label}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Facility + certificates */}
      <section className="bg-white">
        <div className="container-page grid gap-8 py-14 sm:py-16 lg:grid-cols-2">
          <Reveal className="h-full">
            <div className="group relative h-full overflow-hidden rounded-lg border border-line p-6 transition-all duration-300 hover:-translate-y-1 hover:border-sienna/40 hover:shadow-[0_18px_44px_-22px_rgba(41,50,65,0.28)] sm:p-7">
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-sienna transition-transform duration-500 ease-out group-hover:scale-x-100"
              />
              <p className="eyebrow flex items-center gap-2 text-yinmn">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-sienna" />
                Our works
              </p>
              <h2 className="mt-2 font-serif text-[26px] text-gunmetal">Machinery at our Mandai facility</h2>
              <ul className="mt-4 space-y-2.5 text-[14.5px] leading-relaxed text-gunmetal/80">
                {MACHINERY.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span aria-hidden="true" className="text-sienna">·</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/capabilities"
                className="mt-5 inline-flex items-center gap-2 text-[14px] font-semibold text-yinmn transition-colors hover:text-sienna"
              >
                See printing capabilities{' '}
                <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </Link>
            </div>
          </Reveal>
          <Reveal delay={60} className="h-full">
            <div className="group relative h-full overflow-hidden rounded-lg border border-line p-6 transition-all duration-300 hover:-translate-y-1 hover:border-sienna/40 hover:shadow-[0_18px_44px_-22px_rgba(41,50,65,0.28)] sm:p-7">
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[3px] origin-left scale-x-0 bg-sienna transition-transform duration-500 ease-out group-hover:scale-x-100"
              />
              <p className="eyebrow flex items-center gap-2 text-yinmn">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-sienna" />
                Certificates
              </p>
              <h2 className="mt-2 font-serif text-[26px] text-gunmetal">Registrations on file</h2>
              <ul className="mt-4 space-y-2.5 text-[14.5px] leading-relaxed text-gunmetal/80">
                {CERTIFICATES.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span aria-hidden="true" className="text-sienna">✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-[15px] leading-relaxed text-muted">
                Certificates are published on the company’s certificate page. Ask our sales desk for copies or the
                relevant compliance documents with your quotation.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Locations */}
      <section className="border-t border-line bg-mist">
        <div className="container-page py-14 sm:py-16">
          <Reveal>
            <p className="eyebrow flex items-center gap-2 text-yinmn">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-sienna" />
              Verified locations
            </p>
            <h2 className="mt-2 font-serif text-[28px] text-gunmetal sm:text-[32px]">Visit our Pune offices</h2>
            <span aria-hidden="true" className="mt-4 block h-[3px] w-16 rounded-full bg-sienna/70" />
          </Reveal>
          <div className="mt-7 grid gap-5 md:grid-cols-2">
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
                    <a href={`tel:${office.phoneRaw}`} className="font-medium text-yinmn hover:text-sienna hover:underline">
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
            <div className="mt-10 flex flex-wrap gap-3">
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
