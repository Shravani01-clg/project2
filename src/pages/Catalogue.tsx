import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PageHero } from '../components/PageHero';
import { ProductCard } from '../components/ProductCard';
import { Reveal } from '../components/Reveal';
import {
  CATEGORIES,
  CATEGORY_BY_ID,
  HOME_TABS,
  PRODUCTS,
  PRINTING_SERVICES,
  type CategoryId,
  type PrintingService,
  type Product,
} from '../data/products';
import { cn } from '../lib/format';
import { usePageMeta } from '../lib/meta';

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'moq-asc' | 'name';
type CategoryParam = 'all' | CategoryId | 'services';

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'featured', label: 'Featured order' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'moq-asc', label: 'Lowest MOQ first' },
  { value: 'name', label: 'Name: A to Z' },
];

const VALID_CATEGORIES: CategoryId[] = ['apparel', 'caps', 'umbrellas', 'bags'];
const VALID_CATEGORY_PARAMS: string[] = ['all', ...VALID_CATEGORIES, 'services'];

interface ServiceLike {
  name: string;
  description: string;
  category: string;
  methods: string[];
}

function itemText(item: Product | PrintingService): string {
  const service = item as unknown as ServiceLike;
  return [
    service.name,
    "shortDescription" in item ? item.shortDescription : service.description,
    "categoryLabel" in item ? item.categoryLabel : service.category,
    "specLine" in item ? item.specLine ?? "" : "",
    "keywords" in item ? item.keywords : [],
    ...service.methods,
  ]
    .join(" ")
    .toLowerCase();
}

function matchesQuery(item: Product | PrintingService, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return itemText(item).includes(q);
}

function sortItems<T extends { name: string; price?: number | null; moq?: number | null }>(
  list: T[],
  sort: SortKey,
): T[] {
  const copy = [...list];
  switch (sort) {
    case "price-asc":
      return copy.sort(
        (a, b) =>
          (a.price ?? Number.POSITIVE_INFINITY) - (b.price ?? Number.POSITIVE_INFINITY),
      );
    case "price-desc":
      return copy.sort((a, b) => (b.price ?? -1) - (a.price ?? -1));
    case "moq-asc":
      return copy.sort((a, b) => (a.moq ?? Number.POSITIVE_INFINITY) - (b.moq ?? Number.POSITIVE_INFINITY));
    case "name":
      return copy.sort((a, b) => a.name.localeCompare(b.name));
    default:
      return copy;
  }
}

function ServiceCard({ service, index }: { service: PrintingService; index: number }) {
  const isProduct = service.kind === 'product';
  const href = isProduct ? `/catalogue/${service.relatedProduct}` : `/quote?service=${encodeURIComponent(service.slug)}`;

  return (
    <Reveal key={service.slug} delay={(index % 3) * 60} className="h-full">
      <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-white shadow-[0_2px_12px_rgba(41,50,65,0.04)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_44px_rgba(41,50,65,0.12)]">
        <Link
          to={href}
          className="relative block overflow-hidden bg-cream"
          aria-label={`${isProduct ? 'View' : 'Request a quote for'} ${service.name}`}
        >
          <div className="aspect-[4/3] w-full overflow-hidden">
            <img
              src={service.icon}
              alt=""
              loading="lazy"
              aria-hidden="true"
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            />
          </div>
          <span className="absolute left-2.5 top-2.5 rounded bg-white/95 px-2 py-1 text-[15px] font-semibold uppercase tracking-[0.08em] text-yinmn shadow-[0_1px_4px_rgba(41,50,65,0.08)] sm:left-3 sm:top-3 sm:text-[14px]">
            {isProduct ? 'Catalogue item' : 'Quote only'}
          </span>
        </Link>

        <div className="flex flex-1 flex-col p-3.5 sm:p-5">
          <p className="text-[8.5px] font-semibold uppercase tracking-[0.16em] text-muted sm:text-[14.5px]">
            {service.category}
          </p>
          <h3 className="mt-1.5">
            <Link
              to={href}
              className="font-serif text-[18px] leading-snug text-gunmetal transition-colors hover:text-yinmn sm:text-[22px]"
            >
              {service.name}
            </Link>
          </h3>
          <p className="mt-1.5 line-clamp-2 text-[14.5px] leading-relaxed text-muted sm:mt-2 sm:text-[14px]">
            {service.description}
          </p>

          <div className="mt-2 flex flex-wrap gap-1.5">
            {service.methods.slice(0, 2).map((method) => (
              <span
                key={method}
                className="rounded-md border border-line bg-mist px-2.5 py-1.5 text-[14px] font-semibold leading-none text-gunmetal"
              >
                {method}
              </span>
            ))}
          </div>

          <div className="mt-auto pt-3.5 sm:pt-4">
            <div className="border-t border-line pt-3 sm:pt-3.5">
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-2.5">
                <span className="block text-[15px] font-semibold text-gunmetal sm:text-[15px]">
                  {isProduct ? 'Price on request' : 'Quoted on requirement'}
                </span>
                {isProduct ? (
                  <Link
                    to={`/quote?product=${service.relatedProduct}`}
                    className="inline-flex items-center gap-1 rounded-md border border-sienna/45 px-2.5 py-2 text-[15px] font-semibold text-sienna transition-colors duration-200 hover:bg-sienna hover:text-white sm:px-3 sm:text-[15px]"
                  >
                    Request this product
                  </Link>
                ) : (
                  <Link
                    to={href}
                    className="inline-flex items-center gap-1 rounded-md border border-sienna/45 px-2.5 py-2 text-[15px] font-semibold text-sienna transition-colors duration-200 hover:bg-sienna hover:text-white sm:px-3 sm:text-[15px]"
                  >
                    Request a quote for this service
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

export function Catalogue() {
  usePageMeta(
    'Catalogue — 17 Corporate Merchandise Products + 13 Printing Services | Systemagic Printers Pune',
    'Browse the 17 corporate merchandise products and the 13 printing services at Systemagic Printers, Pune: bottles, mugs, badges, diaries, pens, mouse pads, ID cards, lanyards, corporate gifting, laptop bags, backpacks, custom T-shirts and custom merchandise.',
  );

  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get('category');
  const activeCategory: CategoryParam =
    categoryParam && (VALID_CATEGORY_PARAMS as string[]).includes(categoryParam)
      ? (categoryParam as CategoryParam)
      : 'all';

  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortKey>('featured');

  const setCategory = (category: CategoryParam) => {
    if (category === 'all') setSearchParams({}, { replace: true });
    else setSearchParams({ category }, { replace: true });
  };

  const isServices = activeCategory === 'services';
  const items: (Product | PrintingService)[] = isServices
    ? PRINTING_SERVICES
    : PRODUCTS.filter((product) => {
        if (activeCategory !== 'all' && product.category !== activeCategory) return false;
        return matchesQuery(product, query);
      });

  const filtered = useMemo(() => sortItems(items, sort), [items, sort]);

  const isGrouped =
    activeCategory === 'all' && query.trim() === '' && sort === 'featured';

  const showServices = activeCategory !== 'all';
  const groupedGroups = HOME_TABS.filter(
    (tab): tab is { id: CategoryId; label: string } => tab.id !== 'all',
  ).map((tab) => tab.id);

  return (
    <>
      <PageHero
        eyebrow="Direct factory catalogue and services"
        title="Corporate Printing & Promotional Merchandise"
        intro="The Systemagic catalogue has 17 products in apparel, caps, umbrellas and bags. We also print and brand 13 services — bottles, mugs, badges, diaries, pens, mouse pads, ID cards, lanyards, corporate gifting, laptop bags, backpacks, custom T-shirts and custom merchandise. Products with a published price can go into your Quote Bag at MOQ; services are quoted after specification review."
        crumbs={[{ label: 'Home', to: '/' }, { label: 'Catalogue' }]}
      />

      <section className="bg-white">
        <div className="container-page py-10 sm:py-12">
          {/* Toolbar */}
          <div className="flex flex-col gap-5 border-b border-line pb-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="no-scrollbar -mx-5 flex gap-6 overflow-x-auto px-5 lg:mx-0 lg:gap-7 lg:px-0">
              {[
                { id: 'all' as const, label: 'All Products' },
                ...CATEGORIES.map((c) => ({ id: c.id, label: c.label })),
                { id: 'services' as const, label: 'Print Services' },
              ].map((option) => {
                const active = activeCategory === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setCategory(option.id)}
                    aria-pressed={active}
                    className={cn(
                      'relative whitespace-nowrap pb-3 text-[14px] font-medium transition-colors duration-200',
                      active ? 'text-sienna' : 'text-gunmetal/65 hover:text-gunmetal',
                    )}
                  >
                    {option.label}
                    <span
                      aria-hidden="true"
                      className={cn(
                        'absolute inset-x-0 bottom-0 h-[2px] rounded-full transition-colors duration-200',
                        active ? 'bg-sienna' : 'bg-transparent',
                      )}
                    />
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-[260px]">
                <label htmlFor="catalogue-search" className="sr-only">
                  Search the catalogue
                </label>
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                >
                  <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.5" />
                  <path d="m13.2 13.2 3.3 3.3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                <input
                  id="catalogue-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={isServices ? 'Search printing services...' : 'Search products or fabrics...'}
                  className="w-full rounded-md border border-line bg-white py-2.5 pl-9 pr-3 text-[14px] text-gunmetal placeholder:text-muted/65 transition-colors focus:border-yinmn focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="catalogue-sort" className="sr-only">
                  Sort items
                </label>
                <select
                  id="catalogue-sort"
                  value={sort}
                  onChange={(event) => setSort(event.target.value as SortKey)}
                  className="w-full rounded-md border border-line bg-white px-3 py-2.5 text-[14px] text-gunmetal focus:border-yinmn focus:outline-none sm:w-[180px]"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <p className="mt-4 text-[15px] text-muted">
            {isServices
              ? `Showing ${filtered.length} of ${PRINTING_SERVICES.length} printing services.`
              : isGrouped
                ? `Showing all ${PRODUCTS.length} products grouped by category.`
                : `Showing ${filtered.length} of ${PRODUCTS.length} products${activeCategory !== 'all' ? ` in ${CATEGORY_BY_ID[activeCategory].label}` : ''}.`}{' '}
            {isServices
              ? 'Service prices are quotes only. Products listed as catalogue items show their indicative price on the product page.'
              : 'Prices are indicative starting prices per piece and exclude GST.'}
          </p>

          {/* Print Services */}
          {isServices ? (
            <div className="mt-7 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-3 lg:gap-6">
              {filtered.map((item, index) =>
                'kind' in item ? (
                  <ServiceCard key={item.slug} service={item} index={index} />
                ) : (
                  <Reveal key={item.slug} delay={(index % 3) * 60} className="h-full">
                    <ProductCard product={item} />
                  </Reveal>
                ),
              )}
            </div>
          ) : isGrouped ? (
            <div className="mt-10 space-y-14 sm:space-y-16">
              {groupedGroups.map((categoryId) => {
                const category = CATEGORY_BY_ID[categoryId];
                const groupItems = PRODUCTS.filter((product) => product.category === categoryId);
                return (
                  <section key={categoryId} id={`category-${categoryId}`} className="scroll-mt-24">
                    <div className="mb-6 flex flex-col gap-2 border-b border-line pb-4 sm:flex-row sm:items-end sm:justify-between">
                      <div>
                        <h2 className="font-serif text-[24px] text-gunmetal sm:text-[28px]">{category.label}</h2>
                        <p className="mt-1 max-w-2xl text-[14.5px] leading-relaxed text-muted">{category.description}</p>
                      </div>
                      <p className="shrink-0 text-[14.5px] font-medium uppercase tracking-[0.14em] text-muted">
                        {groupItems.length} product{groupItems.length === 1 ? '' : 's'}
                      </p>
                    </div>
                    <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-3 lg:gap-6">
                      {groupItems.map((product, index) => (
                        <Reveal key={product.slug} delay={(index % 3) * 60} className="h-full">
                          <ProductCard product={product} />
                        </Reveal>
                      ))}
                    </div>
                  </section>
                );
              })}
            </div>
          ) : filtered.length > 0 ? (
            <div className="mt-7 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-3 lg:gap-6">
              {filtered.map((item, index) =>
                'kind' in item ? (
                  <ServiceCard key={item.slug} service={item} index={index} />
                ) : (
                  <Reveal key={item.slug} delay={(index % 3) * 60} className="h-full">
                    <ProductCard product={item} />
                  </Reveal>
                ),
              )}
            </div>
          ) : (
            <div className="mt-8 rounded-lg border border-dashed border-[#cbd8e3] bg-mist px-6 py-12 text-center">
              <p className="font-serif text-[20px] text-gunmetal">
                {isServices ? 'No printing services match your search.' : 'No products match your search.'}
              </p>
              <p className="mt-2 text-[14.5px] text-muted">
                {isServices
                  ? 'Try a different keyword, or clear the filter to see all 13 printing services.'
                  : 'Try a different keyword, or clear the filters to see all 17 products.'}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setCategory('all');
                  }}
                  className="rounded-md border border-sienna/45 px-4 py-2 text-[14px] font-semibold text-sienna transition-colors hover:bg-sienna hover:text-white"
                >
                  Clear search &amp; filters
                </button>
                <Link
                  to="/quote"
                  className="rounded-full bg-gunmetal px-5 py-2.5 text-[14px] font-semibold text-white transition-colors hover:bg-yinmn"
                >
                  Request a custom item
                </Link>
              </div>
            </div>
          )}

          <div className="mt-12 rounded-lg border border-line bg-mist px-5 py-5 text-[14px] leading-relaxed text-muted sm:px-6">
            <span className="font-medium text-gunmetal">Not sure which service fits?</span> We also print
            bottles, mugs, badges, diaries, pens, mouse pads, ID cards and lanyards. See all 30 printing services on
            the{' '}
            <Link to="/capabilities" className="font-medium text-yinmn hover:underline">
              Capabilities page
            </Link>{' '}
            or{' '}
            <Link to="/quote" className="font-medium text-yinmn hover:underline">
              send us your requirement
            </Link>
            .
          </div>
        </div>
      </section>
    </>
  );
}
