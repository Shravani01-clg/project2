import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface Crumb {
  label: string;
  to?: string;
}

interface PageHeroProps {
  eyebrow: string;
  title: string;
  intro?: string;
  crumbs?: Crumb[];
  children?: ReactNode;
}

/** Page header used on inner pages, set on the print-press banner. Text fades in one block after another when the page opens. */
export function PageHero({ eyebrow, title, intro, crumbs, children }: PageHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-[#e2d7c5] bg-[#f8f1e4]">
      <img
        src="/images/hero/page-title-banner.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-right-bottom sm:object-[center_bottom]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(248,243,232,0.9)_0%,rgba(248,243,232,0.72)_100%)] sm:bg-[linear-gradient(90deg,rgba(248,243,232,0.94)_0%,rgba(248,243,232,0.82)_40%,rgba(248,243,232,0.3)_62%,rgba(248,243,232,0)_88%)]"
      />
      <div className="container-page relative py-10 sm:py-14">
        {crumbs && crumbs.length > 0 && (
          <nav
            aria-label="Breadcrumb"
            className="hero-enter mb-5 text-[11.5px] text-muted"
            style={{ animationDelay: '0ms' }}
          >
            <ol className="flex flex-wrap items-center gap-1.5">
              {crumbs.map((crumb, index) => (
                <li key={`${crumb.label}-${index}`} className="flex items-center gap-1.5">
                  {index > 0 && (
                    <span aria-hidden="true" className="text-muted/50">
                      /
                    </span>
                  )}
                  {crumb.to ? (
                    <Link to={crumb.to} className="transition-colors hover:text-sienna">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span className="text-gunmetal/80">{crumb.label}</span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
        )}
        <p className="hero-enter eyebrow text-yinmn" style={{ animationDelay: '110ms' }}>
          {eyebrow}
        </p>
        <h1
          className="hero-enter mt-3 max-w-3xl font-serif text-[34px] leading-[1.08] text-gunmetal sm:text-[46px]"
          style={{ animationDelay: '220ms' }}
        >
          {title}
        </h1>
        <span aria-hidden="true" className="accent-line mt-3 block h-[3px] w-16 rounded-full bg-sienna" />
        {intro && (
          <div className="hero-enter mt-4 max-w-2xl rounded-xl border border-yinmn/15 bg-white/70 px-4 py-3 shadow-[0_8px_24px_rgba(41,50,65,0.05)] backdrop-blur sm:px-5 sm:py-4" style={{ animationDelay: '340ms' }}>
            <p className="text-[15px] leading-relaxed text-gunmetal/80 sm:text-[16px]">{intro}</p>
          </div>
        )}
        {children && (
          <div className="hero-enter" style={{ animationDelay: '460ms' }}>
            {children}
          </div>
        )}
      </div>
    </section>
  );
}
