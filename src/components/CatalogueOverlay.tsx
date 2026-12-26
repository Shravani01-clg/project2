import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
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

/** Line icons for the printing service cards. */
function ServiceIcon({ slug, className }: { slug: string; className?: string }) {
  const icons: Record<string, ReactNode> = {
    'bottle-printing-services': (
      <>
        <path d="M10 3h4v3l1.5 2.2c.3.5.5 1 .5 1.6V20a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V9.8c0-.6.2-1.1.5-1.6L10 6V3Z" />
        <path d="M8 11.5h8M8 16h8" />
      </>
    ),
    'mug-printing-services': (
      <>
        <path d="M4 7h12v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7Z" />
        <path d="M16 9.5h1.5a2.5 2.5 0 0 1 0 5H16" />
        <path d="M7.5 3.5V5M11 3.5V5M14.5 3.5V5" />
      </>
    ),
    'badge-printing-services': (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <circle cx="8.5" cy="10.5" r="1.6" />
        <path d="M5.7 15.8c.5-1.1 1.5-1.7 2.8-1.7s2.3.6 2.8 1.7M13.5 9.5h4.5M13.5 12.5h4.5M13.5 15.5h3" />
      </>
    ),
    'diary-printing-services': (
      <>
        <path d="M5 4.5A1.5 1.5 0 0 1 6.5 3H19v16.5H6.5A1.5 1.5 0 0 1 5 18V4.5Z" />
        <path d="M5 6.5h14M8.5 3v16.5M11.5 8.5h4.5M11.5 12h3.5" />
      </>
    ),
    'pen-printing-services': (
      <>
        <path d="m4 20 1.2-4.2L16.8 4.2a1.8 1.8 0 0 1 2.6 0l.4.4a1.8 1.8 0 0 1 0 2.6L8.2 18.8 4 20Z" />
        <path d="m14.5 6.5 3 3M5.2 15.8l3 3" />
      </>
    ),
    'mouse-pad-printing-services': (
      <>
        <rect x="3.5" y="4" width="17" height="16" rx="2.5" />
        <path d="M12 4.5v6M10 7.5h.01M14 7.5h.01" />
      </>
    ),
    'id-card-printing-services': (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <circle cx="8.5" cy="10.5" r="1.8" />
        <path d="M5.5 15.5c.6-1.3 1.7-2 3-2s2.4.7 3 2M14 9.5h4M14 12.5h4M14 15.5h2.5" />
      </>
    ),
    'lanyard-printing-services': (
      <>
        <path d="M8 3.5 12 9l4-5.5M9.5 3.5h5" />
        <rect x="7.5" y="9" width="9" height="11.5" rx="1.5" />
        <path d="M10.5 12.5h3M10.5 15.5h3" />
      </>
    ),
    'corporate-gifting-services': (
      <>
        <rect x="3.5" y="8" width="17" height="4" rx="1" />
        <path d="M5 12v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7M12 8v12" />
        <path d="M12 8c-2 0-4.5-.5-4.5-2.5S10.5 4 12 8Zm0 0c2 0 4.5-.5 4.5-2.5S13.5 4 12 8Z" />
      </>
    ),
    'laptop-bags-printing-services': (
      <>
        <rect x="3" y="7" width="18" height="12" rx="2" />
        <path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 12.5h18" />
      </>
    ),
    'backpack-printing-services': (
      <>
        <path d="M7 9.5a5 5 0 0 1 10 0V19a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 7 19V9.5Z" />
        <path d="M9 9.5V7a3 3 0 0 1 6 0v2.5M9.5 20.5v-4.5h5v4.5M9.5 3.5c0 1 1 1.5 2.5 1.5s2.5-.5 2.5-1.5" />
      </>
    ),
    'custom-t-shirt-printing': (
      <path d="M8.5 4 4 6.5l1.8 3.7L8 9.1V20h8V9.1l2.2 1.1L20 6.5 15.5 4a3.5 3.5 0 0 1-7 0Z" />
    ),
    'custom-merchandise-items': (
      <>
        <path d="m11 3 1.8 4.7L17.5 9.5l-4.7 1.8L11 16l-1.8-4.7L4.5 9.5l4.7-1.8L11 3Z" />
        <path d="m18 15 .9 2.1L21 18l-2.1.9L18 21l-.9-2.1L15 18l2.1-.9L18 15Z" />
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {icons[slug] ?? <path d="m11 3 1.8 4.7L17.5 9.5l-4.7 1.8L11 16l-1.8-4.7L4.5 9.5l4.7-1.8L11 3Z" />}
    </svg>
  );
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

              {/* Printing Services */}
              {showServices && (
                <section
                  id="printing-services"
                  className="catalogue-rise rounded-[1.75rem] bg-white p-4 sm:rounded-[2.5rem] sm:p-6 lg:p-8"
                  style={{ animationDelay: `${110 + sections.length * 70}ms` }}
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <p className="flex items-center gap-2.5">
                        <span className="font-serif text-[21px] italic leading-none text-sienna sm:text-[24px]">
                          Printing services
                        </span>
                        <span aria-hidden="true" className="h-px w-8 bg-sienna/50" />
                        <span className="text-[14.5px] font-semibold uppercase tracking-[0.2em] text-gunmetal/40">
                          05
                        </span>
                      </p>
                      <h2 className="mt-2.5 font-serif text-[30px] font-medium uppercase leading-[0.98] tracking-[-0.01em] text-gunmetal sm:text-[38px] lg:text-[42px]">
                        Printing Services
                        <span className="block text-gunmetal/30">In Pune</span>
                      </h2>
                      <p className="mt-3.5 max-w-[56ch] text-[14.5px] leading-relaxed text-gunmetal/70 sm:text-[15px]">
                        Beyond the 17 catalogue products, we print and brand corporate gifts and promotional items.
                        Choose a service to request a quote.
                      </p>
                    </div>
                    <Link
                      to="/catalogue?category=services"
                      onClick={onClose}
                      className="inline-flex shrink-0 items-center gap-1.5 text-[14px] font-semibold text-gunmetal underline decoration-sienna decoration-2 underline-offset-4 transition-colors hover:text-sienna"
                    >
                      View all {PRINTING_SERVICES.length} services in full catalogue
                    </Link>
                  </div>

                  <div className="mt-6 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                    {matchingServices.map((service) => {
                      const href =
                        service.kind === 'product' && service.relatedProduct
                          ? `/catalogue/${service.relatedProduct}`
                          : `/quote?service=${encodeURIComponent(service.slug)}`;
                      return (
                        <Link
                          key={service.slug}
                          to={href}
                          onClick={onClose}
                          className="group/service flex h-full flex-col rounded-2xl border border-gunmetal/10 bg-[#faf7f1] p-4 transition-all duration-300 hover:-translate-y-1 hover:border-sienna/40 hover:bg-white hover:shadow-[0_16px_34px_-20px_rgba(41,50,65,0.35)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-sienna ring-1 ring-gunmetal/10 transition-colors group-hover/service:bg-sienna group-hover/service:text-white">
                              <ServiceIcon slug={service.slug} className="h-5 w-5" />
                            </span>
                            <span className="text-right text-[12.5px] font-semibold uppercase tracking-[0.16em] text-gunmetal/40">
                              {service.category}
                            </span>
                          </div>
                          <h3 className="mt-3 font-serif text-[19px] leading-snug text-gunmetal transition-colors group-hover/service:text-sienna">
                            {service.name}
                          </h3>
                          <p className="mt-1.5 line-clamp-2 text-[14px] leading-relaxed text-muted">
                            {service.description}
                          </p>
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {service.methods.slice(0, 3).map((method) => (
                              <span
                                key={method}
                                className="rounded-md border border-gunmetal/10 bg-white px-2 py-1 text-[12.5px] font-medium leading-none text-gunmetal/70"
                              >
                                {method}
                              </span>
                            ))}
                          </div>
                          <span className="mt-auto inline-flex items-center gap-1.5 pt-3.5 text-[13.5px] font-semibold text-sienna">
                            {service.kind === 'product' ? 'View product' : 'Request a quote'}
                            <span
                              aria-hidden="true"
                              className="transition-transform duration-200 group-hover/service:translate-x-1"
                            >
                              →
                            </span>
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </section>
              )}

              <div
                className="catalogue-rise flex flex-col items-start justify-between gap-4 rounded-[1.75rem] bg-[#1f2c3f] px-6 py-6 text-white sm:flex-row sm:items-center sm:rounded-[2rem] sm:px-9 sm:py-7"
                style={{ animationDelay: `${110 + (sections.length + (showServices ? 1 : 0)) * 70}ms` }}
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
