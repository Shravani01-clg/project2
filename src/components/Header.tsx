import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { COMPANY } from '../data/content';
import { CATEGORIES, type CategoryId } from '../data/products';
import { useQuoteBag } from '../lib/bag';
import { OPEN_CATALOGUE_EVENT, type OpenCatalogueDetail } from '../lib/catalogue';
import { cn } from '../lib/format';
import { CatalogueOverlay } from './CatalogueOverlay';

/** Desktop navigation row (second line of the header). */
const NAV_LINKS = [
  { label: 'Featured', to: '/#featured' },
  { label: 'Capabilities', to: '/capabilities' },
  { label: 'Clients', to: '/clients' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'About', to: '/about' },
  { label: 'Blog', to: '/blog' },
  { label: 'FAQ', to: '/faq' },
  { label: 'Contact', to: '/contact' },
];

const MOBILE_LINKS = [
  { label: 'Featured', to: '/#featured' },
  { label: 'Catalogue', to: '/catalogue' },
  { label: 'Capabilities', to: '/capabilities' },
  { label: 'Clients', to: '/clients' },
  { label: 'Gallery', to: '/gallery' },
  { label: 'About', to: '/about' },
  { label: 'Blog', to: '/blog' },
  { label: 'FAQ', to: '/faq' },
  { label: 'Contact', to: '/contact' },
];

function BagIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <path
        d="M4.2 6.8h11.6l.9 9.4a1.2 1.2 0 0 1-1.2 1.3H4.5a1.2 1.2 0 0 1-1.2-1.3l.9-9.4Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M7.2 6.8V5.4a2.8 2.8 0 0 1 5.6 0v1.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="m13.2 13.2 3.3 3.3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function Header() {
  const { items } = useQuoteBag(); const count = items.length;
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [catalogueOpen, setCatalogueOpen] = useState(false);
  const [catalogueFilter, setCatalogueFilter] = useState<'all' | CategoryId>('all');
  const [catalogueQuery, setCatalogueQuery] = useState('');
  const mobileSearchRef = useRef<HTMLInputElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const searchAreaRef = useRef<HTMLDivElement>(null);
  const catalogueNavRef = useRef<HTMLButtonElement>(null);
  const blogNavRef = useRef<HTMLAnchorElement>(null);
  const [searchBox, setSearchBox] = useState<{ left: number; width: number } | null>(null);
  const location = useLocation();

  const openCatalogue = useCallback((filter: 'all' | CategoryId = 'all', query = '') => {
    setCatalogueFilter(filter);
    setCatalogueQuery(query);
    setCatalogueOpen(true);
  }, []);

  const closeCatalogue = useCallback(() => setCatalogueOpen(false), []);

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    setMenuOpen(false);
    setSearchOpen(false);
    openCatalogue('all', searchValue.trim());
  };

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setCatalogueOpen(false);
  }, [location.pathname, location.search, location.hash]);

  useEffect(() => {
    if (searchOpen) mobileSearchRef.current?.focus();
  }, [searchOpen]);

  // Align the desktop search bar with the nav row: start at Catalogue, end at Blog.
  useEffect(() => {
    const measure = () => {
      const area = searchAreaRef.current;
      const cat = catalogueNavRef.current;
      const blog = blogNavRef.current;
      if (!area || !cat || !blog) return;
      const catRect = cat.getBoundingClientRect();
      const blogRect = blog.getBoundingClientRect();
      if (catRect.width === 0 || blogRect.width === 0) {
        setSearchBox(null);
        return;
      }
      const areaRect = area.getBoundingClientRect();
      setSearchBox({ left: catRect.left - areaRect.left, width: blogRect.right - catRect.left });
    };
    measure();
    window.addEventListener('resize', measure);
    document.fonts?.ready.then(measure).catch(() => {});
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    if (observer) {
      if (catalogueNavRef.current) observer.observe(catalogueNavRef.current);
      if (blogNavRef.current) observer.observe(blogNavRef.current);
    }
    return () => {
      window.removeEventListener('resize', measure);
      observer?.disconnect();
    };
  }, []);

  // Other pages can open the same overlay with openCatalogueOverlay().
  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<OpenCatalogueDetail>).detail ?? {};
      openCatalogue(detail.filter ?? 'all', detail.query ?? '');
    };
    window.addEventListener(OPEN_CATALOGUE_EVENT, handler);
    return () => window.removeEventListener(OPEN_CATALOGUE_EVENT, handler);
  }, [openCatalogue]);

  const isActive = (to: string) => {
    if (to === '/#featured') return location.pathname === '/' && location.hash === '#featured';
    return location.pathname === to || location.pathname.startsWith(`${to}/`);
  };

  const navLinkClass = (active: boolean) =>
    cn(
      'relative py-1.5 transition-colors duration-200',
      active ? 'text-white' : 'text-white/75 hover:text-white',
    );

  return (
    <>
      {/* Main navigation */}
      <header ref={headerRef} className="sticky top-0 z-50 border-b border-line bg-white/95 shadow-[0_6px_24px_-20px_rgba(41,50,65,0.5)] backdrop-blur supports-[backdrop-filter]:bg-white/90">
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-[linear-gradient(90deg,#293241_0%,#3d5a80_35%,#ee6c4d_70%,#98c1d9_100%)]" />
        {/* Row 1: logo + name (left), search (middle), actions (right) */}
        <div className="relative flex h-[68px] items-center gap-3 px-4 sm:px-6 lg:h-[86px] lg:px-8">
          {/* Left: logo with the company name next to it */}
          <div className="flex items-center gap-2 lg:gap-4">
            <Link
              to="/"
              aria-label={`${COMPANY.name} — home`}
              className="inline-flex shrink-0 items-center transition-opacity duration-200 hover:opacity-80"
            >
              <img
                src="/images/company/logo.png"
                alt=""
                width={119}
                height={97}
                className="h-12 w-auto sm:h-14 lg:h-[72px]"
              />
            </Link>

            <button
              type="button"
              onClick={() => {
                setSearchOpen(false);
                setMenuOpen((open) => !open);
              }}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              className="grid h-10 w-10 place-items-center rounded-full text-gunmetal transition-colors hover:bg-mist hover:text-sienna lg:hidden"
            >
              <svg viewBox="0 0 22 22" className="h-5 w-5" fill="none" aria-hidden="true">
                {menuOpen ? (
                  <path d="M5 5l12 12M17 5L5 17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                ) : (
                  <path d="M3.5 6.5h15M3.5 11h15M3.5 15.5h15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                )}
              </svg>
            </button>

            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                setSearchOpen((open) => !open);
              }}
              aria-expanded={searchOpen}
              aria-controls="mobile-search"
              aria-label="Search products"
              className="grid h-10 w-10 place-items-center rounded-full text-gunmetal transition-colors hover:bg-mist hover:text-sienna lg:hidden"
            >
              <SearchIcon className="h-[18px] w-[18px]" />
            </button>
          </div>

          {/* Middle: search bar */}
          <div ref={searchAreaRef} className="relative hidden flex-1 items-center justify-center lg:flex">
            <form
              onSubmit={submitSearch}
              role="search"
              className="w-full max-w-[760px]"
              style={
                searchBox
                  ? {
                      position: 'absolute',
                      left: searchBox.left,
                      width: searchBox.width,
                      maxWidth: 'none',
                      top: '50%',
                      transform: 'translateY(-50%)',
                    }
                  : undefined
              }
            >
              <label htmlFor="site-search" className="sr-only">
                Search products or fabrics
              </label>
              <div className="relative w-full">
                <input
                  id="site-search"
                  type="search"
                  value={searchValue}
                  onChange={(event) => setSearchValue(event.target.value)}
                  placeholder="Search products or fabrics..."
                  className="w-full border-b border-gunmetal/20 bg-transparent pb-2.5 pl-1 pr-10 text-[16px] text-gunmetal placeholder:text-muted/60 transition-colors duration-200 focus:border-sienna focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Search"
                  className="absolute right-0 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-gunmetal/60 transition-colors hover:bg-sienna/10 hover:text-sienna"
                >
                  <SearchIcon className="h-[18px] w-[18px]" />
                </button>
              </div>
            </form>
          </div>

          {/* Right: quote bag */}
          <div className="ml-auto flex items-center justify-end gap-3">
            <Link
              to="/quote"
              className="hidden text-[14.5px] font-medium text-gunmetal/70 transition-colors hover:text-sienna lg:inline-flex"
            >
              Request a Quote
            </Link>
            <Link
              to="/quote-bag"
              aria-label={`Quote Bag, ${count} product${count === 1 ? '' : 's'}`}
              className="group relative inline-flex items-center gap-2 rounded-full border border-line bg-white py-1.5 pl-2 pr-2 text-[14px] font-semibold text-gunmetal shadow-[0_6px_16px_-12px_rgba(41,50,65,0.5)] transition-all duration-200 hover:-translate-y-0.5 hover:border-sienna hover:text-sienna sm:pl-3 sm:pr-3.5"
            >
              <span className="relative grid h-8 w-8 place-items-center">
                <BagIcon className="h-[18px] w-[18px] text-gunmetal transition-colors group-hover:text-sienna" />
                <span className="absolute -right-1.5 -top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-sienna px-1 text-[14.5px] font-semibold leading-none text-white tabular-nums shadow-[0_4px_10px_-4px_rgba(238,108,77,0.9)]">
                  {count}
                </span>
              </span>
              <span className="hidden pr-1 sm:inline">Quote Bag</span>
            </Link>
          </div>
        </div>

        {/* Mobile search row */}
        <div
          id="mobile-search"
          className={cn(
            'overflow-hidden border-t border-line bg-white transition-[max-height,opacity] duration-300 ease-out lg:hidden',
            searchOpen ? 'max-h-24 opacity-100' : 'max-h-0 opacity-0',
          )}
        >
          <form role="search" onSubmit={submitSearch} className="container-page py-3">
            <label htmlFor="mobile-site-search" className="sr-only">
              Search products or fabrics
            </label>
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-gunmetal/45" />
              <input
                ref={mobileSearchRef}
                id="mobile-site-search"
                type="search"
                value={searchValue}
                onChange={(event) => setSearchValue(event.target.value)}
                placeholder="Search products, fabrics, categories..."
                className="w-full rounded-full border border-gunmetal/15 bg-mist py-2.5 pl-10 pr-[86px] text-[14.5px] text-gunmetal placeholder:text-muted/60 transition-colors focus:border-sienna focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-gunmetal px-4 py-1.5 text-[14.5px] font-semibold text-white transition-colors hover:bg-yinmn"
              >
                Search
              </button>
            </div>
          </form>
        </div>

        {/* Desktop nav row (centred links) */}
        <div className="hidden border-t border-white/10 bg-[linear-gradient(135deg,#293241,#3d5a80)] lg:block">
          <nav aria-label="Primary" className="container-page flex h-[46px] items-center justify-center gap-8 text-[15px] font-semibold text-white">
            <Link to={NAV_LINKS[0].to} className={navLinkClass(isActive(NAV_LINKS[0].to))}>
              {NAV_LINKS[0].label}
              <span
                aria-hidden="true"
                className={cn(
                  'absolute inset-x-0 -bottom-0.5 h-[2px] origin-left rounded-full bg-sienna transition-transform duration-300',
                  isActive(NAV_LINKS[0].to) ? 'scale-x-100' : 'scale-x-0',
                )}
              />
            </Link>

            {/* Catalogue opens the full-screen catalogue */}
            <button
              ref={catalogueNavRef}
              type="button"
              onClick={() => openCatalogue('all')}
              className={cn(
                'inline-flex items-center gap-1 py-1 transition-colors hover:text-white',
                catalogueOpen ? 'text-white' : 'text-white/75',
              )}
              aria-haspopup="dialog"
              aria-expanded={catalogueOpen}
              aria-controls="catalogue-overlay"
            >
              Catalogue
              <svg viewBox="0 0 12 12" className="h-2.5 w-2.5 opacity-60" fill="none" aria-hidden="true">
                <path d="M2.5 4.5 6 8l3.5-3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>

            {NAV_LINKS.slice(1).map((link) => {
              const active = isActive(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  ref={link.to === '/blog' ? blogNavRef : undefined}
                  className={navLinkClass(active)}
                >
                  {link.label}
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute inset-x-0 -bottom-0.5 h-[2px] origin-left rounded-full bg-sienna transition-transform duration-300',
                      active ? 'scale-x-100' : 'scale-x-0',
                    )}
                  />
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Mobile menu */}
        <div
          id="mobile-menu"
          className={cn(
            'overflow-hidden border-t border-white/10 bg-[linear-gradient(135deg,#293241,#3d5a80)] transition-[max-height,opacity] duration-300 ease-out lg:hidden',
            menuOpen ? 'max-h-[80vh] opacity-100' : 'max-h-0 opacity-0',
          )}
        >
          <nav aria-label="Mobile" className="container-page max-h-[calc(80vh-1px)] overflow-y-auto py-4">
            <ul className="grid grid-cols-2 gap-x-4">
              {MOBILE_LINKS.map((link) => (
                <li key={link.to}>
                  {link.to === '/catalogue' ? (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        openCatalogue('all', '');
                      }}
                      className="block w-full border-b border-white/15 py-3 text-left text-[14px] font-medium text-white/85 transition-colors hover:text-white"
                    >
                      {link.label}
                    </button>
                  ) : (
                    <Link
                      to={link.to}
                      className="block border-b border-white/15 py-3 text-[14px] font-medium text-white/85 transition-colors hover:text-white"
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>

            <p className="mt-5 text-[14.5px] font-semibold uppercase tracking-[0.16em] text-white/60">Shop by category</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {CATEGORIES.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    openCatalogue(category.id, '');
                  }}
                  className="rounded-full border border-white/20 bg-white/10 px-3.5 py-2 text-[15px] font-medium text-white transition-colors hover:border-sienna hover:bg-sienna/20"
                >
                  {category.short}
                </button>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 pb-2">
              <Link
                to="/quote"
                className="rounded-full bg-[linear-gradient(135deg,#293241,#3d5a80)] px-4 py-3 text-center text-[14.5px] font-bold text-white shadow-[0_10px_22px_-12px_rgba(41,50,65,0.8)] transition-all hover:-translate-y-0.5"
              >
                Request Final Quote
              </Link>
              <a
                href={`tel:${COMPANY.phoneMandaiRaw}`}
                className="rounded-full border-[1.5px] border-white/60 px-4 py-3 text-center text-[14.5px] font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-white hover:text-gunmetal"
              >
                Call {COMPANY.phoneMandai}
              </a>
            </div>
          </nav>
        </div>
      </header>

      <CatalogueOverlay
        open={catalogueOpen}
        initialFilter={catalogueFilter}
        initialQuery={catalogueQuery}
        onClose={closeCatalogue}
      />
    </>
  );
}
