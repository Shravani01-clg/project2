import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Toaster } from '../lib/toast';
import { CardFx } from './CardFx';
import { FloatingContact } from './FloatingContact';
import { Footer } from './Footer';
import { Header } from './Header';

/** Scroll to the top on page change, or to the hash target when a hash is present. */
function ScrollManager() {
  const { pathname, hash, search } = useLocation();
  const firstRun = useRef(true);

  /* On refresh, always start at the top so the hero intro is seen. Do not let the browser restore the old scroll position or jump to a hash. */
  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    const toTop = () => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    };
    toTop();
    const frame = window.requestAnimationFrame(toTop);
    const timers = [120, 350, 900].map((ms) => window.setTimeout(toTop, ms));
    window.addEventListener('load', toTop);
    window.addEventListener('pageshow', toTop);
    return () => {
      window.cancelAnimationFrame(frame);
      timers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener('load', toTop);
      window.removeEventListener('pageshow', toTop);
    };
  }, []);

  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    if (hash) {
      const id = window.setTimeout(() => {
        const target = document.getElementById(hash.slice(1));
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
      return () => window.clearTimeout(id);
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname, hash, search]);

  return null;
}

/** Thin reading-progress bar pinned to the very top of the viewport. */
function ScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px]">
      <div
        className="h-full origin-left bg-[linear-gradient(90deg,#293241,#3d5a80,#ee6c4d)] transition-transform duration-150 ease-out"
        style={{ transform: `scaleX(${progress})` }}
      />
    </div>
  );
}

/** Floating back button shown on every page except the home page. */
function BackButton() {
  const navigate = useNavigate();
  const location = useLocation();

  if (location.pathname === '/') return null;

  return (
    <button
      type="button"
      onClick={() => navigate(-1)}
      aria-label="Go back to the previous page"
      className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-2 rounded-full border border-line bg-white/95 px-4 py-2.5 text-[13.5px] font-semibold text-gunmetal shadow-[0_8px_24px_rgba(41,50,65,0.12)] backdrop-blur transition-colors hover:border-sienna hover:text-sienna"
    >
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
        <path d="M12.5 4.5 7 10l5.5 5.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      Back
    </button>
  );
}

export function Layout() {
  const location = useLocation();
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-yinmn focus:px-4 focus:py-2 focus:text-[13px] focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>
      <ScrollManager />
      <ScrollProgress />
      <CardFx />
      <Header />
      <main id="main" className="flex flex-1 flex-col">
        <div key={location.pathname} className="page-enter">
          <Outlet />
        </div>
      </main>
      <Footer />
      <Toaster />
      <BackButton />
      <FloatingContact />
    </div>
  );
}

