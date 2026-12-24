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

/** Compact light-blue page header used on inner pages. */
export function PageHero({ eyebrow, title, intro, crumbs, children }: PageHeroProps) {
  return (
    <section className="border-b border-[#d8e6f0] bg-[linear-gradient(160deg,#eff6fb_0%,#e4f1f9_60%,#dcecf6_100%)]">
      <div className="container-page py-10 sm:py-14">
        {crumbs && crumbs.length > 0 && (
          <nav aria-label="Breadcrumb" className="mb-5 text-[14.5px] text-muted">
            <ol className="flex flex-wrap items-center gap-1.5">
              {crumbs.map((crumb, index) => (
                <li key={`${crumb.label}-${index}`} className="flex items-center gap-1.5">
                  {index > 0 && (
                    <span aria-hidden="true" className="text-muted/50">
                      /
                    </span>
                  )}
                  {crumb.to ? (
                    <Link to={crumb.to} className="transition-colors hover:text-yinmn">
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
        <p className="eyebrow text-yinmn">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl font-serif text-[34px] leading-[1.08] text-gunmetal sm:text-[46px]">
          {title}
        </h1>
        <span aria-hidden="true" className="accent-line mt-3 block h-[3px] w-16 rounded-full bg-sienna" />
        {intro && (
          <div className="mt-4 max-w-2xl rounded-xl border border-yinmn/15 bg-white/70 px-4 py-3 shadow-[0_8px_24px_rgba(41,50,65,0.05)] backdrop-blur sm:px-5 sm:py-4">
            <p className="text-[15px] leading-relaxed text-gunmetal/80 sm:text-[16px]">{intro}</p>
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
