import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CATEGORIES,
  PRINTING_SERVICES,
  PRODUCTS,
  type CategoryId,
  type Product,
} from '../data/products';
import { cn } from '../lib/format';

type FilterId = 'all' | CategoryId | 'services';

/** Time in ms the close animation runs before the overlay unmounts. Must match the CSS. */
const CLOSE_MS = 240;

interface CatalogueOverlayProps {
  open: boolean;
  initialFilter?: FilterId;
  /** Words typed in the header search, applied to the product list on open. */
  initialQuery?: string;
  onClose: () => void;
}

interface SectionTheme {
  panel: string;
  tagline: string;
  title: string;
  subtitle: string;
  image: string;
}

const SECTION_THEMES: Record<CategoryId, SectionTheme> = {
  bags: {
    panel: '#f8c9a2',
    tagline: 'Carry your brand',
    title: 'Backpacks',
    subtitle: '& Corporate Bags',
    image: '/images/products/backpacks.jpg',
  },
  caps: {
    panel: '#f4c4bf',
    tagline: 'Wear the logo',
    title: 'Corporate Caps',
    subtitle: '& Headwear',
    image: '/images/products/corporate-promotional-caps.jpg',
  },
  umbrellas: {
    panel: '#cbb9e6',
    tagline: 'Own the monsoon',
    title: 'Promotional',
    subtitle: 'Umbrellas',
    image: '/images/products/corporate-promotional-umbrellas.jpg',
  },
  apparel: {
    panel: '#f5b78e',
    tagline: 'Dress the team',
    title: 'Corporate Apparel',
    subtitle: '& T-Shirts',
    image: '/images/products/customized-polo-t-shirts.jpg',
  },
};

/** Soft panel colours behind each printing service photo, in the same rotation as the product sections. */
const SERVICE_PANELS = ['#f8c9a2', '#f4c4bf', '#cbb9e6', '#f5b78e'];

const FILTERS: { id: FilterId; label: string; count: number }[] = [
  { id: 'all', label: 'All', count: PRODUCTS.length },
  ...CATEGORIES.map((category) => ({
    id: category.id as FilterId,
    label: category.short,
    count: PRODUCTS.filter((product) => product.category === category.id).length,
  })),
  { id: 'services', label: 'Print Services', count: PRINTING_SERVICES.length },
];

function matchesQuery(product: Product, query: string) {
  if (!query) return true;
  return [
    product.name,
    product.shortDescription,
    product.categoryLabel,
    product.specLine ?? '',
    ...product.keywords,
    ...product.methods,
  ]
    .join(' ')
    .toLowerCase()
    .includes(query);
}

function serviceMatchesQuery(
  service: (typeof PRINTING_SERVICES)[number],
  query: string,
) {
  if (!query) return true;
  return [service.name, service.description, service.category, ...service.methods]
    .join(' ')
    .toLowerCase()
    .includes(query);
}

/** Full-screen catalogue. Opens from the "Catalogue" button in the header. */
export function CatalogueOverlay({ open, initialFilter = 'all', initialQuery = '', onClose }: CatalogueOverlayProps) {
  const [filter, setFilter] = useState<FilterId>(initialFilter);
  const [query, setQuery] = useState(initialQuery);
  /* Keep the overlay mounted for a moment after close so it can animate out. */
  const [rendered, setRendered] = useState(open);
  const [closing, setClosing] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) {
      setRendered(true);
      setClosing(false);
      return;
    }
    if (!rendered) return;
    setClosing(true);
    const timer = window.setTimeout(() => {
      setRendered(false);
      setClosing(false);
    }, CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, [open, rendered]);

  useEffect(() => {
    if (!open) return;
    setFilter(initialFilter);
    setQuery(initialQuery.trim().toLowerCase());
  }, [open, initialFilter, initialQuery]);

  useEffect(() => {
    if (!rendered) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [rendered]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    closeRef.current?.focus();
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const sections = useMemo(() => {
    if (!rendered || filter === 'services') return [];
    const q = query.trim().toLowerCase();
    return CATEGORIES.filter((category) => filter === 'all' || category.id === filter)
      .map((category) => ({
        category,
        items: PRODUCTS.filter((product) => product.category === category.id && matchesQuery(product, q)),
      }))
      .filter((section) => section.items.length > 0);
  }, [rendered, filter, query]);

  const matchingServices = useMemo(() => {
    if (!rendered) return [];
    if (filter !== 'all' && filter !== 'services') return [];
    const q = query.trim().toLowerCase();
    return PRINTING_SERVICES.filter((service) => serviceMatchesQuery(service, q));
  }, [rendered, filter, query]);

  if (!rendered) return null;

  const shownCount = sections.reduce((total, section) => total + section.items.length, 0);
  const activeFilterLabel =
    filter === 'all' || filter === 'services'
      ? null
      : CATEGORIES.find((category) => category.id === filter)?.short ?? null;
  const showServices = matchingServices.length > 0 && (filter === 'all' || filter === 'services');
  const hasResults = sections.length > 0 || showServices;

  const searchBox = (inputId: string, className?: string) => (
    <div className={cn('relative', className)}>
      <label htmlFor={inputId} className="sr-only">
        Search the catalogue
      </label>
      <svg
        viewBox="0 0 20 20"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gunmetal/45"
      >
        <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.5" />
        <path d="m13.2 13.2 3.3 3.3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <input
        id={inputId}
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search products or services..."
        className="w-full rounded-full border border-gunmetal/15 bg-white py-2 pl-10 pr-4 text-[14px] text-gunmetal placeholder:text-muted/60 transition-colors focus:border-sienna focus:outline-none"
      />
    </div>
  );

  return (
    <div
      id="catalogue-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Systemagic Printers catalogue"
      className={cn(
        'catalogue-overlay fixed inset-0 z-[70] flex flex-col bg-[#f6f1e7] text-gunmetal',
        closing && 'is-closing',
      )}
    >
      {/* Sticky top bar with filters */}
      <div className="catalogue-bar shrink-0 border-b border-gunmetal/10 bg-[#f6f1e7]/95 backdrop-blur">
        <div className="mx-auto max-w-[1280px] px-4 py-3 sm:px-8 sm:py-4">
          <div className="flex items-center justify-between gap-4">
            <p className="flex items-baseline gap-2.5">
              <span className="font-serif text-[20px] leading-none text-gunmetal sm:text-[23px]">Catalogue</span>
              <span className="hidden text-[15px] font-semibold uppercase tracking-[0.22em] text-gunmetal/45 sm:inline">
                Systemagic Printers
              </span>
            </p>
            <div className="flex items-center gap-3">
              {searchBox('catalogue-overlay-search', 'hidden w-[240px] sm:block')}
              <button
                ref={closeRef}
                type="button"
                onClick={onClose}
                aria-label="Close catalogue"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sienna text-white transition-colors hover:bg-[#d95c3e]"
              >
                <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
                  <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          </div>

          <div className="no-scrollbar -mx-1 mt-3 flex items-center gap-2 overflow-x-auto px-1 pb-0.5">
            {FILTERS.map((option) => {
              const selected = filter === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setFilter(option.id)}
                  aria-pressed={selected}
                  className={cn(
                    'inline-flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[15px] font-medium transition-colors',
                    selected
                      ? 'bg-sienna text-white'
                      : 'border border-gunmetal/15 bg-white/70 text-gunmetal/70 hover:border-sienna hover:text-gunmetal',
                  )}
                >
                  {option.label}
                  <span className={cn('text-[14.5px] tabular-nums', selected ? 'text-white/80' : 'text-gunmetal/40')}>
                    {option.count}
                  </span>
                </button>
              );
            })}
          </div>

          {searchBox('catalogue-overlay-search-mobile', 'mt-2.5 sm:hidden')}
        </div>
      </div>

      {/* Scrollable sections */}
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-8 sm:py-10">
          <p className="text-[15px] text-muted">
            {filter === 'services' ? (
              <>
                Showing <span className="font-semibold text-gunmetal tabular-nums">{matchingServices.length}</span> of{' '}
                {PRINTING_SERVICES.length} printing services. Service prices are quotes only.
              </>
            ) : filter === 'all' ? (
              <>
                Showing <span className="font-semibold text-gunmetal tabular-nums">{shownCount}</span> of{' '}
                {PRODUCTS.length} products and{' '}
                <span className="font-semibold text-gunmetal tabular-nums">{matchingServices.length}</span> of{' '}
                {PRINTING_SERVICES.length} printing services. Prices are indicative starting prices per piece and
                exclude GST. Service prices are quotes only.
              </>
            ) : (
              <>
                Showing <span className="font-semibold text-gunmetal tabular-nums">{shownCount}</span> of{' '}
                {PRODUCTS.length} products
                {activeFilterLabel ? ` in ${activeFilterLabel}` : ''}. Prices are indicative starting prices per piece
                and exclude GST.
              </>
            )}
          </p>

          {hasResults ? (
            <div className="mt-5 space-y-5 sm:mt-6 sm:space-y-7">
              {sections.map(({ category, items }, index) => {
                const theme = SECTION_THEMES[category.id];
                const sectionNumber = CATEGORIES.findIndex((item) => item.id === category.id) + 1;
                const imageFirst = sectionNumber % 2 === 1;
                return (
                  <section
                    key={category.id}
                    className="catalogue-rise grid items-center gap-6 rounded-[1.75rem] bg-white p-3.5 sm:gap-8 sm:rounded-[2.5rem] sm:p-6 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12 lg:p-8"
                    style={{ animationDelay: `${110 + index * 70}ms` }}
                  >
                    <div className={cn('relative', imageFirst ? 'lg:order-1' : 'lg:order-2')}>
                      <div
                        className="relative aspect-[4/3] overflow-hidden rounded-[1.5rem] rounded-tr-[4.5rem] rounded-bl-[4.5rem] sm:aspect-[16/11] sm:rounded-[2rem] sm:rounded-tr-[6.5rem] sm:rounded-bl-[6.5rem]"
                        style={{ backgroundColor: theme.panel }}
                      >
                        <img
                          src={theme.image}
                          alt={category.label}
                          loading="lazy"
                          className="h-full w-full object-cover object-center transition-transform duration-700 ease-out hover:scale-[1.03] motion-reduce:transition-none"
                        />
                      </div>
                      <div
                        aria-hidden="true"
                        className="absolute -bottom-2 right-3 flex h-16 w-16 -rotate-6 flex-col items-center justify-center rounded-full bg-sienna text-white shadow-[0_10px_24px_-10px_rgba(238,108,77,0.9)] sm:right-5 sm:h-[74px] sm:w-[74px]"
                      >
                        <span className="font-serif text-[22px] leading-none">{String(items.length).padStart(2, '0')}</span>
                        <span className="mt-0.5 text-[8px] font-semibold uppercase tracking-[0.16em]">
                          {items.length === 1 ? 'item' : 'items'}
                        </span>
                      </div>
                    </div>

                    <div className={cn('pb-1', imageFirst ? 'lg:order-2' : 'lg:order-1')}>
                      <p className="flex items-center gap-2.5">
                        <span className="font-serif text-[21px] italic leading-none text-sienna sm:text-[24px]">
                          {theme.tagline}
                        </span>
                        <span aria-hidden="true" className="h-px w-8 bg-sienna/50" />
                        <span className="text-[14.5px] font-semibold uppercase tracking-[0.2em] text-gunmetal/40">
                          0{sectionNumber}
                        </span>
                      </p>
                      <h2 className="mt-2.5 font-serif text-[30px] font-medium uppercase leading-[0.98] tracking-[-0.01em] text-gunmetal sm:text-[38px] lg:text-[42px]">
                        {theme.title}
                        <span className="block text-gunmetal/30">{theme.subtitle}</span>
                      </h2>
                      <p className="mt-3.5 max-w-[46ch] text-[14.5px] leading-relaxed text-gunmetal/70 sm:text-[15px]">
                        {category.description}
                      </p>

                      <ul className="mt-5 divide-y divide-gunmetal/10 border-t border-gunmetal/10">
                        {items.map((product) => (
                          <li key={product.slug}>
                            <Link
                              to={`/catalogue/${product.slug}`}
                              onClick={onClose}
                              className="group/item flex items-center justify-between gap-4 py-2.5"
                            >
                              <span className="min-w-0">
                                <span className="block text-[15px] font-medium text-gunmetal transition-colors group-hover/item:text-sienna">
                                  {product.name}
                                </span>
                                <span className="mt-0.5 block text-[14.5px] text-muted">
                                  {product.price !== null
                                    ? `From ₹${product.price} / pc · MOQ ${product.moq}`
                                    : 'Price on request · MOQ on quote'}
                                </span>
                              </span>
                              <span
                                aria-hidden="true"
                                className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-gunmetal/15 text-[15px] text-gunmetal/55 transition-colors group-hover/item:border-sienna group-hover/item:bg-sienna group-hover/item:text-white"
                              >
                                →
                              </span>
                            </Link>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                        <Link
                          to={`/catalogue?category=${category.id}`}
                          onClick={onClose}
                          className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-gunmetal underline decoration-sienna decoration-2 underline-offset-4 transition-colors hover:text-sienna"
                        >
                          View {category.short.toLowerCase()} in full catalogue
                        </Link>
                        <Link
                          to="/quote"
                          onClick={onClose}
                          className="text-[14px] font-medium text-muted transition-colors hover:text-sienna"
                        >
                          Request bulk pricing →
                        </Link>
                      </div>
                    </div>
                  </section>
                );
              })}

              {/* Printing Services: one full section per service, like the product category sections. */}
              {showServices &&
                matchingServices.map((service, index) => {
                  const sectionNumber =
                    CATEGORIES.length + PRINTING_SERVICES.findIndex((item) => item.slug === service.slug) + 1;
                  const imageFirst = sectionNumber % 2 === 1;
                  const words = service.name.split(' ');
                  const tail = words.length > 1 ? words[words.length - 1] : '';
                  const main = words.length > 1 ? words.slice(0, -1).join(' ') : service.name;
                  const href =
                    service.kind === 'product' && service.relatedProduct
                      ? `/catalogue/${service.relatedProduct}`
                      : `/quote?service=${encodeURIComponent(service.slug)}`;
                  return (
                    <section
                      key={service.slug}
                      className="catalogue-rise grid items-center gap-6 rounded-[1.75rem] bg-white p-3.5 sm:gap-8 sm:rounded-[2.5rem] sm:p-6 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12 lg:p-8"
                      style={{ animationDelay: `${110 + (sections.length + index) * 55}ms` }}
                    >
                      <div className={cn('relative', imageFirst ? 'lg:order-1' : 'lg:order-2')}>
                        <div
                          className="relative aspect-[4/3] overflow-hidden rounded-[1.5rem] rounded-tr-[4.5rem] rounded-bl-[4.5rem] sm:aspect-[16/11] sm:rounded-[2rem] sm:rounded-tr-[6.5rem] sm:rounded-bl-[6.5rem]"
                          style={{ backgroundColor: SERVICE_PANELS[index % SERVICE_PANELS.length] }}
                        >
                          <img
                            src={service.icon}
                            alt={service.name}
                            loading="lazy"
                            className="h-full w-full object-cover object-center transition-transform duration-700 ease-out hover:scale-[1.03] motion-reduce:transition-none"
                          />
                        </div>
                        <div
                          aria-hidden="true"
                          className="absolute -bottom-2 right-3 flex h-16 w-16 -rotate-6 flex-col items-center justify-center rounded-full bg-sienna text-white shadow-[0_10px_24px_-10px_rgba(238,108,77,0.9)] sm:right-5 sm:h-[74px] sm:w-[74px]"
                        >
                          <span className="font-serif text-[22px] leading-none">
                            {String(sectionNumber).padStart(2, '0')}
                          </span>
                          <span className="mt-0.5 text-[8px] font-semibold uppercase tracking-[0.16em]">service</span>
                        </div>
                      </div>

                      <div className={cn('pb-1', imageFirst ? 'lg:order-2' : 'lg:order-1')}>
                        <p className="flex items-center gap-2.5">
                          <span className="font-serif text-[21px] italic leading-none text-sienna sm:text-[24px]">
                            {service.category}
                          </span>
                          <span aria-hidden="true" className="h-px w-8 bg-sienna/50" />
                          <span className="text-[14.5px] font-semibold uppercase tracking-[0.2em] text-gunmetal/40">
                            {String(sectionNumber).padStart(2, '0')}
                          </span>
                        </p>
                        <h2 className="mt-2.5 font-serif text-[30px] font-medium uppercase leading-[0.98] tracking-[-0.01em] text-gunmetal sm:text-[38px] lg:text-[42px]">
                          {main}
                          {tail && <span className="block text-gunmetal/30">{tail}</span>}
                        </h2>
                        <p className="mt-3.5 max-w-[46ch] text-[14.5px] leading-relaxed text-gunmetal/70 sm:text-[15px]">
                          {service.description}
                        </p>

                        <p className="mt-5 text-[14px] font-semibold uppercase tracking-[0.16em] text-gunmetal/45">
                          Printing methods
                        </p>
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {service.methods.map((method) => (
                            <span
                              key={method}
                              className="rounded-md border border-gunmetal/10 bg-[#faf7f1] px-2.5 py-1.5 text-[13.5px] font-medium leading-none text-gunmetal/75"
                            >
                              {method}
                            </span>
                          ))}
                        </div>

                        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
                          <Link
                            to={href}
                            onClick={onClose}
                            className="inline-flex items-center gap-1.5 rounded-full bg-sienna px-4 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#d95c3e]"
                          >
                            {service.kind === 'product' ? 'View product' : 'Request a quote for this service'}
                            <span aria-hidden="true">→</span>
                          </Link>
                          <Link
                            to="/catalogue?category=services"
                            onClick={onClose}
                            className="text-[14px] font-medium text-muted transition-colors hover:text-sienna"
                          >
                            All printing services →
                          </Link>
                        </div>
                      </div>
                    </section>
                  );
                })}

              <div
                className="catalogue-rise flex flex-col items-start justify-between gap-4 rounded-[1.75rem] bg-[#1f2c3f] px-6 py-6 text-white sm:flex-row sm:items-center sm:rounded-[2rem] sm:px-9 sm:py-7"
                style={{
                  animationDelay: `${110 + (sections.length + (showServices ? matchingServices.length : 0)) * 55}ms`,
                }}
              >
                <div>
                  <p className="font-serif text-[22px] leading-tight sm:text-[26px]">
                    Need a custom item or a bulk quote?
                  </p>
                  <p className="mt-1.5 max-w-xl text-[14px] leading-relaxed text-white/65">
                    We also print bottles, mugs, diaries, pens, mouse pads and lanyards. Share your logo and quantity.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <Link
                    to="/quote"
                    onClick={onClose}
                    className="inline-flex items-center justify-center rounded-full bg-sienna px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-white hover:text-gunmetal"
                  >
                    Request a Quote
                  </Link>
                  <Link
                    to="/catalogue"
                    onClick={onClose}
                    className="inline-flex items-center justify-center rounded-full border border-white/30 px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-white/10"
                  >
                    Open catalogue page
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="mt-6 rounded-[2rem] bg-white px-6 py-14 text-center">
              <p className="font-serif text-[24px] text-gunmetal">
                {filter === 'services'
                  ? 'No printing services match your search.'
                  : 'No products match your search.'}
              </p>
              <p className="mt-2 text-[14.5px] text-muted">
                {filter === 'services'
                  ? `Try a different word, or clear the filter to see all ${PRINTING_SERVICES.length} printing services.`
                  : `Try a different word, or clear the filter to see all ${PRODUCTS.length} products.`}
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setFilter('all');
                }}
                className="mt-5 rounded-full bg-sienna px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-[#d95c3e]"
              >
                Clear search &amp; filter
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
