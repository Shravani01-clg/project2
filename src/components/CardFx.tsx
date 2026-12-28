import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Finds card-like blocks in <main> on every page and gives them:
 * - a pointer-driven 3D tilt + light glare (class fx-card, added here);
 * - a scroll-in rise (pure CSS, via view() timeline).
 * Only runs on devices with a fine hover pointer and no reduced-motion preference.
 */
const CARD_SELECTOR = [
  'article',
  'figure',
  '[class*="rounded-2xl"]',
  '[class*="rounded-3xl"]',
  '[class*="rounded-xl"]',
  '[class*="rounded-lg"]',
  '[class*="rounded-["]',
].join(', ');

const SKIP_TAGS = new Set(['BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'LABEL', 'IMG', 'SVG', 'SPAN']);
const SKIP_CLASSES = ['hero-enter', 'hero-deal', 'reveal', 'fade-up', 'catalogue-', 'scroll-mt-', 'snap-'];

function collectCards(root: HTMLElement): HTMLElement[] {
  const found: HTMLElement[] = [];
  root.querySelectorAll<HTMLElement>(CARD_SELECTOR).forEach((el) => {
    if (el.classList.contains('fx-card')) {
      found.push(el);
      return;
    }
    if (SKIP_TAGS.has(el.tagName)) return;
    if (el.closest('[data-no-fx], [role="dialog"], [aria-modal="true"]')) return;
    const cls = el.className.toString();
    if (SKIP_CLASSES.some((c) => cls.includes(c))) return;
    const cs = getComputedStyle(el);
    if (cs.position === 'fixed' || cs.position === 'sticky' || cs.display === 'inline' || cs.display === 'contents') return;
    const r = el.getBoundingClientRect();
    if (r.width < 150 || r.height < 60 || r.height > 620 || r.width > 1050) return;

    // Semantic cards are always fine. Other blocks need a visible surface (border, shadow or own background).
    if (/\bgrid\b/.test(cls)) return;
    const semantic = el.tagName === 'ARTICLE' || el.tagName === 'FIGURE';
    const hasBg = cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && cs.backgroundColor !== 'transparent';
    const hasBorder = parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== 'none';
    const hasShadow = cs.boxShadow !== 'none';
    const hasImage = !!el.querySelector('img');
    if (!semantic && !hasBg && !hasBorder && !hasShadow && !hasImage) return;

    // Do not tilt a box that holds form controls, so typing stays steady.
    if (!semantic && el.querySelector('input, select, textarea')) return;

    if (cs.position === 'static') el.classList.add('fx-rel');
    el.classList.add('fx-card');
    found.push(el);
  });

  // Keep only the outermost card when cards are nested.
  const set = new Set(found);
  found.forEach((el) => {
    let p = el.parentElement;
    while (p && p !== root.parentElement) {
      if (set.has(p)) {
        set.delete(el);
        break;
      }
      p = p.parentElement;
    }
  });
  return [...set];
}

export function CardFx() {
  const { pathname } = useLocation();

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!fine.matches || reduced.matches) return;

    const main = document.getElementById('main');
    if (!main) return;

    let active: HTMLElement | null = null;
    let timer = 0;
    let mo: MutationObserver | null = null;

    const reset = (el: HTMLElement | null) => {
      if (!el) return;
      el.classList.remove('is-tilting');
      el.style.removeProperty('--fx-rx');
      el.style.removeProperty('--fx-ry');
      el.style.removeProperty('--fx-mx');
      el.style.removeProperty('--fx-my');
    };

    const onMove = (e: PointerEvent) => {
      const target = e.target as Element | null;
      const card = target?.closest?.('.fx-card') as HTMLElement | null;
      if (active && active !== card) reset(active);
      if (!card || !main.contains(card)) {
        active = null;
        return;
      }
      active = card;
      const r = card.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      const px = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
      const py = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
      card.style.setProperty('--fx-rx', `${((0.5 - py) * 5).toFixed(2)}deg`);
      card.style.setProperty('--fx-ry', `${((px - 0.5) * 6).toFixed(2)}deg`);
      card.style.setProperty('--fx-mx', `${(px * 100).toFixed(1)}%`);
      card.style.setProperty('--fx-my', `${(py * 100).toFixed(1)}%`);
      card.classList.add('is-tilting');
    };

    const onLeave = () => {
      reset(active);
      active = null;
    };

    const scan = () => {
      collectCards(main);
    };

    const scheduleScan = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(scan, 90);
    };

    scheduleScan();
    main.addEventListener('pointermove', onMove, { passive: true });
    main.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointerup', onLeave);

    mo = new MutationObserver((mutations) => {
      if (mutations.some((m) => m.addedNodes.length > 0)) scheduleScan();
    });
    mo.observe(main, { childList: true, subtree: true });

    return () => {
      window.clearTimeout(timer);
      mo?.disconnect();
      main.removeEventListener('pointermove', onMove);
      main.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointerup', onLeave);
      reset(active);
    };
  }, [pathname]);

  return null;
}
