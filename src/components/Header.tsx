import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ANNOUNCEMENTS, COMPANY } from '../data/content';
import { CATEGORIES, type CategoryId } from '../data/products';
import { useQuoteBag } from '../lib/bag';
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
  const { count } = useQuoteBag();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [catalogueOpen, setCatalogueOpen] = useState(false);
  const [catalogueFilter, setCatalogueFilter] = useState<'all' | CategoryId>('all');
  const [catalogueQuery, setCatalogueQuery] = useState('');
  const mobileSearchRef = useRef<HTMLInputElement>(null);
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

  const isActive = (to: string) => {
    if (to === '/#featured') return location.pathname === '/' && location.hash === '#featured';
    return location.pathname === to || location.pathname.startsWith(`${to}/`);
  };

  const navLinkClass = (active: boolean) =>
    cn(
      'relative py-1.5 transition-colors duration-200 hover:text-gunmetal',
      active ? 'text-gunmetal' : 'text-gunmetal/70',
    );

  return (
    <>
      {/* Slim dark announcement strip */}
      <div className="bg-[#1d2836] text-white">
        <div className="container-page flex h-8 items-center justify-center gap-2 text-[10.5px] font-medium tracking-[0.03em] text-white/85 sm:gap-3 sm:text-[11px]">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
            <span aria-hidden="true" className="h-1 w-1 rounded-full bg-sienna" />
            {ANNOUNCEMENTS[0]}
          </span>
          <span aria-hidden="true" className="text-white/30">
            •
          </span>
          <span className="hidden whitespace-nowrap md:inline">{ANNOUNCEMENTS[1]}</span>
          <span aria-hidden="true" className="hidden text-white/30 md:inline">
            •
          </span>
          <span className="whitespace-nowrap">{ANNOUNCEMENTS[2]}</span>
        </div>
      </div>

      {/* Main navigation */}
      <header className="sticky top-0 z-50 border-b border-line bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/90">
        {/* Row 1: search (left), wordmark (centre), actions (right) */}
        <div className="relative flex h-[68px] items-center gap-3 px-4 sm:px-6 lg:h-[86px] lg:px-8">
          {/* Left: logo in the corner, then search actions */}
          <div className="flex items-center gap-2 lg:gap-6">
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
                className="h-11 w-auto sm:h-12 lg:h-[56px]"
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

            {/* Desktop search */}
            <form onSubmit={submitSearch} role="search" className="hidden lg:block">
              <label htmlFor="site-search" className="sr-only">
                Search products or fabrics
              </label>
              <div className="relative w-[280px]">
                <input
                  id="site-search"
                  type="search"
                  value={searchValue}
                  onChange={(event) => setSearchValue(event.target.value)}
                  placeholder="Search products or fabrics..."
                  className="w-full border-b border-gunmetal/20 bg-transparent pb-2 pl-1 pr-9 text-[13.5px] text-gunmetal placeholder:text-muted/60 transition-colors duration-200 focus:border-sienna focus:outline-none"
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

          {/* Centre: wordmark (small screens show the logo only) */}
          <Link
            to="/"
            className="absolute left-1/2 top-1/2 hidden -translate-x-1/2 -translate-y-1/2 flex-col items-center text-center leading-none sm:flex"
            aria-label={`${COMPANY.name} — home`}
          >
            <span className="font-serif text-[16px] font-medium tracking-[0.12em] text-gunmetal transition-colors hover:text-sienna sm:text-[20px] sm:tracking-[0.16em] lg:text-[25px] lg:tracking-[0.18em]">
              SYSTEMAGIC PRINTERS
            </span>
            <span className="mt-1 text-[7.5px] font-medium tracking-[0.24em] text-gunmetal/55 sm:text-[9px] sm:tracking-[0.3em]">
              {COMPANY.descriptor}
            </span>
          </Link>

          {/* Right: quote bag */}
          <div className="ml-auto flex items-center justify-end gap-3">
            <Link
              to="/quote"
              className="hidden text-[13px] font-medium text-gunmetal/70 transition-colors hover:text-sienna lg:inline-flex"
            >
              Request a Quote
            </Link>
            <Link
              to="/quote-bag"
              aria-label={`Quote Bag, ${count} unit${count === 1 ? '' : 's'}`}
              className="group relative inline-flex items-center gap-2 rounded-full border border-line bg-white py-1.5 pl-2 pr-2 text-[12.5px] font-medium text-gunmetal transition-colors duration-200 hover:border-sienna hover:text-sienna sm:pl-3 sm:pr-3.5"
            >
              <span className="relative grid h-8 w-8 place-items-center">
                <BagIcon className="h-[18px] w-[18px] text-gunmetal transition-colors group-hover:text-sienna" />
                <span className="absolute -right-1.5 -top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-sienna px-1 text-[10px] font-semibold leading-none text-white tabular-nums shadow-[0_4px_10px_-4px_rgba(238,108,77,0.9)]">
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
                className="w-full rounded-full border border-gunmetal/15 bg-mist py-2.5 pl-10 pr-[86px] text-[13px] text-gunmetal placeholder:text-muted/60 transition-colors focus:border-sienna focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-sienna px-4 py-1.5 text-[11.5px] font-semibold text-white transition-colors hover:bg-yinmn"
              >
                Search
              </button>
            </div>
          </form>
        </div>

        {/* Desktop nav row (centred links) */}
        <div className="hidden border-t border-line/80 lg:block">
          <nav aria-label="Primary" className="container-page flex h-[46px] items-center justify-center gap-8 text-[13.5px] font-medium">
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
              type="button"
              onClick={() => openCatalogue('all', '')}
              className={cn(navLinkClass(catalogueOpen), 'inline-flex items-center gap-1')}
              aria-haspopup="dialog"
              aria-expanded={catalogueOpen}
              aria-controls="catalogue-overlay"
            >
              Catalogue
              <svg viewBox="0 0 12 12" className="h-2.5 w-2.5 opacity-60" fill="none" aria-hidden="true">
                <path d="M2.5 4.5 6 8l3.5-3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span
                aria-hidden="true"
                className={cn(
                  'absolute inset-x-0 -bottom-0.5 h-[2px] origin-left rounded-full bg-sienna transition-transform duration-300',
                  catalogueOpen ? 'scale-x-100' : 'scale-x-0',
                )}
              />
            </button>

            {NAV_LINKS.slice(1).map((link) => {
              const active = isActive(link.to);
              return (
                <Link key={link.to} to={link.to} className={navLinkClass(active)}>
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
            'overflow-hidden border-t border-line bg-white transition-[max-height,opacity] duration-300 ease-out lg:hidden',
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
                      className="block w-full border-b border-line/70 py-3 text-left text-[14px] font-medium text-gunmetal transition-colors hover:text-sienna"
                    >
                      {link.label}
                    </button>
                  ) : (
                    <Link
                      to={link.to}
                      className="block border-b border-line/70 py-3 text-[14px] font-medium text-gunmetal transition-colors hover:text-sienna"
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>

            <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">Shop by category</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {CATEGORIES.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    openCatalogue(category.id, '');
                  }}
                  className="rounded-full border border-line bg-mist px-3.5 py-2 text-[12px] font-medium text-gunmetal transition-colors hover:border-sienna hover:text-sienna"
                >
                  {category.short}
                </button>
              ))}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 pb-2">
              <Link
                to="/quote"
                className="rounded-full bg-sienna px-4 py-3 text-center text-[13px] font-semibold text-white transition-colors hover:bg-yinmn"
              >
                Request Final Quote
              </Link>
              <a
                href={`tel:${COMPANY.phoneMandaiRaw}`}
                className="rounded-full border border-line px-4 py-3 text-center text-[13px] font-semibold text-gunmetal transition-colors hover:border-sienna hover:text-sienna"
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
