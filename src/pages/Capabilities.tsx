import { Link } from 'react-router-dom';
import { PageHero } from '../components/PageHero';
import { Reveal } from '../components/Reveal';
import { ALL_SERVICES, COMPANY, SERVICE_GROUPS, TECHNIQUES } from '../data/content';
import { openCatalogueOverlay } from '../lib/catalogue';
import { usePageMeta } from '../lib/meta';
import { btnPrimary, btnSecondary } from '../lib/ui';

const PRODUCTION_POINTS = [
  '8-colour carousel screen printing presses',
  '5,000+ impressions per day',
  '12-needle computerized embroidery lines',
  'DTF, sublimation and heat-press lines, on site',
  'All work done at our Mandai works, Pune',
];

const QC_POINTS = [
  'Pantone true-colour matching',
  '50+ wash durability, heat-cured inks',
  'Piece-by-piece stitch and shade checks',
  'Polybag packing and carton dispatch',
  'One account manager from quote to delivery',
];

const BRANDING_POINTS = [
  'Digital mockup before production',
  'Brand colour reference on every item',
  'AI, CDR, EPS, PDF or high-res PNG files',
  'Production starts after your sign-off',
];

/** Small secondary photo shown in a taped polaroid beside the main arch photo. */
const POLAROIDS: Record<string, string> = {
  'dtg-printing': '/images/prints/tee-media.jpg',
  'sublimation-printing': '/images/prints/tee-orange.jpg',
  'vinyl-printing': '/images/products/promotional-sweatshirts.jpg',
};

const GALLERY_THUMBS = [
  '/images/work/banner-caps.webp',
  '/images/work/banner-hoodies.webp',
  '/images/work/banner-t-shirts.webp',
  '/images/work/corporate-polos.jpg',
  '/images/work/banner-umbrellas.webp',
  '/images/work/cap-workshop.jpg',
  '/images/work/umbrella-workshop.jpg',
];

/** Torn-paper scrap used behind photos, like a page from a notebook. */
function PaperScrap({ className = '' }: { className?: string }) {
  const lines = ['w-full', 'w-11/12', 'w-4/5', 'w-full', 'w-2/3', 'w-10/12', 'w-3/4'];
  return (
    <div
      aria-hidden="true"
      className={`absolute rounded-[3px] bg-sand p-4 shadow-[0_12px_26px_-20px_rgba(41,50,65,0.55)] ${className}`}
    >
      <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-gunmetal/35">
        Systemagic · Pune
      </p>
      <div className="mt-3 space-y-1.5">
        {lines.map((width, index) => (
          <span key={index} className={`block h-[3px] rounded-full bg-gunmetal/10 ${width}`} />
        ))}
      </div>
    </div>
  );
}

/** Round wax-seal style badge. */
function Seal({ children, className = '' }: { children: string; className?: string }) {
  return (
    <span
      className={`inline-flex h-12 w-12 items-center justify-center rounded-full bg-sienna text-[13px] font-extrabold text-white shadow-[0_8px_18px_-8px_rgba(41,50,65,0.6),inset_0_0_0_3px_rgba(255,255,255,0.3),inset_0_0_0_5px_rgba(238,108,77,0.95)] ${className}`}
    >
      {children}
    </span>
  );
}

export function Capabilities() {
  usePageMeta(
    'Capabilities — Screen, DTG, DTF, Sublimation, Vinyl Printing & Embroidery | Systemagic Printers',
    'Explore the six printing and branding methods at Systemagic Printers, Pune: screen printing, DTG, DTF, sublimation, vinyl printing and custom embroidery, plus all 30 printing services.',
  );

  return (
    <>
      <PageHero
        eyebrow="Capabilities"
        title="Commercial printing & embroidery, under one roof"
        intro="Automatic carousel screen printing presses, multi-head computerized embroidery, digital sublimation and DTF lines handle high-volume corporate production at our Mandai works in Pune. Here is how each method works and where it fits best."
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Capabilities' }]}
      />

      {/* Jump links */}
      <div className="border-b border-[#e2d7c5] bg-sand/60">
        <div className="container-page no-scrollbar flex flex-wrap items-center justify-center gap-x-4 gap-y-2 py-4 sm:gap-x-6">
          {TECHNIQUES.map((technique) => (
            <a
              key={technique.slug}
              href={`#${technique.slug}`}
              className="whitespace-nowrap text-[11.5px] font-semibold uppercase tracking-[0.1em] text-gunmetal/65 transition-colors hover:text-sienna"
            >
              {technique.name}
            </a>
          ))}
          <a
            href="#production"
            className="whitespace-nowrap text-[11.5px] font-semibold uppercase tracking-[0.1em] text-gunmetal/65 transition-colors hover:text-sienna"
          >
            Production &amp; QC
          </a>
          <a
            href="#services"
            className="whitespace-nowrap text-[11.5px] font-semibold uppercase tracking-[0.1em] text-gunmetal/65 transition-colors hover:text-sienna"
          >
            Services
          </a>
        </div>
      </div>

      {/* The six methods */}
      <section className="bg-cream/70">
        <div className="container-page py-14 sm:py-20">
          <Reveal>
            <div className="mx-auto max-w-xl text-center">
              <p className="eyebrow text-sienna">The methods</p>
              <h2 className="mt-2 font-serif text-[28px] leading-[1.1] text-gunmetal sm:text-[36px]">
                Six ways to put your brand on it
              </h2>
              <span aria-hidden="true" className="mx-auto mt-3 block h-[2px] w-10 rounded-full bg-sienna" />
              <p className="mt-3 text-[15px] leading-relaxed text-muted">
                Each method below has its own fit. Open a method to see suitable products, benefits and
                example jobs.
              </p>
            </div>
          </Reveal>

          <div className="mt-12 space-y-20 sm:mt-16 sm:space-y-28">
            {TECHNIQUES.map((technique, index) => (
              <Reveal key={technique.slug}>
                <article
                  id={technique.slug}
                  className="grid scroll-mt-32 gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:items-center lg:gap-14"
                >
                  {/* Photo stack */}
                  <div
                    className={`relative mx-auto w-full max-w-[380px] pb-8 sm:max-w-[420px] ${
                      index % 2 === 1 ? 'lg:order-2' : ''
                    }`}
                  >
                    <PaperScrap className="-right-6 top-10 hidden h-[58%] w-[74%] -rotate-3 sm:block" />

                    <div className="relative ml-auto w-[86%] overflow-hidden rounded-t-[999px] rounded-b-[10px] border-[7px] border-white bg-white shadow-[0_28px_50px_-32px_rgba(41,50,65,0.6)]">
                      <img
                        src={technique.image}
                        alt={`${technique.name} at Systemagic Printers`}
                        loading="lazy"
                        className="aspect-[4/5] w-full object-cover transition-transform duration-500 ease-out hover:scale-[1.04]"
                      />
                    </div>

                    <Seal className="absolute right-[1%] top-3 rotate-6">{`0${index + 1}`}</Seal>

                    {technique.imageNote && POLAROIDS[technique.slug] && (
                      <div className="absolute bottom-0 left-0 w-[56%] -rotate-[4deg] rounded-[3px] bg-white p-2 pb-3 shadow-[0_18px_32px_-20px_rgba(41,50,65,0.6)]">
                        <span
                          aria-hidden="true"
                          className="absolute -top-2.5 left-1/2 h-4 w-12 -translate-x-1/2 -rotate-2 bg-powder/60"
                        />
                        <div className="aspect-[4/3] overflow-hidden rounded-[2px] bg-cream">
                          <img
                            src={POLAROIDS[technique.slug]}
                            alt=""
                            aria-hidden="true"
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <p className="mt-2 px-0.5 text-[11px] leading-snug text-muted">
                          {technique.imageNote}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Copy */}
                  <div className={index % 2 === 1 ? 'lg:order-1' : ''}>
                    <p className="eyebrow flex items-center gap-2 text-sienna">
                      <span aria-hidden="true" className="h-[2px] w-6 bg-sienna" />
                      Method 0{index + 1}
                    </p>
                    <h2 className="mt-2 font-serif text-[30px] leading-[1.08] text-gunmetal sm:text-[38px]">
                      {technique.name}
                    </h2>
                    <p className="mt-3 max-w-lg text-[16px] font-semibold leading-snug text-yinmn">
                      {technique.tagline}
                    </p>
                    <div className="mt-4 max-w-xl space-y-3 text-[15px] leading-relaxed text-gunmetal/80">
                      {technique.explanation.map((paragraph) => (
                        <p key={paragraph}>{paragraph}</p>
                      ))}
                    </div>

                    <div className="mt-6 grid max-w-xl gap-6 sm:grid-cols-2">
                      <div>
                        <h3 className="border-b border-gunmetal/10 pb-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-yinmn">
                          Suitable products
                        </h3>
                        <ul className="mt-3 space-y-1.5 text-[14px] leading-relaxed text-gunmetal/80">
                          {technique.suitable.map((item) => (
                            <li key={item} className="flex gap-2">
                              <span aria-hidden="true" className="text-sienna">
                                ·
                              </span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h3 className="border-b border-gunmetal/10 pb-2 text-[12px] font-semibold uppercase tracking-[0.16em] text-yinmn">
                          Benefits
                        </h3>
                        <ul className="mt-3 space-y-1.5 text-[14px] leading-relaxed text-gunmetal/80">
                          {technique.benefits.map((item) => (
                            <li key={item} className="flex gap-2">
                              <span aria-hidden="true" className="text-sienna">
                                ✓
                              </span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="mt-6 max-w-xl">
                      <h3 className="text-[12px] font-semibold uppercase tracking-[0.16em] text-yinmn">
                        Application examples
                      </h3>
                      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {technique.applications.map((item) => (
                          <span
                            key={item}
                            className="flex h-9 items-center justify-center rounded-full border border-[#e2d7c5] bg-white/80 px-2.5 text-center text-[12.5px] leading-tight text-gunmetal/75"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>

                    <Link
                      to={`/quote?product=&service=${encodeURIComponent(technique.name)}`}
                      className="mt-7 inline-flex items-center gap-2 rounded-full bg-gunmetal px-5 py-2.5 text-[13.5px] font-semibold text-white transition-colors hover:bg-yinmn"
                    >
                      Enquire about {technique.name} <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Inside the works — dark band with curved edge */}
      <section
        id="production"
        className="relative scroll-mt-24 overflow-hidden bg-gunmetal text-white"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-80 -right-28 h-[420px] w-[560px] rounded-full bg-cream sm:-bottom-96 sm:h-[520px] sm:w-[760px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-60 -right-20 h-[300px] w-[420px] rounded-full bg-powder/25 sm:-bottom-72 sm:h-[360px] sm:w-[540px]"
        />

        <div className="container-page relative py-14 pb-32 sm:py-18 sm:pb-40">
          <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-14">
            {/* Photo pair */}
            <Reveal>
              <div className="relative mx-auto w-full max-w-[310px] sm:max-w-[370px]">
                <div className="relative ml-auto w-[88%] overflow-hidden rounded-t-[999px] rounded-b-[10px] border-[7px] border-white/90 bg-white shadow-[0_30px_60px_-30px_rgba(0,0,0,0.7)]">
                  <img
                    src="/images/factory/screen-printing.jpg"
                    alt="Automatic carousel screen printing press at Systemagic Printers"
                    loading="lazy"
                    className="aspect-[4/5] w-full object-cover"
                  />
                </div>
                <div className="absolute bottom-0 left-0 w-[54%] -rotate-[5deg] rounded-[3px] bg-white p-2 pb-3 shadow-[0_18px_36px_-18px_rgba(0,0,0,0.8)]">
                  <span
                    aria-hidden="true"
                    className="absolute -top-2.5 left-1/2 h-4 w-11 -translate-x-1/2 -rotate-2 bg-powder/70"
                  />
                  <div className="aspect-[4/3] overflow-hidden bg-cream">
                    <img
                      src="/images/factory/qc-inspection.jpg"
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
                <Seal className="absolute right-[0%] top-2 rotate-6">QC</Seal>
              </div>
            </Reveal>

            <Reveal delay={80}>
              <p className="eyebrow flex items-center gap-2 text-powder">
                <span aria-hidden="true" className="h-[2px] w-6 bg-sienna" />
                Inside the works
              </p>
              <h2 className="mt-3 max-w-2xl font-serif text-[30px] leading-[1.08] text-white sm:text-[40px]">
                Production, quality control &amp; custom branding
              </h2>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-white/65">
                Printed, checked and packed under one roof at our Mandai works, Pune.
              </p>
            </Reveal>
          </div>

          <div className="mt-10 grid gap-4 lg:grid-cols-3 lg:gap-5">
            {[
              { title: 'Production capabilities', points: PRODUCTION_POINTS },
              { title: 'Quality control', points: QC_POINTS },
              { title: 'Custom branding', points: BRANDING_POINTS },
            ].map((block, index) => (
              <Reveal key={block.title} delay={index * 60}>
                <div className="h-full rounded-2xl border border-white/15 bg-white/[0.05] p-5 sm:p-6">
                  <div className="flex items-center gap-3 border-b border-white/15 pb-4">
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sienna text-[11px] font-extrabold text-white">
                      {`0${index + 1}`}
                    </span>
                    <h3 className="font-serif text-[19px] leading-tight text-white sm:text-[21px]">
                      {block.title}
                    </h3>
                  </div>
                  <ul className="mt-4 space-y-2.5 text-[14px] leading-snug text-white/80">
                    {block.points.map((point) => (
                      <li key={point} className="flex gap-2.5">
                        <span aria-hidden="true" className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-powder" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/quote"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-cream px-6 py-3 text-[14.5px] font-semibold text-gunmetal transition-colors duration-200 hover:bg-white"
            >
              Request a custom quote <span aria-hidden="true">→</span>
            </Link>
            <Link
              to="/gallery"
              className="inline-flex items-center justify-center gap-2 rounded-full border-[1.5px] border-white/50 px-6 py-3 text-[14.5px] font-semibold text-white transition-colors duration-200 hover:bg-white hover:text-gunmetal"
            >
              See the factory gallery
            </Link>
          </div>
        </div>
      </section>

      {/* All 30 services */}
      <section id="services" className="scroll-mt-24 bg-white">
        <div className="container-page py-14 sm:py-18">
          <Reveal>
            <div className="mx-auto max-w-xl text-center">
              <p className="eyebrow text-sienna">Service directory</p>
              <h2 className="mt-2 font-serif text-[28px] leading-[1.1] text-gunmetal sm:text-[36px]">
                Explore our service categories
              </h2>
              <span aria-hidden="true" className="mx-auto mt-3 block h-[2px] w-10 rounded-full bg-sienna" />
              <p className="mt-3 text-[15px] leading-relaxed text-muted">
                Beyond the catalogue, we print and brand more corporate merchandise. Pick a category to start
                a quote.
              </p>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {SERVICE_GROUPS.map((group, index) => {
              const featured = index === 0;
              return (
                <Reveal
                  key={group.group}
                  delay={Math.min(index, 6) * 40}
                  className={featured ? 'sm:col-span-2' : ''}
                >
                  <Link
                    to={`/quote?service=${encodeURIComponent(group.group)}`}
                    className="group flex h-full min-h-[126px] flex-col justify-between gap-4 rounded-2xl border border-[#e8dfd0] bg-cream/60 p-5 transition-colors hover:border-sienna/60 hover:bg-white"
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sienna text-[10px] font-extrabold text-white"
                      >
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted/80">
                        {group.items.length} {group.items.length === 1 ? 'service' : 'services'}
                      </span>
                    </span>
                    <span className="flex items-end justify-between gap-3">
                      <span className="font-serif text-[22px] leading-tight text-gunmetal group-hover:text-sienna sm:text-[24px]">
                        {group.group}
                      </span>
                      <span
                        aria-hidden="true"
                        className="shrink-0 text-[16px] text-sienna transition-transform group-hover:translate-x-1"
                      >
                        →
                      </span>
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </div>
          <p className="mt-8 text-center text-[15px] text-muted">
            {SERVICE_GROUPS.length} categories · {ALL_SERVICES.length} services in total · Not sure which fits?
            Call{' '}
            <a href={`tel:${COMPANY.phoneMandaiRaw}`} className="font-medium text-yinmn hover:underline">
              {COMPANY.phoneMandai}
            </a>{' '}
            and our team will guide you.
          </p>
        </div>
      </section>

      {/* CTA with photo collage */}
      <section className="border-y border-[#e2d7c5] bg-cream">
        <div className="container-page py-14 sm:py-20">
          <div className="mx-auto grid max-w-4xl items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
            <Reveal>
              <p className="eyebrow flex items-center gap-2 text-sienna">
                <span aria-hidden="true" className="h-[2px] w-6 bg-sienna" />
                Start a project
              </p>
              <h2 className="mt-3 font-serif text-[30px] leading-[1.08] text-gunmetal sm:text-[40px]">
                Have a design in mind?
              </h2>
              <p className="mt-4 max-w-md text-[15px] leading-relaxed text-gunmetal/75">
                Send us your artwork and quantity. You get a digital mockup within 24–48 hours, then a quote
                with Pantone colour matching and a clear production timeline.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/quote" className={btnPrimary}>
                  Request a custom quote <span aria-hidden="true">→</span>
                </Link>
                <button type="button" onClick={() => openCatalogueOverlay()} className={btnSecondary}>
                  Explore the catalogue
                </button>
              </div>
            </Reveal>

            <Reveal delay={100}>
              <div className="relative mx-auto aspect-[4/5] w-full max-w-[320px] sm:max-w-[380px]">
                <PaperScrap className="-right-5 top-2 hidden h-[48%] w-[66%] rotate-[4deg] sm:block" />
                <div className="absolute left-0 top-0 h-[80%] w-[72%] overflow-hidden rounded-t-[999px] rounded-b-[10px] border-[7px] border-white bg-white shadow-[0_28px_50px_-30px_rgba(41,50,65,0.6)]">
                  <img
                    src="/images/prints/tee-media.jpg"
                    alt="Screen printed t-shirt at Systemagic Printers"
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="absolute bottom-0 right-0 w-[52%] rotate-[5deg] rounded-[3px] bg-white p-2 pb-3 shadow-[0_18px_32px_-18px_rgba(41,50,65,0.6)]">
                  <span
                    aria-hidden="true"
                    className="absolute -top-2.5 left-1/2 h-4 w-11 -translate-x-1/2 bg-powder/60"
                  />
                  <div className="aspect-[4/5] overflow-hidden bg-cream">
                    <img
                      src="/images/prints/umbrella.jpg"
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <p className="mt-2 text-center text-[11px] leading-snug text-muted">
                    Umbrella · Screen print
                  </p>
                </div>
                <Seal className="absolute right-[4%] top-[42%] rotate-[-8deg]">SP</Seal>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Gallery strip */}
      <section className="bg-gunmetal">
        <div className="container-page flex flex-col gap-5 py-9 lg:flex-row lg:items-center lg:justify-between">
          <Link to="/gallery" className="group shrink-0">
            <p className="eyebrow text-powder">From the gallery</p>
            <p className="mt-1 font-serif text-[24px] leading-tight text-white transition-colors group-hover:text-powder">
              Get inspired <span aria-hidden="true">→</span>
            </p>
          </Link>
          <div className="no-scrollbar flex items-center gap-3 overflow-x-auto pb-1">
            {GALLERY_THUMBS.map((src, index) => (
              <Link
                key={src}
                to="/gallery"
                aria-label="Open the factory gallery"
                className="shrink-0"
              >
                <img
                  src={src}
                  alt=""
                  loading="lazy"
                  className={`h-20 w-32 border-[3px] border-white/90 object-cover shadow-[0_12px_24px_-14px_rgba(0,0,0,0.8)] transition-transform duration-300 hover:scale-105 sm:h-24 sm:w-36 ${
                    index % 2 === 0 ? '-rotate-1' : 'rotate-1'
                  }`}
                />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
