import { useEffect, useState } from 'react';
import { PageHero } from '../components/PageHero';
import { Reveal } from '../components/Reveal';
import { GALLERY_ITEMS } from '../data/content';
import { cn } from '../lib/format';
import { usePageMeta } from '../lib/meta';

type GalleryItem = (typeof GALLERY_ITEMS)[number];

interface Turn {
  dir: 'next' | 'prev';
  from: number;
}

/** Left page of the book: category, title and description for one gallery item. */
function ContentPage({ item, number, className }: { item: GalleryItem; number: number; className?: string }) {
  return (
    <div className={cn('flex flex-col justify-between bg-cream p-6 sm:p-8 lg:p-10', className)}>
      <div className="flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.18em] text-yinmn uppercase">
          <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-sienna" />
          {item.category}
        </span>
        <span className="font-serif text-[14px] leading-none text-gunmetal/40">{String(number).padStart(2, '0')}</span>
      </div>

      <div className="pt-6">
        <span aria-hidden="true" className="block h-0.5 w-10 bg-sienna" />
        <h2 className="mt-4 font-serif text-[23px] leading-snug text-gunmetal sm:text-[26px] lg:text-[30px]">{item.title}</h2>
        <p className="mt-3 text-[14.5px] leading-relaxed text-muted sm:text-[15px]">{item.description}</p>
      </div>

      <p className="pt-6 text-[11px] font-semibold tracking-[0.2em] text-gunmetal/40 uppercase">Systemagic Printers · Pune</p>
    </div>
  );
}

/** Right page of the book: the photo for one gallery item. */
function PhotoPage({
  item,
  className,
  loading = 'lazy',
}: {
  item: GalleryItem;
  className?: string;
  loading?: 'lazy' | 'eager';
}) {
  return (
    <div className={cn('relative overflow-hidden bg-sand', className)}>
      <img
        src={item.image}
        alt={item.title}
        loading={loading}
        decoding="async"
        className="absolute inset-0 h-full w-full object-cover"
      />
    </div>
  );
}

export function Gallery() {
  usePageMeta(
    'Gallery / Our Work — Factory & Custom Creations | Systemagic Printers',
    'A glimpse into the Systemagic Printers production facility in Mandai, Shukrawar Peth, Pune: screen printing, embroidery, DTF and heat press units, quality inspection and custom merchandise.',
  );

  const total = GALLERY_ITEMS.length;
  const [index, setIndex] = useState(0);
  const [turn, setTurn] = useState<Turn | null>(null);
  const turning = turn !== null;

  const go = (step: 1 | -1) => {
    if (turning) return;
    const from = index;
    const to = (index + step + total) % total;
    setTurn({ dir: step === 1 ? 'next' : 'prev', from });
    setIndex(to);
  };

  /* Safety net: finish the turn even if the animation end event is missed (for example, in a hidden tab). */
  useEffect(() => {
    if (!turn) return;
    const timer = window.setTimeout(() => setTurn(null), 900);
    return () => window.clearTimeout(timer);
  }, [turn]);

  const current = GALLERY_ITEMS[index];
  /* During a turn the base spread shows the pages that stay visible under the leaf. */
  const leftIndex = turn ? (turn.dir === 'prev' ? index : turn.from) : index;
  const rightIndex = turn ? (turn.dir === 'next' ? index : turn.from) : index;
  const leftItem = GALLERY_ITEMS[leftIndex];
  const rightItem = GALLERY_ITEMS[rightIndex];

  return (
    <>
      <PageHero
        eyebrow="Gallery / Our work"
        title="Machinery, infrastructure & custom creations"
        intro="A glimpse into our commercial production facility in Mandai, Shukrawar Peth, Pune, and some of the custom merchandise we manufacture for corporate teams."
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Gallery' }]}
      />

      <section className="relative overflow-hidden bg-yinmn-dark">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_18%,rgba(152,193,217,0.28),transparent_62%)]"
        />

        <div className="container-page relative py-12 sm:py-16">
          <Reveal className="text-center">
            <p className="eyebrow text-powder">Inside the workshop</p>
            <h2 className="mt-2 font-serif text-[26px] tracking-[0.04em] text-white sm:text-[32px]">Our Work Journal</h2>
            <p className="mt-2 text-[13px] font-semibold tracking-[0.2em] text-white/55 uppercase" aria-live="polite">
              Page {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </p>
            <p className="sr-only" aria-live="polite">
              Page {index + 1} of {total}: {current.title}
            </p>
          </Reveal>

          <Reveal delay={100} className="mt-8 sm:mt-10">
            <div
              role="region"
              aria-roledescription="carousel"
              aria-label="Gallery book"
              onKeyDown={(event) => {
                if (event.key === 'ArrowRight') {
                  event.preventDefault();
                  go(1);
                } else if (event.key === 'ArrowLeft') {
                  event.preventDefault();
                  go(-1);
                }
              }}
            >
              <div className="relative mx-auto max-w-[980px] [perspective:2200px]">
                {/* Stacked pages that peek out from behind the open book. */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-4 -right-4 -left-4 hidden rounded-2xl bg-white/15 sm:block"
                />
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-2 -right-2 -left-2 hidden rounded-2xl bg-white/30 sm:block"
                />

                <div className="relative overflow-hidden rounded-2xl shadow-[0_32px_60px_-24px_rgba(0,0,0,0.55)]">
                  {/* Desktop spread: content on the left page, photo on the right page. */}
                  <div className="hidden min-h-[420px] md:grid md:grid-cols-2 lg:min-h-[460px]">
                    <ContentPage item={leftItem} number={leftIndex + 1} className="h-full" />
                    <PhotoPage item={rightItem} className="h-full" loading="eager" />
                  </div>

                  {/* Mobile: the same two pages stacked in one column. */}
                  <div key={index} className="fade-up md:hidden">
                    <ContentPage item={current} number={index + 1} />
                    <PhotoPage item={current} className="aspect-[4/3]" />
                  </div>

                  {/* Book spine shading. */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-1/2 z-10 hidden w-10 -translate-x-1/2 bg-gradient-to-r from-transparent via-gunmetal/15 to-transparent md:block"
                  />
                </div>

                {/* Turning leaf: lifts over the spine and reveals the next spread. */}
                {turn && (
                  <div
                    aria-hidden="true"
                    onAnimationEnd={(event) => {
                      if (event.target === event.currentTarget) setTurn(null);
                    }}
                    className={cn(
                      'absolute inset-y-0 z-30 w-1/2 [transform-style:preserve-3d]',
                      turn.dir === 'next'
                        ? 'book-leaf-next left-1/2 [transform-origin:left_center]'
                        : 'book-leaf-prev left-0 [transform-origin:right_center]',
                    )}
                  >
                    <div className="absolute inset-0 [backface-visibility:hidden]">
                      {turn.dir === 'next' ? (
                        <PhotoPage item={GALLERY_ITEMS[turn.from]} className="h-full rounded-r-2xl" loading="eager" />
                      ) : (
                        <ContentPage item={GALLERY_ITEMS[turn.from]} number={turn.from + 1} className="h-full rounded-l-2xl" />
                      )}
                    </div>
                    <div className="absolute inset-0 [backface-visibility:hidden] [transform:rotateY(180deg)]">
                      {turn.dir === 'next' ? (
                        <ContentPage item={current} number={index + 1} className="h-full rounded-l-2xl" />
                      ) : (
                        <PhotoPage item={current} className="h-full rounded-r-2xl" loading="eager" />
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-8 flex items-center justify-center gap-3 sm:mt-10 sm:gap-4">
                <button
                  type="button"
                  onClick={() => go(-1)}
                  disabled={turning}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 text-[14px] font-semibold text-white hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50 sm:h-12"
                >
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4"
                  >
                    <path d="M12.5 4.5 7 10l5.5 5.5" />
                  </svg>
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  disabled={turning}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-sienna px-5 text-[14px] font-semibold text-white hover:bg-[#d95c3e] disabled:cursor-not-allowed disabled:opacity-60 sm:h-12"
                >
                  Next page
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4"
                  >
                    <path d="M7.5 4.5 13 10l-5.5 5.5" />
                  </svg>
                </button>
              </div>
            </div>
          </Reveal>

          {/* Warm up the browser cache so the next page turns without a blank photo. */}
          <div className="hidden" aria-hidden="true">
            {GALLERY_ITEMS.map((item) => (
              <img key={item.image} src={item.image} alt="" />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
