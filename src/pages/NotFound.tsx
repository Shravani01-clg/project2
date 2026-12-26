import { Link } from 'react-router-dom';
import { CATEGORIES } from '../data/products';
import { openCatalogueOverlay } from '../lib/catalogue';
import { usePageMeta } from '../lib/meta';

const PILL_DARK =
  'inline-flex items-center justify-center gap-2 rounded-full bg-gunmetal px-6 py-3 text-[14px] font-semibold text-white transition-colors duration-200 hover:bg-yinmn';
const PILL_LIGHT =
  'inline-flex items-center justify-center gap-2 rounded-full border-[1.5px] border-gunmetal/60 bg-white px-6 py-3 text-[14px] font-semibold text-gunmetal transition-colors duration-200 hover:bg-gunmetal hover:text-white';

const HELP_LINKS = [
  {
    label: 'Quote Bag',
    to: '/quote-bag',
    text: 'Slide through your picks and send them for a final quote.',
  },
  {
    label: 'Request a quote',
    to: '/quote',
    text: 'Tell us what you need. Our Pune sales desk will reply.',
  },
  {
    label: 'Contact us',
    to: '/contact',
    text: 'Call or visit our Mandai head office or Wakad branch.',
  },
];

export function NotFound() {
  usePageMeta(
    'Page not found — Systemagic Printers',
    'This page could not be found. Browse the catalogue or request a bulk quote from Systemagic Printers, Pune.',
  );

  return (
    <section className="bg-white">
      <div className="container-page py-10 sm:py-14">
        <div className="rounded-[2rem] bg-[#f6f1e7] px-5 py-12 text-center sm:rounded-[2.5rem] sm:px-10 sm:py-16">
          <p className="eyebrow text-sienna">Error 404</p>
          <p
            aria-hidden="true"
            className="mt-2 select-none font-serif text-[88px] leading-none tracking-tight text-gunmetal/[0.08] sm:text-[140px]"
          >
            404
          </p>
          <h1 className="mt-2 font-serif text-[30px] leading-[1.1] text-gunmetal sm:text-[44px]">
            This page could not be found.
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-muted sm:text-[14.5px]">
            The link may be old, or the product may have moved. Browse the catalogue to find corporate apparel,
            caps, umbrellas and backpacks for your next bulk order.
          </p>

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => openCatalogueOverlay()} className={PILL_DARK}>
              Browse the catalogue
              <span aria-hidden="true">→</span>
            </button>
            <Link to="/" className={PILL_LIGHT}>
              Back to home
            </Link>
          </div>

          <div className="mx-auto mt-10 max-w-2xl border-t border-gunmetal/10 pt-7">
            <p className="eyebrow text-gunmetal/45">Or start with a category</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2.5">
              {CATEGORIES.map((category) => (
                <Link
                  key={category.id}
                  to={`/catalogue?category=${category.id}`}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[15px] font-medium text-gunmetal shadow-[0_6px_18px_-12px_rgba(41,50,65,0.4)] transition-colors duration-200 hover:bg-gunmetal hover:text-white"
                >
                  {category.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {HELP_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="group rounded-[1.5rem] border border-gunmetal/10 bg-white p-5 transition-colors duration-200 hover:border-sienna/50"
            >
              <h2 className="font-serif text-[18px] text-gunmetal transition-colors group-hover:text-sienna">
                {link.label}
                <span aria-hidden="true" className="ml-1.5 inline-block transition-transform group-hover:translate-x-1">
                  →
                </span>
              </h2>
              <p className="mt-1.5 text-[15px] leading-relaxed text-muted">{link.text}</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
