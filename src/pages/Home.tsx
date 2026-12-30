import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/ProductCard';
import { Reveal } from '../components/Reveal';
import { CLIENTS, COMPANY, STATS, TECHNIQUES } from '../data/content';
import { HOME_TABS, PRODUCTS, type CategoryId } from '../data/products';
import { openCatalogueOverlay } from '../lib/catalogue';
import { cn } from '../lib/format';
import { usePageMeta } from '../lib/meta';
import { btnPrimary, btnSecondary } from '../lib/ui';

type TabId = 'all' | CategoryId;

const HERO_SLIDES = [
  {
    image: '/images/prints/caps-navy.jpg',
    name: 'Caps & Headwear',
    methods: 'Embroidery · Appliqué',
    alt: 'Navy cap with an embroidered house-and-stars logo and Dust to Delight text',
  },
  {
    image: '/images/prints/polo-sahyadri.jpg',
    name: 'Polo T-Shirts',
    methods: 'Screen print · DTF',
    alt: 'Black Sahyadri Echoes t-shirt with a mountain print next to a black polo with a printed chest logo',
  },
  {
    image: '/images/prints/tee-orange.jpg',
    name: 'Round-Neck T-Shirts',
    methods: 'Screen print · DTF',
    alt: 'Orange round-neck t-shirt with a navy Camp Half-Blood winged horse print',
  },
  {
    image: '/images/prints/tee-pink.jpg',
    name: 'Graphic T-Shirts',
    methods: 'DTF · Sublimation',
    alt: 'Pink round-neck t-shirt with a red Atarangi Manasa Marathi print',
  },
  {
    image: '/images/prints/tee-quote.jpg',
    name: 'Statement Tees',
    methods: 'Screen print · DTF',
    alt: 'Black round-neck t-shirt with a white Jiyaah Jayena quote print',
  },
  {
    image: '/images/prints/tee-media.jpg',
    name: 'Team T-Shirts',
    methods: 'Screen print · DTF',
    alt: 'Black Media Team t-shirt with a camera graphic and yellow print',
  },
  {
    image: '/images/prints/caps-event.jpg',
    name: 'Event Caps',
    methods: 'Embroidery · Print',
    alt: 'Black cap with a RISE 2025 SKS Welding Systems print',
  },
  {
    image: '/images/prints/mug-cartoon.jpg',
    name: 'Sublimation Mugs',
    methods: 'Sublimation · Full wrap',
    alt: 'White mug printed with cartoon mood stickers: Angry, Achoos, So sleepy and Good morning',
  },
  {
    image: '/images/prints/mug-logo.jpg',
    name: 'Logo Mugs',
    methods: 'Sublimation',
    alt: 'White mug with a blue handle and the Aspireon International Finishing School logo',
  },
  {
    image: '/images/prints/umbrella.jpg',
    name: 'Umbrellas',
    methods: 'Screen print · Digital transfer',
    alt: 'Navy and white umbrella with the Systemagic Printers logo printed on the panel',
  },
];

const SLIDE_INTERVAL_MS = 3200;
const SLIDE_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

/* Intro: cards deal one by one onto each other (last dealt card, the hoodie, sits on top), then the slideshow starts. */
const DEAL_START_MS = 250;
const DEAL_STEP_MS = 150;
const DEAL_DURATION_MS = 750;
const INTRO_TOTAL_MS = DEAL_START_MS + DEAL_STEP_MS * (HERO_SLIDES.length - 1) + DEAL_DURATION_MS + 250;

/* Hero scene cutouts: each item sits at its place in the 1600x693 stage (percent) and glides in from its own side. */
const HERO_MERCH = [
  {
    key: 'umbrella',
    src: '/images/hero/merch-umbrella.webp',
    left: '45.94%',
    top: '45.74%',
    width: '20%',
    shadow: 'drop-shadow(0 10px 14px rgba(41, 50, 65, 0.16))',
    x: '0%',
    y: '-50%',
    r: '8deg',
    delay: '1050ms',
  },
  {
    key: 'tee',
    src: '/images/hero/merch-tee.webp',
    left: '61.31%',
    top: '20.49%',
    width: '18%',
    shadow: 'drop-shadow(0 10px 14px rgba(41, 50, 65, 0.14))',
    x: '0%',
    y: '-35%',
    r: '-6deg',
    delay: '200ms',
  },
  {
    key: 'hoodie',
    src: '/images/hero/merch-hoodie.webp',
    left: '75.5%',
    top: '43.29%',
    width: '20%',
    shadow: 'drop-shadow(0 12px 16px rgba(41, 50, 65, 0.18))',
    x: '30%',
    y: '25%',
    r: '6deg',
    delay: '760ms',
  },
  {
    key: 'cap',
    src: '/images/hero/merch-cap.webp',
    left: '64.38%',
    top: '63.49%',
    width: '17%',
    shadow: 'drop-shadow(0 8px 10px rgba(41, 50, 65, 0.22))',
    x: '-55%',
    y: '25%',
    r: '-10deg',
    delay: '480ms',
  },
];

/* Icons for the four hero stat boxes: experience, clients, items printed, reviews. */
const STAT_ICONS = [
  <>
    <path d="M4.5 7.5 10 3.5l5.5 4L10 16.5l-5.5-9Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="M4.5 7.5h11M8 7.5 10 3.5l2 4" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
  </>,
  <>
    <circle cx="7.5" cy="7" r="2.5" stroke="currentColor" strokeWidth="1.5" />
    <path d="M3 15.5c.6-2.4 2.4-3.6 4.5-3.6s3.9 1.2 4.5 3.6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M13.5 5.5a2.2 2.2 0 0 1 0 4.2M15.6 12.4c.8.5 1.3 1.5 1.6 2.7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
  </>,
  <>
    <path d="M10 3 16 6.3v7.4L10 17l-6-3.3V6.3L10 3Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
    <path d="m4 6.3 6 3.3 6-3.3M10 9.6V17" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
  </>,
  <>
    <path d="m10 3.5 2 4.1 4.5.7-3.3 3.2.8 4.5L10 13.8 6 16l.8-4.5-3.3-3.2 4.5-.7 2-4.1Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
  </>,
];

/* Offsets that fan the dealt cards out behind the top card, like a loose stack. */
const DEAL_STACK = [
  { x: 0, y: 0, r: 0 },
  { x: 7, y: -5, r: -2.5 },
  { x: -6, y: 4, r: 2.5 },
  { x: 11, y: -8, r: -4 },
  { x: -10, y: 7, r: 4 },
  { x: 15, y: -11, r: -5.5 },
  { x: -14, y: 10, r: 5.5 },
  { x: 18, y: -12, r: -6.5 },
  { x: -17, y: 12, r: 6.5 },
  { x: 21, y: -14, r: -7.5 },
];

function dealStyle(index: number): CSSProperties {
  const card = DEAL_STACK[index] ?? DEAL_STACK[0];
  return {
    animationDelay: `${DEAL_START_MS + (HERO_SLIDES.length - 1 - index) * DEAL_STEP_MS}ms`,
    '--deal-x': `${card.x}px`,
    '--deal-y': `${card.y}px`,
    '--deal-r': `${card.r}deg`,
  } as CSSProperties;
}

/** Hero slideshow: a wide "print output" panel. Each slide shows a product photo on one side and its text on the other side. The sides swap on every slide. Images glide in from their own side and the text from the other. */
function HeroSlideshow() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [started, setStarted] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const total = String(HERO_SLIDES.length).padStart(2, '0');

  /* Start the slideshow only when the panel scrolls into view. */
  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setStarted(true);
      return;
    }
    let done = false;
    const check = () => {
      if (done) return;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const visible = Math.min(rect.bottom, vh) - Math.max(rect.top, 0);
      if (rect.height > 0 && visible / rect.height >= 0.35) {
        done = true;
        setStarted(true);
        observer.disconnect();
        window.removeEventListener('scroll', check);
        window.removeEventListener('resize', check);
      }
    };
    const observer = new IntersectionObserver(check, { threshold: 0.35 });
    observer.observe(el);
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    check();
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, []);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      setActive((index) => (index + 1) % HERO_SLIDES.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [paused]);

  return (
    <div
      ref={rootRef}
      className="bg-warm-dots relative flex h-full min-h-[500px] flex-col overflow-hidden px-5 py-6 sm:min-h-[560px] sm:px-7 sm:py-7 lg:min-h-[520px] lg:px-8"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Our Work"
    >
      <div className="flex items-center justify-between">
        <p className="eyebrow text-gunmetal/60">Our Work</p>
        <p className="flex items-baseline gap-1 font-serif text-gunmetal">
          <span className="text-[22px] leading-none">{String(active + 1).padStart(2, '0')}</span>
          <span className="text-[14px] text-gunmetal/45">/ {total}</span>
        </p>
      </div>

      <div className="relative flex min-h-[380px] flex-1 items-center py-3 sm:min-h-[430px] lg:min-h-[430px]">
        <span aria-hidden="true" className="pointer-events-none absolute top-2 left-0 h-3 w-3 border-t border-l border-gunmetal/20" />
        <span aria-hidden="true" className="pointer-events-none absolute right-0 bottom-2 h-3 w-3 border-r border-b border-gunmetal/20" />

        {HERO_SLIDES.map((slide, index) => {
          const isActive = index === active;
          const shown = started && isActive;
          const flipped = index % 2 === 1;
          const number = String(index + 1).padStart(2, '0');
          return (
            <div
              key={slide.image}
              className={cn(
                'absolute inset-0 flex items-center transition-opacity duration-500 motion-reduce:transition-none',
                shown ? 'opacity-100' : 'pointer-events-none opacity-0',
              )}
              aria-hidden={!isActive}
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${HERO_SLIDES.length}`}
            >
              <div className="grid w-full items-center gap-5 md:grid-cols-2 md:gap-7 lg:gap-9">
                {/* Image side: glides in from the side it sits on. */}
                <div
                  className={cn(
                    'flex justify-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:justify-center',
                    flipped ? 'md:order-2' : 'md:order-1',
                    shown
                      ? 'translate-x-0 rotate-0 scale-100 opacity-100'
                      : flipped
                        ? 'translate-x-14 rotate-3 scale-95 opacity-0'
                        : '-translate-x-14 -rotate-3 scale-95 opacity-0',
                  )}
                >
                  <div className="group/img relative w-full max-w-[300px] sm:max-w-[340px] lg:max-w-[380px]">
                    <div
                      aria-hidden="true"
                      className={cn(
                        'absolute inset-0 rounded-2xl bg-white/70 shadow-[0_10px_30px_-12px_rgba(41,50,65,0.35)] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none',
                        flipped ? '-translate-x-2.5 translate-y-3 -rotate-[2.5deg]' : 'translate-x-2.5 translate-y-3 rotate-[2.5deg]',
                      )}
                    />
                    <div className="relative rounded-2xl bg-white p-2.5 shadow-[0_24px_50px_-24px_rgba(41,50,65,0.55)] ring-1 ring-gunmetal/5">
                      <div className="overflow-hidden rounded-xl">
                        <img
                          src={slide.image}
                          alt={slide.alt}
                          width={1024}
                          height={1024}
                          loading="eager"
                          decoding="async"
                          className="aspect-square w-full object-cover object-center transition-transform duration-700 ease-out group-hover/img:scale-[1.05]"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Text side: glides in from the opposite side. */}
                <div
                  className={cn(
                    'flex flex-col items-center text-center transition-all delay-100 duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:items-start md:text-left',
                    flipped ? 'md:order-1' : 'md:order-2',
                    shown
                      ? 'translate-x-0 opacity-100'
                      : flipped
                        ? '-translate-x-10 opacity-0'
                        : 'translate-x-10 opacity-0',
                  )}
                >
                  <span aria-hidden="true" className="font-serif text-[44px] leading-none text-gunmetal/15 sm:text-[56px] lg:text-[64px]">
                    {number}
                  </span>
                  <div className="mt-2 flex items-center gap-2">
                    <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-sienna" />
                    <span className="text-[13px] font-extrabold tracking-[0.2em] text-yinmn uppercase">Printed on</span>
                  </div>
                  <h3 className="mt-2 max-w-[16ch] font-serif text-[27px] leading-[1.08] tracking-tight text-gunmetal sm:text-[32px] lg:text-[38px]">
                    {slide.name}
                  </h3>
                  <p className="mt-2.5 text-[15px] leading-relaxed font-medium text-muted sm:text-[16px]">{slide.methods}</p>
                  <span aria-hidden="true" className="mt-4 block h-0.5 w-12 rounded-full bg-sienna" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div
        className={cn(
          'relative z-10 mt-4 flex flex-wrap items-center justify-center gap-2 sm:mt-5 sm:gap-2.5',
          started ? 'hero-enter' : 'opacity-0',
        )}
        style={{ animationDelay: '300ms' }}
      >
        {HERO_SLIDES.map((slide, index) => {
          const isActive = index === active;
          return (
            <button
              key={slide.image}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Show ${slide.name}`}
              aria-current={isActive}
              className={cn(
                'relative h-11 w-11 overflow-hidden rounded-lg transition-all duration-300 motion-reduce:transition-none sm:h-12 sm:w-12',
                isActive
                  ? 'scale-105 ring-2 ring-yinmn ring-offset-2 ring-offset-[#f0e7d8]'
                  : 'opacity-65 hover:-translate-y-0.5 hover:opacity-100',
              )}
            >
              <img
                src={slide.image}
                alt=""
                width={96}
                height={96}
                loading="eager"
                decoding="async"
                className="h-full w-full object-cover object-center"
              />
              {isActive && (
                <span
                  key={active}
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-[3px] origin-left bg-sienna"
                  style={{
                    animation: `slide-progress ${SLIDE_INTERVAL_MS}ms linear forwards`,
                    animationPlayState: paused ? 'paused' : 'running',
                  }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function matchesQuery(product: (typeof PRODUCTS)[number], query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [product.name, product.shortDescription, product.cardLabel, product.categoryLabel, product.specLine ?? '', ...product.keywords]
    .join(' ')
    .toLowerCase()
    .includes(q);
}

export function Home() {
  usePageMeta(
    'Systemagic Printers — Custom B2B Printing & Corporate Merchandise, Pune',
    'Factory-direct corporate apparel, caps, umbrellas and laptop backpacks from Systemagic Printers, Pune. Pantone true-colour matching, 24–48h digital mockups and MOQ-ready bulk pricing.',
  );

  const heroRef = useRef<HTMLElement>(null);
  const [activeTab, setActiveTab] = useState<TabId>('all');
  const [query, setQuery] = useState('');

  /* Hero parallax: the scene moves a little slower than the page while scrolling. */
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, -rect.top / Math.max(1, rect.height)));
      el.style.setProperty('--hero-shift', `${(progress * rect.height * 0.02).toFixed(2)}px`);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  const filtered = useMemo(() => {
    return PRODUCTS.filter((product) => {
      if (activeTab !== 'all' && product.category !== activeTab) return false;
      return matchesQuery(product, query);
    });
  }, [activeTab, query]);

  return (
    <>
      {/* ---------- HERO ---------- */}
      <section
        ref={heroRef}
        className="isolate overflow-hidden border-b border-line bg-[#f1e8da] xl:relative xl:aspect-[1600/693] xl:bg-[#d9c5a7]"
      >
        {/* Below xl the scene sits on top; from xl it fills the hero behind the copy. */}
        <div className="relative aspect-[4/3] w-full overflow-hidden sm:aspect-[1600/693] xl:absolute xl:inset-0 xl:aspect-auto xl:h-full">
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] hidden h-1.5 bg-[linear-gradient(90deg,#ee6c4d,#98c1d9,#3d5a80)] xl:block" />
          <div
            role="img"
            aria-label="Systemagic branded t-shirt, cap, hoodie and umbrella in a warm display scene"
            className="hero-scene absolute inset-0"
          >
            <img
              src="/images/hero/branded-merch-display-empty.webp"
              alt=""
              width={1600}
              height={693}
              loading="eager"
              decoding="async"
              className="h-full w-full object-cover object-[70%_center] xl:object-left"
            />
            {HERO_MERCH.map((item) => (
              <img
                key={item.key}
                src={item.src}
                alt=""
                width={640}
                height={640}
                loading="eager"
                decoding="async"
                className="merch-item absolute h-auto"
                style={
                  {
                    left: item.left,
                    top: item.top,
                    width: item.width,
                    filter: item.shadow,
                    '--merch-x': item.x,
                    '--merch-y': item.y,
                    '--merch-r': item.r,
                    animationDelay: item.delay,
                  } as CSSProperties
                }
              />
            ))}
          </div>
          {/* Mobile-only scrim so overlaid copy stays readable. */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-black/15 to-transparent xl:hidden" aria-hidden="true" />

          {/* Mobile-only: heading + body overlaid on the image. */}
          <div className="absolute inset-x-0 top-0 z-10 px-5 pt-16 xl:hidden">
            <div className="max-w-[85%]">
              <h1
                className="hero-enter mt-3 font-serif text-[30px] leading-[1.06] tracking-[-0.01em] text-white drop-shadow-lg sm:text-[36px]"
                style={{ animationDelay: '438ms' }}
              >
                Precision. Efficiency.
                <br />
                Your Branded Fleet.
              </h1>
              <p
                className="hero-enter mt-3 max-w-[50ch] text-[14px] leading-relaxed text-white/85 drop-shadow"
                style={{ animationDelay: '625ms' }}
              >
                Factory-direct corporate apparel, caps, umbrellas, and laptop backpacks with Pantone
                true-colour matching, 24–48h digital mockups, and MOQ-ready bulk pricing.
              </p>
            </div>
          </div>
        </div>

        {/* Desktop (xl): full copy overlaid on the image. */}
        <div className="hidden xl:flex xl:absolute xl:inset-0 xl:items-center xl:px-12">
          <div className="w-full max-w-[min(46%,540px)]">
            <p
              className="hero-enter eyebrow inline-flex items-center gap-2 rounded-full border border-sienna/30 bg-white/70 px-3.5 py-1.5 text-sienna shadow-[0_8px_20px_-14px_rgba(41,50,65,0.5)] backdrop-blur"
              style={{ animationDelay: '250ms' }}
            >
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-sienna" />
              Custom B2B Printing &amp; Corporate Merchandise
            </p>
            <h1
              className="hero-enter mt-4 font-serif text-[44px] leading-[1.06] tracking-[-0.01em] text-gunmetal 2xl:text-[46px]"
              style={{ animationDelay: '438ms' }}
            >
              Precision. Efficiency.
              <br />
              Your Branded Fleet.
            </h1>
            <p
              className="hero-enter mt-5 max-w-[50ch] text-[14.5px] leading-relaxed text-gunmetal/75"
              style={{ animationDelay: '625ms' }}
            >
              Factory-direct corporate apparel, caps, umbrellas, and laptop backpacks with Pantone
              true-colour matching, 24–48h digital mockups, and MOQ-ready bulk pricing.
            </p>

            <div className="hero-enter mt-7 flex flex-wrap items-center gap-3" style={{ animationDelay: '813ms' }}>
              <button
                type="button"
                className={btnPrimary}
                onClick={() =>
                  document.getElementById('featured')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
              >
                Browse Featured Products
                <span aria-hidden="true">→</span>
              </button>
              <button type="button" onClick={() => openCatalogueOverlay()} className={btnSecondary}>
                Explore 17-Item Catalogue
                <span aria-hidden="true">→</span>
              </button>
            </div>

            <div className="hero-enter mt-8" style={{ animationDelay: '1000ms' }}>
              <div className="grid grid-cols-4 gap-2">
                {STATS.map((stat, index) => (
                  <div
                    key={stat.label}
                    className="hover-lift rounded-xl border border-white/80 bg-white/85 px-3 py-2.5 shadow-[0_8px_20px_-16px_rgba(41,50,65,0.35)] backdrop-blur-[2px] hover:border-sienna/40 hover:bg-white"
                  >
                    <svg
                      viewBox="0 0 20 20"
                      fill="none"
                      aria-hidden="true"
                      className="h-4 w-4 text-[#e0a13a]"
                    >
                      {STAT_ICONS[index]}
                    </svg>
                    <p className="mt-2 text-[17px] font-extrabold leading-none tracking-[-0.01em] text-gunmetal">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-[12.5px] leading-snug text-muted">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile-only: buttons + stats below the image. */}
        <div className="px-5 py-6 xl:hidden">
          <div className="hero-enter flex flex-wrap items-center gap-3" style={{ animationDelay: '813ms' }}>
            <button
              type="button"
              className={btnPrimary}
              onClick={() =>
                document.getElementById('featured')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
            >
              Browse Featured Products
              <span aria-hidden="true">→</span>
            </button>
            <button type="button" onClick={() => openCatalogueOverlay()} className={btnSecondary}>
              Explore 17-Item Catalogue
              <span aria-hidden="true">→</span>
            </button>
          </div>

          <div className="hero-enter mt-6" style={{ animationDelay: '1000ms' }}>
            <div className="grid grid-cols-2 gap-2">
              {STATS.map((stat, index) => (
                <div
                  key={stat.label}
                  className="rounded-xl border border-white/80 bg-white/85 px-3 py-2.5 shadow-[0_8px_20px_-16px_rgba(41,50,65,0.35)] backdrop-blur-[2px]"
                >
                  <svg
                    viewBox="0 0 20 20"
                    fill="none"
                    aria-hidden="true"
                    className="h-4 w-4 text-[#e0a13a]"
                  >
                    {STAT_ICONS[index]}
                  </svg>
                  <p className="mt-2 text-[16px] font-extrabold leading-none tracking-[-0.01em] text-gunmetal">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-[12.5px] leading-snug text-muted">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ---------- OUR WORK (moved below the hero for now) ---------- */}
      <section className="border-b border-line bg-white">
        <div className="container-page py-10 sm:py-12 lg:py-14">
          <div className="overflow-hidden rounded-2xl border border-line shadow-[0_20px_50px_-28px_rgba(41,50,65,0.5)] ring-1 ring-gunmetal/5">
            <HeroSlideshow />
          </div>
        </div>
      </section>

      {/* ---------- FEATURED PRODUCTS ---------- */}
      <section id="featured" className="scroll-mt-24 bg-white">
        <div className="container-page py-14 sm:py-16 lg:py-20">
          <Reveal className="text-center">
            <p className="eyebrow inline-flex items-center gap-2 rounded-full border border-sienna/25 bg-sienna/10 px-3.5 py-1.5 text-sienna">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-sienna" />
              Best sellers
            </p>
            <h2 className="mt-3 font-serif text-[28px] tracking-[0.04em] text-gunmetal sm:text-[34px]">
              FEATURED PRODUCTS
            </h2>
            <span aria-hidden="true" className="mx-auto mt-3 block h-1 w-16 rounded-full bg-[linear-gradient(90deg,#ee6c4d,#98c1d9)]" />
            <p className="mx-auto mt-3 max-w-2xl text-[14px] leading-relaxed text-muted sm:text-[15px]">
              Indicative starting INR prices and MOQs. Click a card to add MOQ units to your Quote Bag.
            </p>
          </Reveal>

          <div className="mt-8 border-b border-line">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div
                role="tablist"
                aria-label="Product categories"
                className="no-scrollbar -mx-5 flex gap-6 overflow-x-auto px-5 lg:mx-0 lg:gap-7 lg:px-0"
              >
                {HOME_TABS.map((tab) => {
                  const selected = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        'relative whitespace-nowrap pb-3 text-[14px] font-bold transition-colors duration-200',
                        selected ? 'text-sienna' : 'text-gunmetal/65 hover:text-gunmetal',
                      )}
                    >
                      {tab.label}
                      <span
                        aria-hidden="true"
                        className={cn(
                          'absolute inset-x-0 bottom-0 h-[2px] rounded-full transition-colors duration-200',
                          selected ? 'bg-sienna' : 'bg-transparent',
                        )}
                      />
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full pb-0 lg:w-[270px] lg:shrink-0 lg:pb-2.5">
                <label htmlFor="featured-search" className="sr-only">
                  Search products
                </label>
                <svg
                  viewBox="0 0 20 20"
                  fill="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted lg:top-[calc(50%-5px)]"
                >
                  <circle cx="9" cy="9" r="5.5" stroke="currentColor" strokeWidth="1.5" />
                  <path d="m13.2 13.2 3.3 3.3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                <input
                  id="featured-search"
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search hoodies, caps, 900D..."
                  className="w-full rounded-md border border-line bg-white py-2.5 pl-9 pr-3 text-[14px] text-gunmetal placeholder:text-muted/65 transition-colors focus:border-yinmn focus:outline-none"
                />
              </div>
            </div>
          </div>

          {filtered.length > 0 ? (
            <div className="mx-auto mt-7 grid max-w-[1080px] grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4 lg:gap-5">
              {filtered.map((product, index) => (
                <Reveal key={product.slug} delay={(index % 3) * 60} className="h-full">
                  <ProductCard product={product} />
                </Reveal>
              ))}
            </div>
          ) : (
            <div className="mt-10 rounded-lg border border-dashed border-[#cbd8e3] bg-mist px-6 py-12 text-center">
              <p className="font-serif text-[20px] text-gunmetal">No products match your search.</p>
              <p className="mt-2 text-[14.5px] text-muted">
                Try a different keyword, or clear the search to see all 15 products.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setActiveTab('all');
                }}
                className="mt-5 rounded-md border border-sienna/45 px-4 py-2 text-[14px] font-semibold text-sienna transition-colors hover:bg-sienna hover:text-white"
              >
                Clear search
              </button>
            </div>
          )}

          <p className="mt-7 text-center text-[14.5px] text-muted">
            Prices are indicative starting prices per piece and exclude GST. Final pricing is confirmed in your
            written quotation.{' '}
            <button
              type="button"
              onClick={() => openCatalogueOverlay()}
              className="font-medium text-yinmn hover:underline"
            >
              View the complete catalogue →
            </button>
          </p>
        </div>
      </section>

      {/* ---------- CAPABILITIES TEASER ---------- */}
      <section className="relative overflow-hidden border-y border-[#dbe8f1] bg-[linear-gradient(180deg,#f5fafc_0%,#eaf4fa_100%)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(152,193,217,0.35),transparent_65%)]"
        />
        <div className="container-page relative grid gap-8 py-14 sm:py-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <Reveal>
            <p className="eyebrow title-accent text-yinmn">Capabilities</p>
            <h2 className="mt-3 font-serif text-[28px] leading-[1.15] text-gunmetal sm:text-[34px]">
              Six printing methods.
              <br />
              One accountable factory.
            </h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-gunmetal/70">
              Automatic screen printing carousels, multi-head computerized embroidery, industrial DTF lines
              and large-format sublimation — all under one roof at our Mandai works in Pune.
            </p>
            <Link
              to="/capabilities"
              className="mt-6 inline-flex items-center gap-2 text-[14.5px] font-semibold text-yinmn transition-colors hover:text-yinmn-dark"
            >
              Explore capabilities <span aria-hidden="true">→</span>
            </Link>
          </Reveal>

          <div className="grid gap-x-8 gap-y-1 sm:grid-cols-2">
            {TECHNIQUES.map((technique, index) => (
              <Reveal key={technique.slug} delay={(index % 2) * 60}>
                <Link
                  to={`/capabilities#${technique.slug}`}
                  className="group flex items-start gap-4 rounded-xl border-b border-[#cbdce8] px-2 py-4 transition-all duration-200 hover:border-transparent hover:bg-white hover:shadow-[0_12px_28px_-18px_rgba(41,50,65,0.5)]"
                >
                  <span className="mt-0.5 font-serif text-[15px] text-sienna transition-transform duration-200 group-hover:translate-x-0.5">0{index + 1}</span>
                  <span>
                    <span className="block font-serif text-[19px] text-gunmetal transition-colors group-hover:text-yinmn">
                      {technique.name}
                    </span>
                    <span className="mt-0.5 block text-[15px] leading-relaxed text-muted">{technique.tagline}</span>
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- CLIENT STRIP ---------- */}
      <section className="relative overflow-hidden bg-white">
        <div className="container-page py-12 sm:py-14">
          <Reveal className="text-center">
            <p className="eyebrow title-accent justify-center text-yinmn">Trusted by corporate teams</p>
            <h2 className="mt-3 font-serif text-[24px] text-gunmetal sm:text-[28px]">
              Trusted by 240+ IT firms, corporates &amp; institutions
            </h2>
          </Reveal>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {CLIENTS.slice(0, 10).map((client) => (
              <div
                key={client.name}
                className="flex h-[72px] items-center justify-center rounded-xl border border-line bg-white px-4 shadow-[0_6px_18px_-14px_rgba(41,50,65,0.4)] transition-all duration-300 hover:-translate-y-0.5 hover:border-yinmn/25 hover:shadow-[0_12px_26px_-14px_rgba(41,50,65,0.45)]"
              >
                <img
                  src={client.logo}
                  alt={`${client.name} logo`}
                  loading="lazy"
                  className="max-h-10 w-auto max-w-[140px] object-contain opacity-80 grayscale transition duration-300 hover:opacity-100 hover:grayscale-0"
                />
              </div>
            ))}
          </div>
          <p className="mt-6 text-center text-[15px] text-muted">
            <Link to="/clients" className="font-medium text-yinmn hover:underline">
              See client stories and verified reviews →
            </Link>
          </p>
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="bg-dark-dots relative overflow-hidden text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-20 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(238,108,77,0.35),transparent_65%)]"
        />
        <div className="container-page relative flex flex-col items-start justify-between gap-6 py-12 sm:py-14 lg:flex-row lg:items-center">
          <div>
            <p className="eyebrow text-powder">Request a quotation</p>
            <h2 className="mt-2 max-w-xl font-serif text-[26px] leading-[1.2] sm:text-[32px]">
              Ready for factory-direct bulk pricing?
            </h2>
            <p className="mt-2 max-w-xl text-[14.5px] leading-relaxed text-white/70">
              Send your logo artwork and quantities. Our Pune technical sales managers respond within 2 to 4
              business hours with volume tiers and free digital mockups.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/quote"
              className="btn-shine inline-flex items-center justify-center rounded-full bg-sienna px-6 py-3 text-[14.5px] font-bold text-white shadow-[0_12px_26px_-10px_rgba(0,0,0,0.6)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#d85a3b]"
            >
              Request Final Quote
              <span aria-hidden="true">→</span>
            </Link>
            <a
              href={`tel:${COMPANY.phoneMandaiRaw}`}
              className="inline-flex items-center justify-center rounded-full border-[1.5px] border-white/50 bg-white/5 px-6 py-3 text-[14.5px] font-bold text-white backdrop-blur transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:text-gunmetal"
            >
              Call {COMPANY.phoneMandai}
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
