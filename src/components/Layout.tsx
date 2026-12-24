import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Toaster } from '../lib/toast';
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

export function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-sienna focus:px-4 focus:py-2 focus:text-[13px] focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>
      <ScrollManager />
      <Header />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <Toaster />
    </div>
  );
}
