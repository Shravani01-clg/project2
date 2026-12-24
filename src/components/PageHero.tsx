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

/** Warm beige page header used on inner pages. Text fades in one block after another when the page opens. */
export function PageHero({ eyebrow, title, intro, crumbs, children }: PageHeroProps) {
  return (
    <section className="bg-warm-dots border-b border-[#e2d7c5]">
      <div className="container-page py-10 sm:py-14">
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
        <p className="hero-enter eyebrow text-sienna" style={{ animationDelay: '110ms' }}>
          {eyebrow}
        </p>
        <h1
          className="hero-enter mt-3 max-w-3xl font-serif text-[32px] leading-[1.1] text-gunmetal sm:text-[44px]"
          style={{ animationDelay: '220ms' }}
        >
          {title}
        </h1>
        {intro && (
          <p
            className="hero-enter mt-4 max-w-2xl text-[14px] leading-relaxed text-gunmetal/70 sm:text-[15px]"
            style={{ animationDelay: '340ms' }}
          >
            {intro}
          </p>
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
