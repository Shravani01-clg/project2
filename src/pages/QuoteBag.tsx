import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHero } from '../components/PageHero';
import { CATEGORY_BY_ID, type CategoryId } from '../data/products';
import { useQuoteBag, type BagLineView } from '../lib/bag';
import { openCatalogueOverlay } from '../lib/catalogue';
import { cn, formatINR } from '../lib/format';
import { usePageMeta } from '../lib/meta';
import { showToast } from '../lib/toast';

const CATEGORY_PANEL: Record<CategoryId, string> = {
  bags: '#f8c9a2',
  caps: '#f4c4bf',
  umbrellas: '#cbb9e6',
  apparel: '#f5b78e',
};

const PILL_DARK =
  'inline-flex items-center justify-center gap-2 rounded-full bg-gunmetal px-6 py-3 text-[14px] font-semibold text-white transition-colors duration-200 hover:bg-yinmn';
const PILL_LIGHT =
  'inline-flex items-center justify-center gap-2 rounded-full border-[1.5px] border-gunmetal/60 bg-white px-6 py-3 text-[14px] font-semibold text-gunmetal transition-colors duration-200 hover:bg-gunmetal hover:text-white';

interface BagSliderProps {
  items: BagLineView[];
  updateQty: (key: string, qty: number) => void;
  removeItem: (key: string) => void;
}

/** Horizontal product carousel for the Quote Bag. The active card sits in the centre. */
function BagSlider({ items, updateQty, removeItem }: BagSliderProps) {
  const [active, setActive] = useState(0);
  const [shift, setShift] = useState(0);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    setActive((current) => Math.min(current, Math.max(0, items.length - 1)));
  }, [items.length]);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    const measure = () => {
      const card = track.querySelector<HTMLElement>('[data-bag-card]');
      if (!card) return;
      const gap = parseFloat(window.getComputedStyle(track).columnGap) || 0;
      const center = active * (card.offsetWidth + gap) + card.offsetWidth / 2;
      setShift(viewport.clientWidth / 2 - center);
    };

    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [active, items.length]);

  return (
    <div role="region" aria-roledescription="carousel" aria-label="Products in your Quote Bag">
      <div className="relative">
        <div ref={viewportRef} className="overflow-hidden py-6 sm:py-9">
          <ul
            ref={trackRef}
            className="flex w-max gap-4 transition-transform duration-500 ease-out will-change-transform sm:gap-6"
            style={{ transform: `translate3d(${shift}px, 0, 0)` }}
          >
            {items.map((item, index) => {
              const isActive = index === active;
              const product = item.product;
              const minimum = product.moq ?? 1;
              const hasPrice = product.price != null;
              const variants = [item.colour, item.size, item.method].filter(Boolean);

              return (
                <li key={item.key} data-bag-card className="w-[236px] shrink-0 sm:w-[272px] lg:w-[296px]">
                  <article
                    aria-current={isActive ? 'true' : undefined}
                    onClick={() => {
                      if (!isActive) setActive(index);
                    }}
                    className={cn(
                      'flex h-full flex-col rounded-[1.6rem] bg-white p-2.5 transition-all duration-500 ease-out sm:rounded-[2rem] sm:p-3',
                      isActive
                        ? 'scale-100 opacity-100 shadow-[0_30px_70px_-32px_rgba(41,50,65,0.42)]'
                        : 'cursor-pointer scale-[0.9] opacity-75 shadow-[0_16px_40px_-30px_rgba(41,50,65,0.35)] hover:opacity-95',
                    )}
                  >
                    <div
                      className="relative overflow-hidden rounded-[1.25rem] sm:rounded-[1.5rem]"
                      style={{ backgroundColor: CATEGORY_PANEL[product.category] }}
                    >
                      <div className="aspect-[4/3] w-full">
                        <img
                          src={product.image}
                          alt={product.name}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-1 text-[8px] font-semibold uppercase tracking-[0.14em] text-gunmetal shadow-[0_2px_8px_rgba(41,50,65,0.1)]">
                        {CATEGORY_BY_ID[product.category].short}
                      </span>
                      <button
                        type="button"
                        aria-label={`Remove ${product.name} from your Quote Bag`}
                        onClick={(event) => {
                          event.stopPropagation();
                          removeItem(item.key);
                          showToast(`Removed ${product.name} from your Quote Bag.`, 'info');
                        }}
                        className="absolute right-2.5 top-2.5 grid h-7 w-7 place-items-center rounded-full bg-white/95 text-gunmetal shadow-[0_2px_8px_rgba(41,50,65,0.1)] transition-colors hover:bg-sienna hover:text-white"
                      >
                        <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" aria-hidden="true">
                          <path
                            d="M3.5 3.5l9 9M12.5 3.5l-9 9"
                            stroke="currentColor"
                            strokeWidth="1.7"
                            strokeLinecap="round"
                          />
                        </svg>
                      </button>
                    </div>

                    <div className="flex flex-1 flex-col px-1.5 pb-1.5 pt-3 sm:px-2.5 sm:pt-4">
                      {product.colours.length > 0 && (
                        <div className="flex items-center gap-1.5" aria-hidden="true">
                          {product.colours.slice(0, 5).map((option) => (
                            <span
                              key={option.name}
                              className={cn(
                                'h-2 w-2 rounded-full border border-black/10',
                                item.colour === option.name && 'ring-2 ring-sienna ring-offset-1',
                              )}
                              style={{ backgroundColor: option.hex }}
                            />
                          ))}
                          {item.colour && (
                            <span className="ml-1 truncate text-[15px] font-medium uppercase tracking-[0.12em] text-muted">
                              {item.colour}
                            </span>
                          )}
                        </div>
                      )}

                      <Link
                        to={`/catalogue/${product.slug}`}
                        className="mt-2 font-serif text-[18px] leading-snug text-gunmetal transition-colors hover:text-sienna sm:text-[21px]"
                      >
                        {product.name}
                      </Link>
                      <p className="mt-1.5 line-clamp-2 text-[14px] leading-relaxed text-muted">
                        {product.shortDescription}
                      </p>
                      {variants.length > 0 && (
                        <p className="mt-2 text-[15px] font-medium leading-snug text-gunmetal/75">
                          {variants.join(' · ')}
                        </p>
                      )}
                      <p className="mt-1 line-clamp-2 text-[14.5px] leading-relaxed text-muted">
                        {product.moq != null
                          ? `MOQ ${product.moq} pcs${product.moqNote ? ` (${product.moqNote})` : ''}`
                          : 'MOQ confirmed on quote'}
                      </p>

                      <div className="mt-auto pt-4">
                        <div className="border-t border-gunmetal/10 pt-3">
                          <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                            {hasPrice ? (
                              <p className="leading-none">
                                <span className="text-[18px] font-semibold tracking-tight text-gunmetal">
                                  {formatINR(product.price!)}
                                </span>
                                <span className="ml-1 text-[14.5px] text-muted">/ pc · indicative</span>
                              </p>
                            ) : (
                              <p className="text-[14.5px] font-semibold text-gunmetal">Price on request</p>
                            )}
                            {isActive && hasPrice && (
                              <p className="text-[15px] font-semibold text-sienna">
                                = {formatINR(item.lineTotal ?? 0)}
                              </p>
                            )}
                          </div>

                          {isActive ? (
                            <div className="mt-3 flex items-center justify-between gap-3">
                              <span className="text-[14px] font-semibold uppercase tracking-[0.16em] text-gunmetal/50">
                                Qty
                              </span>
                              <div className="inline-flex items-stretch overflow-hidden rounded-full border border-gunmetal/15">
                                <button
                                  type="button"
                                  aria-label={`Decrease quantity for ${product.name}`}
                                  onClick={() => updateQty(item.key, item.qty - 1)}
                                  className="w-9 text-[16px] leading-none text-gunmetal transition-colors hover:bg-cream"
                                >
                                  −
                                </button>
                                <input
                                  type="number"
                                  inputMode="numeric"
                                  aria-label={`Quantity for ${product.name}`}
                                  min={minimum}
                                  max={100000}
                                  value={item.qty}
                                  onChange={(event) => updateQty(item.key, Number(event.target.value))}
                                  className="w-14 border-x border-gunmetal/10 bg-transparent px-1 py-2 text-center text-[14px] font-semibold text-gunmetal focus:outline-none"
                                />
                                <button
                                  type="button"
                                  aria-label={`Increase quantity for ${product.name}`}
                                  onClick={() => updateQty(item.key, item.qty + 1)}
                                  className="w-9 text-[16px] leading-none text-gunmetal transition-colors hover:bg-cream"
                                >
                                  +
                                </button>
                              </div>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                setActive(index);
                              }}
                              className="mt-3 w-full rounded-full bg-cream py-2 text-[14.5px] font-semibold text-gunmetal transition-colors hover:bg-gunmetal hover:text-white"
                            >
                              Open item
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        </div>

        <button
          type="button"
          aria-label="Previous product"
          onClick={() => setActive((current) => Math.max(0, current - 1))}
          disabled={active === 0}
          className="absolute left-1 top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-gunmetal/10 bg-white text-gunmetal shadow-[0_10px_24px_-12px_rgba(41,50,65,0.45)] transition-all hover:bg-sienna hover:text-white disabled:pointer-events-none disabled:opacity-35 sm:left-3 sm:h-11 sm:w-11"
        >
          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
            <path
              d="M12 4.5 6.5 10l5.5 5.5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <button
          type="button"
          aria-label="Next product"
          onClick={() => setActive((current) => Math.min(items.length - 1, current + 1))}
          disabled={active === items.length - 1}
          className="absolute right-1 top-1/2 z-10 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-gunmetal/10 bg-white text-gunmetal shadow-[0_10px_24px_-12px_rgba(41,50,65,0.45)] transition-all hover:bg-sienna hover:text-white disabled:pointer-events-none disabled:opacity-35 sm:right-3 sm:h-11 sm:w-11"
        >
          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
            <path
              d="m8 4.5 5.5 5.5L8 15.5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      </div>

      <div className="flex items-center justify-center gap-2">
        {items.map((item, index) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setActive(index)}
            aria-label={`Show ${item.product.name}`}
            aria-pressed={index === active}
            className={cn(
              'h-2 rounded-full transition-all duration-300',
              index === active ? 'w-6 bg-sienna' : 'w-2 bg-gunmetal/20 hover:bg-gunmetal/40',
            )}
          />
        ))}
      </div>
    </div>
  );
}

export function QuoteBag() {
  usePageMeta(
    'Quote Bag — Bulk Order Enquiry | Systemagic Printers',
    'Review the products in your Quote Bag, change quantities and send a final quotation request to Systemagic Printers, Pune.',
  );

  const { items, count, subtotal, updateQty, removeItem, clearBag } = useQuoteBag();

  return (
    <>
      <PageHero
        eyebrow="Bulk order enquiry"
        title="Quote Bag"
        intro="Review the products you have selected. Prices shown are indicative starting prices from the Systemagic workbook, not a confirmed quotation. Request a final quote to confirm pricing, MOQ and delivery."
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Quote Bag' }]}
      />

      <section className="bg-white">
        <div className="container-page py-10 sm:py-12">
          {items.length === 0 ? (
            <div className="mx-auto max-w-xl rounded-[2rem] bg-[#f6f1e7] px-6 py-12 text-center sm:px-10 sm:py-14">
              <h2 className="font-serif text-[24px] text-gunmetal sm:text-[28px]">Your Quote Bag is empty.</h2>
              <p className="mt-2 text-[14.5px] leading-relaxed text-muted">
                Add products at their MOQ from the catalogue. For products marked “Price on request”, use
                “Request Quote” on the product card instead.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button type="button" onClick={() => openCatalogueOverlay()} className={PILL_DARK}>
                  Browse the catalogue
                </button>
                <Link to="/quote" className={PILL_LIGHT}>
                  Send a general enquiry
                </Link>
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <p className="eyebrow text-sienna">In your quote bag</p>
                  <h2 className="mt-1.5 font-serif text-[26px] leading-tight text-gunmetal sm:text-[32px]">
                    {items.length} product{items.length === 1 ? '' : 's'} · {count} unit{count === 1 ? '' : 's'}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    clearBag();
                    showToast('Quote Bag cleared.', 'info');
                  }}
                  className="rounded-full border border-gunmetal/15 px-4 py-2 text-[14.5px] font-medium text-muted transition-colors hover:border-sienna hover:text-sienna"
                >
                  Clear bag
                </button>
              </div>

              {/* Slider panel */}
              <div className="mt-5 rounded-[1.9rem] bg-[#f6f1e7] px-1 pb-6 pt-2 sm:rounded-[2.5rem] sm:px-4 sm:pb-8">
                <div className="px-4 pt-4 text-center sm:pt-5">
                  <p className="eyebrow text-gunmetal/45">Slide to review</p>
                  <p className="mt-1 font-serif text-[17px] italic text-gunmetal/70">
                    Your branded picks, ready for a quote
                  </p>
                </div>
                <BagSlider items={items} updateQty={updateQty} removeItem={removeItem} />
              </div>

              <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px] lg:gap-8">
                <div className="space-y-4">
                  <div className="rounded-[1.5rem] border border-gunmetal/10 bg-white p-5">
                    <h3 className="font-serif text-[18px] text-gunmetal">Good to know</h3>
                    <p className="mt-2 text-[15px] leading-relaxed text-muted">
                      Quantities cannot go below the verified MOQ. MOQ values marked “subject to verification” are
                      checked by our sales desk before the quotation is issued.
                    </p>
                  </div>
                  <div className="rounded-[1.5rem] bg-cream/70 p-5 text-[15px] leading-relaxed text-muted">
                    Need help with artwork or specifications? Call our Pune sales desk at{' '}
                    <a
                      href="tel:+919822121283"
                      className="font-medium text-gunmetal underline decoration-sienna decoration-2 underline-offset-2 transition-colors hover:text-sienna"
                    >
                      +91-9822121283
                    </a>
                    .
                  </div>
                </div>

                {/* Summary */}
                <aside className="lg:sticky lg:top-24 lg:self-start">
                  <div className="rounded-[1.75rem] bg-gunmetal p-6 text-white">
                    <p className="eyebrow text-white/50">Indicative summary</p>
                    <dl className="mt-4 space-y-2.5 text-[14.5px]">
                      <div className="flex items-center justify-between gap-3">
                        <dt className="text-white/65">Total units</dt>
                        <dd className="font-medium">{count}</dd>
                      </div>
                      <div className="flex items-center justify-between gap-3 border-t border-white/10 pt-3">
                        <dt className="text-white/65">Indicative subtotal</dt>
                        <dd className="font-serif text-[24px] leading-none">{formatINR(subtotal)}</dd>
                      </div>
                    </dl>
                    <p className="mt-3 text-[14.5px] leading-relaxed text-white/55">
                      Indicative only. Prices are starting prices per piece and exclude GST and delivery. Your final
                      quotation confirms pricing, MOQ, artwork proof, production time and delivery.
                    </p>
                    <Link
                      to="/quote"
                      className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-sienna px-5 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-white hover:text-gunmetal"
                    >
                      Request Final Quote
                      <span aria-hidden="true">→</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => openCatalogueOverlay()}
                      className="mt-3 block w-full text-center text-[15px] font-medium text-white/65 transition-colors hover:text-white"
                    >
                      Continue browsing catalogue
                    </button>
                  </div>
                </aside>
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
