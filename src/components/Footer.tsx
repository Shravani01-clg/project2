import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { COMPANY } from '../data/content';
import { openCatalogueOverlay } from '../lib/catalogue';

const INFO_LINKS = [
  { label: 'About Us', to: '/about' },
  { label: 'Capabilities', to: '/capabilities' },
  { label: 'Clients', to: '/clients' },
  { label: 'Gallery / Our Work', to: '/gallery' },
  { label: 'Blog', to: '/blog' },
  { label: 'FAQ', to: '/faq' },
  { label: 'Contact Us', to: '/contact' },
];

const HELPFUL_LINKS = [
  { label: 'Services', to: '/capabilities#services' },
  { label: 'Request Final Quote', to: '/quote' },
  { label: 'Shipping & Delivery', to: '/shipping' },
  { label: 'Cancellation & Refund', to: '/cancellation-refund' },
  { label: 'Terms & Conditions', to: '/terms' },
  { label: 'Privacy Policy', to: '/privacy-policy' },
];

const headingClass =
  'font-serif text-[19px] font-semibold leading-tight text-sienna';
const linkClass =
  'link-underline inline-block text-[15px] leading-relaxed text-white/70 transition-colors duration-200 hover:text-sienna';

const SOCIALS = [
  {
    label: 'Facebook',
    href: 'https://facebook.com/people/Systemagic-Printer/100068736681873/',
    icon: (
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden="true">
        <path d="M13.6 21v-7.2h2.4l.4-2.8h-2.8V9.2c0-.8.2-1.4 1.4-1.4h1.5V5.3c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2h-2.4V14h2.4v7h3Z" />
      </svg>
    ),
  },
  {
    label: 'Instagram',
    href: 'https://instagram.com/systemagicprinters/',
    icon: (
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" aria-hidden="true">
        <rect x="3.5" y="3.5" width="17" height="17" rx="5" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" />
      </svg>
    ),
  },
  {
    label: 'YouTube',
    href: 'https://youtube.com/@SystemagicPrintersPvt.Ltd.',
    icon: (
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" aria-hidden="true">
        <rect x="2.8" y="5.5" width="18.4" height="13" rx="4" stroke="currentColor" strokeWidth="1.8" />
        <path d="M10.2 9.4v5.2l4.4-2.6-4.4-2.6Z" fill="currentColor" />
      </svg>
    ),
  },
];

export function Footer() {
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');

  const onSubscribe = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value)) {
      setNote('Enter a valid email address.');
      return;
    }
    setNote('Opening your email app to confirm your subscription…');
    window.location.href = `mailto:${COMPANY.email}?subject=${encodeURIComponent(
      'Subscribe to Systemagic Printers updates',
    )}&body=${encodeURIComponent(`Please add ${value} to the Systemagic Printers mailing list.`)}`;
  };

  const scrollToTop = () => window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });

  return (
    <footer className="bg-[#101214] text-white">
      <div className="container-page pb-8 pt-14 sm:pt-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.35fr_0.85fr_1fr_1.15fr] lg:gap-8">
          {/* ---------- Brand + About Us + Contact Us ---------- */}
          <div>
            <Link to="/" className="inline-flex flex-col leading-none" aria-label={`${COMPANY.name} — home`}>
              <span className="font-serif text-[23px] font-semibold tracking-[0.02em] text-white">
                Systemagic Printers
              </span>
              <span className="mt-2 text-[12.5px] font-medium uppercase tracking-[0.16em] text-white/55">
                {COMPANY.descriptor}
              </span>
            </Link>

            <h3 className={`${headingClass} mt-8`}>About Us</h3>
            <p className="mt-3 max-w-sm text-[15px] leading-relaxed text-white/70">
              Factory-direct corporate apparel, caps, umbrellas and backpacks. Commercial printing and embroidery
              from our Mandai works in Pune, with a branch at Wakad for PCMC.
            </p>

            <h3 className={`${headingClass} mt-8`}>Contact Us</h3>
            <ul className="mt-4 space-y-3 text-[15px] text-white/70">
              <li>
                <a href={`tel:${COMPANY.phoneMandaiRaw}`} className="flex items-start gap-3 transition-colors hover:text-sienna">
                  <svg viewBox="0 0 24 24" className="mt-0.5 h-[17px] w-[17px] shrink-0 text-sienna" fill="none" aria-hidden="true">
                    <path
                      d="M6.6 4.5h2.6l1.2 3.2-1.6 1.2a10.5 10.5 0 0 0 5.8 5.8l1.2-1.6 3.2 1.2v2.6c0 .8-.6 1.4-1.4 1.4A14.7 14.7 0 0 1 5.2 5.9c0-.8.6-1.4 1.4-1.4Z"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>
                    {COMPANY.phoneMandai}
                    <span className="block text-[13.5px] text-white/45">Mandai · Head Office</span>
                  </span>
                </a>
              </li>
              <li>
                <a href={`tel:${COMPANY.phoneWakadRaw}`} className="flex items-start gap-3 transition-colors hover:text-sienna">
                  <svg viewBox="0 0 24 24" className="mt-0.5 h-[17px] w-[17px] shrink-0 text-sienna" fill="none" aria-hidden="true">
                    <path
                      d="M6.6 4.5h2.6l1.2 3.2-1.6 1.2a10.5 10.5 0 0 0 5.8 5.8l1.2-1.6 3.2 1.2v2.6c0 .8-.6 1.4-1.4 1.4A14.7 14.7 0 0 1 5.2 5.9c0-.8.6-1.4 1.4-1.4Z"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>
                    {COMPANY.phoneWakad}
                    <span className="block text-[13.5px] text-white/45">Wakad · Branch Office</span>
                  </span>
                </a>
              </li>
              <li>
                <a href={`mailto:${COMPANY.email}`} className="flex items-center gap-3 transition-colors hover:text-sienna">
                  <svg viewBox="0 0 24 24" className="h-[17px] w-[17px] shrink-0 text-sienna" fill="none" aria-hidden="true">
                    <rect x="3" y="5.5" width="18" height="13" rx="2" stroke="currentColor" strokeWidth="1.7" />
                    <path d="m3.8 7 8.2 5.6L20.2 7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span>{COMPANY.email}</span>
                </a>
              </li>
            </ul>
          </div>

          {/* ---------- Information ---------- */}
          <div>
            <h3 className={headingClass}>Information</h3>
            <ul className="mt-4 space-y-2.5">
              {INFO_LINKS.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ---------- Helpful Links ---------- */}
          <div>
            <h3 className={headingClass}>Helpful Links</h3>
            <ul className="mt-4 space-y-2.5">
              <li>
                <button type="button" onClick={() => openCatalogueOverlay()} className={`${linkClass} text-left`}>
                  All Products
                </button>
              </li>
              {HELPFUL_LINKS.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* ---------- Subscribe + Back to top ---------- */}
          <div className="flex flex-col">
            <h3 className="text-[17px] font-semibold leading-tight text-white">Subscribe More Info</h3>
            <form onSubmit={onSubscribe} className="mt-4" noValidate>
              <label htmlFor="footer-email" className="sr-only">
                Email address
              </label>
              <div className="flex items-center gap-2.5 rounded-md bg-white px-3.5 py-3">
                <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0 text-gunmetal" fill="none" aria-hidden="true">
                  <rect x="3" y="5.5" width="18" height="13" rx="2" stroke="currentColor" strokeWidth="1.7" />
                  <path d="m3.8 7 8.2 5.6L20.2 7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <input
                  id="footer-email"
                  type="email"
                  maxLength={120}
                  autoComplete="email"
                  placeholder="Enter your Email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (note) setNote('');
                  }}
                  className="w-full min-w-0 bg-transparent text-[15px] text-gunmetal outline-none placeholder:text-gunmetal/55"
                />
              </div>
              <button
                type="submit"
                className="btn-shine mt-3 rounded-md bg-sienna px-6 py-2.5 text-[14.5px] font-bold text-white transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#d85a3b]"
              >
                Subscribe
              </button>
              {note && (
                <p role="status" className="mt-2 text-[13.5px] leading-snug text-white/65">
                  {note}
                </p>
              )}
            </form>

            <div className="mt-8 flex justify-end">
              <button
                type="button"
                onClick={scrollToTop}
                aria-label="Back to top"
                className="grid h-10 w-10 place-items-center rounded-md bg-sienna text-white transition-all duration-200 hover:-translate-y-1 hover:bg-[#d85a3b] hover:shadow-[0_10px_20px_-8px_rgba(238,108,77,0.8)]"
              >
                <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
                  <path d="M10 15.5v-11M5 9.5l5-5 5 5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ---------- Bottom bar ---------- */}
      <div className="border-t border-white/15">
        <div className="container-page grid grid-cols-1 items-center gap-5 py-6 sm:grid-cols-[1fr_auto_1fr]">
          <div className="order-2 flex items-center justify-center gap-3 sm:order-2 sm:justify-self-center">
            {SOCIALS.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Systemagic Printers on ${social.label}`}
                className="grid h-9 w-9 place-items-center rounded-full bg-sienna text-white transition-all duration-300 hover:-translate-y-1 hover:rotate-6 hover:bg-white hover:text-sienna hover:shadow-[0_10px_20px_-8px_rgba(238,108,77,0.8)]"
              >
                {social.icon}
              </a>
            ))}
          </div>
          <p className="order-3 text-center text-[13.5px] text-white/60 sm:order-3 sm:justify-self-end sm:text-right">
            © 2026 {COMPANY.legalName} · All rights reserved.
          </p>
          <p className="order-1 hidden text-[13.5px] text-white/45 sm:order-1 sm:block">
            {COMPANY.hours}
          </p>
        </div>
      </div>
    </footer>
  );
}
