import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Accordion } from '../components/Accordion';
import { ProductCard } from '../components/ProductCard';
import { QuoteEnquiryModal } from '../components/QuoteEnquiryModal';
import { Reveal } from '../components/Reveal';
import { FAQS } from '../data/content';
import { PRODUCTS, getProduct, type CategoryId } from '../data/products';
import { useQuoteBag } from '../lib/bag';
import { openCatalogueOverlay } from '../lib/catalogue';
import { ACCEPTED_ARTWORK, MAX_ARTWORK_FILES, MAX_ARTWORK_MB, cn, formatINR } from '../lib/format';
import { usePageMeta } from '../lib/meta';
import { showToast } from '../lib/toast';
import { NotFound } from './NotFound';

const MAX_QTY = 100000;

const CATEGORY_PANEL: Record<CategoryId, string> = {
  bags: '#f8c9a2',
  caps: '#f4c4bf',
  umbrellas: '#cbb9e6',
  apparel: '#f5b78e',
};

type DetailTab = 'description' | 'specs' | 'custom' | 'ordering' | 'faqs';

const DETAIL_TABS: { id: DetailTab; label: string }[] = [
  { id: 'description', label: 'Description' },
  { id: 'specs', label: 'Specifications' },
  { id: 'custom', label: 'Customisation' },
  { id: 'ordering', label: 'Ordering' },
  { id: 'faqs', label: 'FAQs' },
];

const CHIP_BASE =
  'inline-flex items-center justify-center rounded-full border px-3.5 py-1.5 text-[14.5px] font-medium transition-colors duration-200';
const CHIP_ON = 'border-gunmetal bg-gunmetal text-white';
const CHIP_OFF = 'border-gunmetal/15 bg-white text-gunmetal/75 hover:border-gunmetal/50 hover:text-gunmetal';
const FIELD_LABEL = 'text-[14.5px] font-semibold uppercase tracking-[0.16em] text-gunmetal/60';

export function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const product = getProduct(slug ?? '');

  usePageMeta(
    product ? `${product.name} — ${product.categoryLabel} | Systemagic Printers` : 'Product not found — Systemagic Printers',
    product?.shortDescription,
  );

  const { artwork, addArtwork, removeArtwork, addItem } = useQuoteBag();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeImage, setActiveImage] = useState(0);
  const [colour, setColour] = useState('');
  const [size, setSize] = useState('');
  const [method, setMethod] = useState('');
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<DetailTab>('description');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  // Reset selections when the product changes (for example via a related product link).
  const productSlug = product?.slug;
  useEffect(() => {
    if (!product) return;
    setActiveImage(0);
    setColour(product.colours[0]?.name ?? '');
    setSize(product.sizes[0] ?? '');
    setMethod(product.methods[0] ?? '');
    setQty(product.moq ?? 50);
    setTab('description');
    setLightboxOpen(false);
    setZoomed(false);
    setEnquiryOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productSlug]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setLightboxOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen]);

  const related = useMemo(() => {
    if (!product) return [];
    const sameCategory = PRODUCTS.filter((p) => p.category === product.category && p.slug !== product.slug);
    const others = PRODUCTS.filter((p) => p.category !== product.category && p.slug !== product.slug);
    return [...sameCategory, ...others].slice(0, 3);
  }, [product]);

  if (!product) return <NotFound />;

  const verified = product.verifiedPricing && product.price != null && product.moq != null;
  const minimumQty = product.moq ?? 1;
  const gallery = product.gallery.length > 0 ? product.gallery : [product.image];
  const activeIndex = Math.min(activeImage, gallery.length - 1);
  const currentImage = gallery[activeIndex];
  const categoryCrumb = product.categoryLabel;
  const panelColour = CATEGORY_PANEL[product.category];

  const productIndex = PRODUCTS.findIndex((p) => p.slug === product.slug);
  const prevProduct = PRODUCTS[(productIndex - 1 + PRODUCTS.length) % PRODUCTS.length];
  const nextProduct = PRODUCTS[(productIndex + 1) % PRODUCTS.length];

  const clampQty = (value: number) => {
    if (!Number.isFinite(value)) return minimumQty;
    return Math.min(MAX_QTY, Math.max(minimumQty, Math.floor(value)));
  };

  const handleAddToBag = () => {
    if (!verified || product.moq == null) return;
    const finalQty = clampQty(qty);
    addItem({
      slug: product.slug,
      qty: finalQty,
      colour: product.colours.length > 0 ? colour : undefined,
      size: product.sizes.length > 0 ? size : undefined,
      method: method || undefined,
    });
    showToast(`Added ${finalQty} × ${product.name} to your Quote Bag.`);
  };

  const openEnquiry = () => {
    setQty((value) => clampQty(Number(value)));
    setEnquiryOpen(true);
  };

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const { added, skipped } = addArtwork(Array.from(files));
    if (added > 0) showToast(`${added} artwork file${added === 1 ? '' : 's'} attached to your quote request.`);
    if (skipped.length > 0) showToast(`Skipped: ${skipped.join('; ')}`, 'error');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const specRows: { label: string; value: string }[] =
    product.specs.length > 0
      ? product.specs
      : [
          { label: 'Product', value: product.name },
          { label: 'Category', value: product.categoryLabel },
          {
            label: 'Branding options',
            value: `${product.methods.join(', ')} — confirmed on your quotation`,
          },
          {
            label: 'Sizes',
            value: product.sizes.length > 0 ? product.sizes.join(', ') : product.sizeNote ?? 'Confirmed on your quotation',
          },
          { label: 'MOQ', value: 'Confirmed on your quotation' },
          { label: 'Starting price', value: 'Price on request' },
        ];

  const orderingRows: { label: string; value: string }[] = [
    {
      label: 'Minimum order quantity',
      value: verified
        ? `${product.moq} pieces${product.moqNote ? ` (${product.moqNote})` : ''}.`
        : 'Confirmed on your written quotation.',
    },
    {
      label: 'Indicative pricing',
      value: verified
        ? `${formatINR(product.price!)} per piece (indicative), exclusive of GST. The final price is confirmed in your quotation, which is valid for 15 days.`
        : 'Price on request. The final price is confirmed in your written quotation, which is valid for 15 days.',
    },
    {
      label: 'Digital proof',
      value:
        'A digital mockup with placement and Pantone colour references is shared in 24–48 hours. Production starts after your written sign-off.',
    },
    {
      label: 'Production time',
      value:
        'Standard turnaround is 5–7 business days after proof confirmation. Rush batches in 46–72 hours are subject to production capacity verification and rush charges.',
    },
    {
      label: 'Delivery',
      value:
        'Doorstep commercial delivery across Pune and PCMC, and shipping across India. Delivery location and freight are confirmed in your quotation.',
    },
    {
      label: 'Invoicing',
      value: '100% B2B GST tax invoice with HSN code for input tax credit.',
    },
  ];

  const productFaqs = [
    {
      q: `What is the minimum order quantity for ${product.name}?`,
      a: verified
        ? `The published MOQ for ${product.name} is ${product.moq} pieces${product.moqNote ? ` (${product.moqNote})` : ''}. You can add MOQ units to your Quote Bag and change the quantity there.`
        : `The MOQ for ${product.name} is confirmed on your written quotation. Add the item to a quote request with your indicative quantity and our sales desk will confirm the minimum with your pricing.`,
    },
    {
      q: `Can ${product.name} be branded with our logo?`,
      a: `Yes. Supported branding options shown for this product: ${product.methods.join(', ')}. Our prepress team shares a digital mockup with logo placement and Pantone colour references before production.`,
    },
    { q: 'Can I upload my own artwork?', a: FAQS[2].a },
    { q: 'How long does production take?', a: FAQS[5].a },
    { q: 'How is pricing calculated?', a: FAQS[4].a },
  ];

  return (
    <>
      <div className="bg-white pb-24 lg:pb-0">
        {/* Breadcrumb + back link */}
        <div className="container-page pt-5 sm:pt-7">
          <div className="flex items-center justify-between gap-4">
            <nav aria-label="Breadcrumb" className="min-w-0">
              <ol className="flex flex-wrap items-center gap-1.5 text-[14.5px] font-semibold uppercase tracking-[0.14em] text-muted">
                <li>
                  <Link to="/" className="transition-colors hover:text-gunmetal">
                    Home
                  </Link>
                </li>
                <li aria-hidden="true" className="text-muted/40">
                  /
                </li>
                <li>
                  <Link to="/catalogue" className="transition-colors hover:text-gunmetal">
                    Catalogue
                  </Link>
                </li>
                <li aria-hidden="true" className="text-muted/40">
                  /
                </li>
                <li className="truncate text-gunmetal/70">{categoryCrumb}</li>
              </ol>
            </nav>
            <Link
              to={`/catalogue?category=${product.category}`}
              className="inline-flex shrink-0 items-center gap-2 text-[14.5px] font-semibold uppercase tracking-[0.14em] text-gunmetal/70 transition-colors hover:text-sienna"
            >
              <span aria-hidden="true">←</span> Back
            </Link>
          </div>
        </div>

        <div className="container-page mt-4 sm:mt-5">
          <div className="grid gap-7 lg:grid-cols-[1.04fr_0.96fr] lg:items-start lg:gap-10 xl:gap-14">
            {/* ---------- GALLERY ---------- */}
            <div className="lg:sticky lg:top-[88px]">
              <div className="rounded-[1.75rem] p-2.5 sm:rounded-[2.25rem] sm:p-3" style={{ backgroundColor: panelColour }}>
                <div className="relative overflow-hidden rounded-[1.4rem] sm:rounded-[1.8rem]">
                  <button
                    type="button"
                    onClick={() => {
                      setLightboxOpen(true);
                      setZoomed(false);
                    }}
                    className="group block aspect-[4/5] w-full cursor-zoom-in overflow-hidden sm:aspect-[4/3] lg:aspect-[4/5]"
                    aria-label={`Open larger image of ${product.name}`}
                  >
                    <img
                      key={currentImage}
                      src={currentImage}
                      alt={`${product.name} — image ${activeIndex + 1} of ${gallery.length}`}
                      loading="eager"
                      className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03] motion-reduce:transition-none"
                    />
                  </button>

                  {gallery.length > 1 && (
                    <div className="absolute left-3 top-3 flex flex-col gap-2 sm:left-4 sm:top-4">
                      {gallery.map((image, index) => (
                        <button
                          key={image + index}
                          type="button"
                          onClick={() => setActiveImage(index)}
                          aria-label={`Show image ${index + 1} of ${product.name}`}
                          aria-current={index === activeIndex}
                          className={cn(
                            'h-12 w-12 overflow-hidden rounded-lg border-2 bg-white/70 shadow-sm transition-all duration-200 sm:h-16 sm:w-16',
                            index === activeIndex
                              ? 'border-white opacity-100 ring-1 ring-gunmetal/20'
                              : 'border-transparent opacity-70 hover:opacity-100',
                          )}
                        >
                          <img src={image} alt="" loading="lazy" className="h-full w-full object-cover" />
                        </button>
                      ))}
                    </div>
                  )}

                  <span className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1.5 font-serif text-[15px] leading-none text-gunmetal backdrop-blur sm:bottom-4 sm:left-4 sm:text-[15px]">
                    {String(activeIndex + 1).padStart(2, '0')}{' '}
                    <span className="text-gunmetal/40">/ {String(gallery.length).padStart(2, '0')}</span>
                  </span>
                  <span className="pointer-events-none absolute bottom-4 right-4 hidden rounded-full bg-white/90 px-3 py-1.5 text-[14px] font-semibold uppercase tracking-[0.12em] text-gunmetal backdrop-blur sm:inline-flex">
                    Click to zoom
                  </span>
                </div>
              </div>
            </div>

            {/* ---------- INFO ---------- */}
            <div className="pb-1 lg:pt-1">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[14.5px] font-semibold uppercase tracking-[0.18em] text-gunmetal/50">
                <Link
                  to={`/catalogue?category=${product.category}`}
                  className="text-sienna transition-colors hover:text-gunmetal"
                >
                  {product.categoryLabel}
                </Link>
                {product.productCode && (
                  <>
                    <span aria-hidden="true" className="h-1 w-1 rounded-full bg-sienna" />
                    <span>{product.productCode}</span>
                  </>
                )}
              </p>

              <h1 className="mt-2.5 font-serif text-[34px] leading-[1.02] tracking-[-0.01em] text-gunmetal sm:text-[44px] lg:text-[46px] xl:text-[52px]">
                {product.name}
              </h1>
              {product.alias && <p className="mt-2 text-[14.5px] text-muted">Also known as: {product.alias}</p>}
              <p className="mt-3.5 max-w-[48ch] text-[15px] leading-relaxed text-gunmetal/70">
                {product.shortDescription}
              </p>

              {/* Price */}
              <div className="mt-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-2.5 border-t border-gunmetal/10 pt-5">
                {verified ? (
                  <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span className="font-serif text-[28px] leading-none text-gunmetal sm:text-[32px]">
                      {formatINR(product.price!)}
                    </span>
                    <span className="text-[14px] text-muted">/ pc · indicative</span>
                  </p>
                ) : (
                  <p className="font-serif text-[26px] leading-none text-gunmetal sm:text-[28px]">Price on request</p>
                )}
                <span className="rounded-full border border-sienna/35 bg-sienna/10 px-3 py-1.5 text-[14.5px] font-semibold uppercase tracking-[0.12em] text-sienna">
                  {verified ? `MOQ ${product.moq} pcs${product.moqNote ? ' *' : ''}` : 'MOQ on request'}
                </span>
              </div>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">
                {verified
                  ? 'Starting price per piece · exclusive of GST · final price confirmed in your quotation'
                  : 'Quoted after we review your specification, quantity and artwork'}
                {verified && product.moqNote ? ` · * MOQ ${product.moqNote}.` : ''}
              </p>

              {/* Configurator */}
              <div className="mt-6 rounded-[1.6rem] border border-gunmetal/10 bg-cream/60 p-3.5 sm:p-4">
                <div className="flex items-center justify-between gap-3 px-1.5 pb-3">
                  <p className="font-serif text-[17px] italic leading-none text-gunmetal">Make it yours</p>
                  <span className="text-[14px] font-semibold uppercase tracking-[0.16em] text-gunmetal/45">
                    Personalise your order
                  </span>
                </div>

                <div className="divide-y divide-gunmetal/10 rounded-[1.2rem] bg-white px-4 sm:px-5">
                  {/* 01 Colour */}
                  <div className="py-4">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="flex items-baseline gap-2">
                        <span className="font-serif text-[15px] italic leading-none text-sienna">01</span>
                        <span className={FIELD_LABEL}>Colour</span>
                      </p>
                      {product.colours.length > 0 && (
                        <p className="font-serif text-[15px] italic leading-none text-gunmetal">{colour}</p>
                      )}
                    </div>
                    {product.colours.length > 0 ? (
                      <div
                        className="mt-3 flex flex-wrap items-center gap-3"
                        role="group"
                        aria-label="Choose a colour"
                      >
                        {product.colours.map((option) => {
                          const selected = colour === option.name;
                          return (
                            <button
                              key={option.name}
                              type="button"
                              onClick={() => setColour(option.name)}
                              aria-pressed={selected}
                              aria-label={option.name}
                              title={option.name}
                              className={cn(
                                'h-9 w-9 rounded-full border border-black/10 transition-all duration-200',
                                selected ? 'ring-2 ring-sienna ring-offset-2 ring-offset-white' : 'hover:scale-110',
                              )}
                              style={{ backgroundColor: option.hex }}
                            />
                          );
                        })}
                      </div>
                    ) : (
                      <p className="mt-3 rounded-xl bg-cream/70 px-4 py-3 text-[14px] leading-relaxed text-gunmetal/75">
                        {product.colourNote ?? 'Colour options confirmed on your quotation.'}
                      </p>
                    )}
                    {product.colours.length > 0 && product.colourNote && (
                      <p className="mt-2.5 text-[15px] leading-relaxed text-muted">{product.colourNote}</p>
                    )}
                  </div>

                  {/* 02 Size */}
                  <div className="py-4">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="flex items-baseline gap-2">
                        <span className="font-serif text-[15px] italic leading-none text-sienna">02</span>
                        <span className={FIELD_LABEL}>Size</span>
                      </p>
                      {product.sizes.length > 0 && (
                        <p className="font-serif text-[15px] italic leading-none text-gunmetal">{size}</p>
                      )}
                    </div>
                    {product.sizes.length > 0 ? (
                      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Choose a size">
                        {product.sizes.map((option) => {
                          const selected = size === option;
                          return (
                            <button
                              key={option}
                              type="button"
                              onClick={() => setSize(option)}
                              aria-pressed={selected}
                              className={cn(
                                'min-w-[48px] rounded-full border px-4 py-2 text-[15px] font-medium transition-colors duration-200',
                                selected ? CHIP_ON : CHIP_OFF,
                              )}
                            >
                              {option}
                            </button>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="mt-3 flex items-start gap-2.5 rounded-xl bg-cream/70 px-4 py-3 text-[14px] leading-relaxed text-gunmetal/75">
                        <svg
                          viewBox="0 0 20 20"
                          fill="none"
                          aria-hidden="true"
                          className="mt-0.5 h-4 w-4 shrink-0 text-sienna"
                        >
                          <path
                            d="M3 14.5 14.5 3l2.5 2.5L5.5 17 3 14.5Z"
                            stroke="currentColor"
                            strokeWidth="1.4"
                            strokeLinejoin="round"
                          />
                          <path
                            d="m6.5 11 1.5 1.5M9 8.5l1.5 1.5M11.5 6 13 7.5"
                            stroke="currentColor"
                            strokeWidth="1.4"
                            strokeLinecap="round"
                          />
                        </svg>
                        <span>{product.sizeNote ?? 'Size confirmed on your quotation.'}</span>
                      </p>
                    )}
                    {product.sizes.length > 0 && product.sizeNote && (
                      <p className="mt-2.5 text-[15px] leading-relaxed text-muted">{product.sizeNote}</p>
                    )}
                  </div>

                  {/* 03 Branding method */}
                  <div className="py-4">
                    <p className="flex items-baseline gap-2">
                      <span className="font-serif text-[15px] italic leading-none text-sienna">03</span>
                      <span className={FIELD_LABEL}>Branding method</span>
                    </p>
                    <div
                      className="mt-3 flex flex-wrap gap-2"
                      role="group"
                      aria-label="Choose a printing or branding method"
                    >
                      {product.methods.map((option) => {
                        const selected = method === option;
                        return (
                          <button
                            key={option}
                            type="button"
                            onClick={() => setMethod(option)}
                            aria-pressed={selected}
                            className={cn(CHIP_BASE, selected ? 'border-sienna bg-sienna text-white' : CHIP_OFF)}
                          >
                            {option}
                          </button>
                        );
                      })}
                    </div>
                    <p className="mt-2.5 text-[15px] leading-relaxed text-muted">
                      {product.methodsNote ?? 'Final printing method is confirmed with your digital proof.'}
                    </p>
                  </div>

                  {/* 04 Quantity */}
                  <div className="py-4">
                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5">
                      <p className="flex items-baseline gap-2">
                        <span className="font-serif text-[15px] italic leading-none text-sienna">04</span>
                        <label htmlFor="pdp-qty" className={FIELD_LABEL}>
                          {verified ? 'Quantity' : 'Indicative quantity'}
                        </label>
                      </p>
                      <div className="inline-flex items-stretch overflow-hidden rounded-full border border-gunmetal/15">
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => setQty((value) => clampQty((Number(value) || minimumQty) - 1))}
                          className="w-9 text-[16px] leading-none text-gunmetal transition-colors hover:bg-gunmetal/5"
                        >
                          −
                        </button>
                        <input
                          id="pdp-qty"
                          type="number"
                          inputMode="numeric"
                          min={minimumQty}
                          max={MAX_QTY}
                          value={qty}
                          onChange={(event) => {
                            const parsed = Number(event.target.value);
                            setQty(Number.isFinite(parsed) ? parsed : minimumQty);
                          }}
                          onBlur={() => setQty((value) => clampQty(Number(value)))}
                          className="w-[68px] border-x border-gunmetal/10 bg-transparent px-2 py-2 text-center text-[14px] font-semibold text-gunmetal focus:outline-none"
                        />
                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() =>
                            setQty((value) => clampQty((Number(value) || minimumQty) + Math.max(1, product.moq ?? 1)))
                          }
                          className="w-9 text-[16px] leading-none text-gunmetal transition-colors hover:bg-gunmetal/5"
                        >
                          +
                        </button>
                      </div>
                    </div>
                    <p className="mt-2.5 text-[15px] leading-relaxed text-muted">
                      {verified
                        ? `Minimum ${product.moq} pcs · price per piece`
                        : 'MOQ and pricing confirmed on your quotation'}
                    </p>
                  </div>

                  {/* 05 Artwork */}
                  <div className="py-4">
                    <p className="flex items-baseline gap-2">
                      <span className="font-serif text-[15px] italic leading-none text-sienna">05</span>
                      <span className={FIELD_LABEL}>Logo / artwork (optional)</span>
                    </p>
                    <input
                      ref={fileInputRef}
                      id="pdp-artwork"
                      type="file"
                      multiple
                      accept={ACCEPTED_ARTWORK}
                      onChange={(event) => handleFiles(event.target.files)}
                      className="sr-only"
                    />
                    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
                      <label
                        htmlFor="pdp-artwork"
                        className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-dashed border-gunmetal/30 px-3.5 py-2 text-[14.5px] font-medium text-gunmetal transition-colors hover:border-sienna hover:text-sienna"
                      >
                        <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className="h-4 w-4">
                          <path
                            d="M10 13.5V4.5m0 0L6.6 7.9M10 4.5l3.4 3.4M4 15.5h12"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        Upload artwork
                      </label>
                      <span className="text-[14.5px] leading-relaxed text-muted">
                        AI, CDR, EPS, PDF, SVG, PNG, JPG · up to {MAX_ARTWORK_FILES} files · {MAX_ARTWORK_MB} MB each
                      </span>
                    </div>
                    {artwork.length > 0 && (
                      <ul className="mt-3 space-y-1.5">
                        {artwork.map((file, index) => (
                          <li
                            key={`${file.name}-${file.size}-${index}`}
                            className="flex items-center justify-between gap-3 rounded-lg border border-gunmetal/10 bg-cream/60 px-3 py-2 text-[14.5px]"
                          >
                            <span className="min-w-0 truncate text-gunmetal/85">
                              {file.name}{' '}
                              <span className="text-muted">({Math.max(1, Math.round(file.size / 1024))} KB)</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => removeArtwork(index)}
                              className="shrink-0 font-medium text-sienna transition-colors hover:text-gunmetal"
                            >
                              Remove
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                    <p className="mt-2.5 text-[15px] leading-relaxed text-muted">
                      Files stay attached in this browser tab until you submit your quote request. You can also share
                      artwork later on WhatsApp or email.
                    </p>
                  </div>
                </div>
              </div>

              {/* Buttons */}
              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                {verified ? (
                  <>
                    <button
                      type="button"
                      onClick={handleAddToBag}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-gunmetal px-5 py-3.5 text-[14.5px] font-semibold uppercase tracking-[0.14em] text-white transition-colors duration-200 hover:bg-[#1d2836]"
                    >
                      Add to Quote Bag
                    </button>
                    <button
                      type="button"
                      onClick={openEnquiry}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-gunmetal px-5 py-3.5 text-[14.5px] font-semibold uppercase tracking-[0.14em] text-white transition-colors duration-200 hover:bg-yinmn"
                    >
                      Request Custom Quote
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={openEnquiry}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-gunmetal px-5 py-3.5 text-[14.5px] font-semibold uppercase tracking-[0.14em] text-white transition-colors duration-200 hover:bg-[#1d2836]"
                  >
                    Request Custom Quote
                  </button>
                )}
              </div>
              {!verified && (
                <p className="mt-2.5 text-[14px] leading-relaxed text-muted">
                  This item is quoted after specification review. Add your indicative quantity and requirements on
                  the next step; our sales desk confirms MOQ, pricing and fabric options.
                </p>
              )}

              <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-[15px] text-muted">
                <li className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="h-1 w-1 rounded-full bg-sienna" />
                  Pantone true-colour matching
                </li>
                <li className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="h-1 w-1 rounded-full bg-sienna" />
                  Digital mockup in 24–48 hours
                </li>
                <li className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="h-1 w-1 rounded-full bg-sienna" />
                  100% B2B GST invoice
                </li>
                <li className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="h-1 w-1 rounded-full bg-sienna" />
                  Delivery across Pune, PCMC &amp; India
                </li>
              </ul>

              {/* Product pager */}
              <div className="mt-6 flex items-center gap-4 border-t border-gunmetal/10 pt-4">
                <Link
                  to={`/catalogue/${prevProduct.slug}`}
                  aria-label={`Previous product: ${prevProduct.name}`}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-gunmetal/15 text-[14.5px] text-gunmetal transition-colors hover:border-sienna hover:bg-sienna hover:text-white"
                >
                  ←
                </Link>
                <span className="font-serif text-[16px] leading-none tabular-nums text-gunmetal">
                  {String(productIndex + 1).padStart(2, '0')}{' '}
                  <span className="text-gunmetal/35">/ {String(PRODUCTS.length).padStart(2, '0')}</span>
                </span>
                <Link
                  to={`/catalogue/${nextProduct.slug}`}
                  aria-label={`Next product: ${nextProduct.name}`}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-gunmetal/15 text-[14.5px] text-gunmetal transition-colors hover:border-sienna hover:bg-sienna hover:text-white"
                >
                  →
                </Link>
                <span className="ml-auto hidden min-w-0 truncate text-[14px] text-muted sm:block">
                  Next: {nextProduct.name}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ---------- DETAIL TABS ---------- */}
        <div className="container-page mt-12 sm:mt-16">
          <section className="border-t border-gunmetal/10 pt-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <h2 className="font-serif text-[28px] leading-none text-gunmetal sm:text-[34px]">The details</h2>
              <div
                role="tablist"
                aria-label="Product details"
                className="no-scrollbar -mx-1 flex items-center gap-5 overflow-x-auto px-1 pb-1 text-[15px] font-semibold uppercase tracking-[0.16em]"
              >
                {DETAIL_TABS.map((item) => {
                  const selected = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      id={`detail-tab-${item.id}`}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-controls={`detail-panel-${item.id}`}
                      onClick={() => setTab(item.id)}
                      className={cn(
                        'shrink-0 border-b-2 pb-1.5 transition-colors',
                        selected
                          ? 'border-sienna text-gunmetal'
                          : 'border-transparent text-gunmetal/45 hover:text-gunmetal',
                      )}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div
              id={`detail-panel-${tab}`}
              role="tabpanel"
              aria-labelledby={`detail-tab-${tab}`}
              className="mt-7 max-w-4xl"
            >
              {tab === 'description' && (
                <div className="max-w-3xl space-y-4">
                  <div className="rounded-2xl border border-sienna/20 bg-[linear-gradient(135deg,rgba(238,108,77,0.08),rgba(255,255,255,0.9))] p-5 shadow-[0_8px_24px_rgba(238,108,77,0.08)] sm:p-6">
                    <p className="font-serif text-[19px] leading-relaxed text-gunmetal sm:text-[22px]">
                      {product.description}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {['Pantone true-colour matching', 'Digital mockup in 24-48h', 'QC before dispatch'].map((item) => (
                      <span
                        key={item}
                        className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-2 text-[13.5px] font-medium text-gunmetal shadow-[0_2px_8px_rgba(41,50,65,0.04)]"
                      >
                        <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-sienna" />
                        {item}
                      </span>
                    ))}
                  </div>
                  <p className="max-w-2xl text-[14px] leading-relaxed text-muted">
                    Every batch is checked before dispatch for fabric, stitch, shade and print quality. Digital
                    mockups are shared for your sign-off before production begins.
                  </p>
                </div>
              )}

              {tab === 'specs' && (
                <div>
                  <dl className="divide-y divide-gunmetal/10 border-y border-gunmetal/10">
                    {specRows.map((row) => (
                      <div key={row.label} className="grid gap-1 py-3 sm:grid-cols-[210px_1fr] sm:gap-6">
                        <dt className="text-[14.5px] font-semibold uppercase tracking-[0.14em] text-gunmetal/50 sm:pt-0.5">
                          {row.label}
                        </dt>
                        <dd className="text-[14px] leading-relaxed text-gunmetal/80">{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                  {!verified && (
                    <p className="mt-3 text-[14.5px] leading-relaxed text-muted">
                      Detailed specifications for this product (fabric options, GSM, colours and branding) are
                      confirmed with your quotation. Request a quote to receive the full specification sheet.
                    </p>
                  )}
                </div>
              )}

              {tab === 'custom' && (
                <div className="grid gap-3.5 sm:grid-cols-2">
                  <div className="rounded-2xl bg-cream/70 p-5">
                    <h3 className="text-[14.5px] font-semibold uppercase tracking-[0.16em] text-sienna">
                      Branding methods
                    </h3>
                    <ul className="mt-2.5 space-y-1.5 text-[14px] leading-relaxed text-gunmetal/80">
                      {product.methods.map((m) => (
                        <li key={m}>{m}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-2xl bg-cream/70 p-5">
                    <h3 className="text-[14.5px] font-semibold uppercase tracking-[0.16em] text-sienna">Colours</h3>
                    <p className="mt-2.5 text-[14px] leading-relaxed text-gunmetal/80">
                      {product.colours.length > 0
                        ? product.colours.map((c) => c.name).join(', ')
                        : product.colourNote ?? 'Colour options confirmed on your quotation.'}
                    </p>
                    {product.colours.length > 0 && product.colourNote && (
                      <p className="mt-2 text-[14px] leading-relaxed text-muted">{product.colourNote}</p>
                    )}
                  </div>
                  <div className="rounded-2xl bg-cream/70 p-5">
                    <h3 className="text-[14.5px] font-semibold uppercase tracking-[0.16em] text-sienna">Sizes</h3>
                    <p className="mt-2.5 text-[14px] leading-relaxed text-gunmetal/80">
                      {product.sizes.length > 0
                        ? product.sizes.join(', ')
                        : product.sizeNote ?? 'Confirmed on your quotation.'}
                    </p>
                    {product.sizes.length > 0 && product.sizeNote && (
                      <p className="mt-2 text-[14px] leading-relaxed text-muted">{product.sizeNote}</p>
                    )}
                  </div>
                  <div className="rounded-2xl bg-cream/70 p-5">
                    <h3 className="text-[14.5px] font-semibold uppercase tracking-[0.16em] text-sienna">
                      Artwork guidelines
                    </h3>
                    <p className="mt-2.5 text-[14px] leading-relaxed text-gunmetal/80">
                      Send vector artwork (AI, CDR, EPS, PDF, SVG) or high-resolution images (PNG, JPG). Share
                      Pantone references for brand colours. Digital mockups are prepared in 24–48 hours.
                    </p>
                  </div>
                </div>
              )}

              {tab === 'ordering' && (
                <ul className="divide-y divide-gunmetal/10 border-y border-gunmetal/10">
                  {orderingRows.map((row) => (
                    <li key={row.label} className="grid gap-1 py-3 sm:grid-cols-[210px_1fr] sm:gap-6">
                      <span className="text-[14.5px] font-semibold uppercase tracking-[0.14em] text-gunmetal/50 sm:pt-0.5">
                        {row.label}
                      </span>
                      <span className="text-[14px] leading-relaxed text-gunmetal/80">{row.value}</span>
                    </li>
                  ))}
                </ul>
              )}

              {tab === 'faqs' && (
                <div className="max-w-3xl">
                  <Accordion items={productFaqs} />
                </div>
              )}
            </div>
          </section>
        </div>

        {/* ---------- RELATED ---------- */}
        <div className="container-page mt-14 sm:mt-20">
          <section className="border-t border-gunmetal/10 pt-8 sm:pt-10">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[14.5px] font-semibold uppercase tracking-[0.18em] text-sienna">You may also like</p>
                <h2 className="mt-1.5 font-serif text-[28px] leading-none text-gunmetal sm:text-[34px]">
                  Related products
                </h2>
              </div>
              <button
                type="button"
                onClick={() => openCatalogueOverlay()}
                className="text-[14px] font-semibold uppercase tracking-[0.14em] text-gunmetal underline decoration-sienna decoration-2 underline-offset-4 transition-colors hover:text-sienna"
              >
                View full catalogue
              </button>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-3 lg:gap-6">
              {related.map((item) => (
                <Reveal key={item.slug} className="h-full">
                  <ProductCard product={item} />
                </Reveal>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* ---------- MOBILE STICKY CTA ---------- */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gunmetal/10 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="leading-tight">
            {verified ? (
              <>
                <span className="block font-serif text-[17px] text-gunmetal">{formatINR(product.price!)}</span>
                <span className="text-[14.5px] text-muted">/ pc · MOQ {product.moq} pcs</span>
              </>
            ) : (
              <>
                <span className="block font-serif text-[15px] text-gunmetal">Price on request</span>
                <span className="text-[14.5px] text-muted">MOQ confirmed on quote</span>
              </>
            )}
          </div>
          {verified ? (
            <button
              type="button"
              onClick={handleAddToBag}
              className="inline-flex max-w-[220px] flex-1 items-center justify-center rounded-full bg-gunmetal px-4 py-3 text-[15px] font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#1d2836]"
            >
              + Add MOQ to Bag
            </button>
          ) : (
            <button
              type="button"
              onClick={openEnquiry}
              className="inline-flex max-w-[220px] flex-1 items-center justify-center rounded-full bg-gunmetal px-4 py-3 text-[15px] font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-yinmn"
            >
              Request Custom Quote
            </button>
          )}
        </div>
      </div>

      {/* ---------- QUICK ENQUIRY POPUP ---------- */}
      {enquiryOpen && (
        <QuoteEnquiryModal
          product={product}
          qty={clampQty(Number(qty))}
          colour={product.colours.length > 0 ? colour : undefined}
          size={product.sizes.length > 0 ? size : undefined}
          method={method || undefined}
          onClose={() => setEnquiryOpen(false)}
        />
      )}

      {/* ---------- LIGHTBOX ---------- */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${product.name} image viewer`}
          className="fixed inset-0 z-[90] flex flex-col bg-gunmetal/95"
          onClick={() => setLightboxOpen(false)}
        >
          <div className="flex items-center justify-between gap-3 px-5 py-4 text-white sm:px-8">
            <span className="text-[14.5px] text-white/70">
              {String(activeIndex + 1).padStart(2, '0')} / {String(gallery.length).padStart(2, '0')} ·{' '}
              {zoomed ? 'Click the image to zoom out · Esc to close' : 'Click the image to zoom in · Esc to close'}
            </span>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="rounded-full border border-white/30 px-3.5 py-1.5 text-[15px] font-medium transition-colors hover:bg-white/10"
            >
              Close ✕
            </button>
          </div>
          <div
            className="flex flex-1 items-center justify-center overflow-auto p-4 sm:p-8"
            onClick={(event) => event.stopPropagation()}
          >
            <img
              src={currentImage}
              alt={`${product.name} enlarged view`}
              onClick={() => setZoomed((value) => !value)}
              className={cn(
                'rounded-md object-contain shadow-2xl transition-transform duration-300',
                zoomed ? 'max-w-none scale-[1.7] cursor-zoom-out' : 'max-h-[78vh] max-w-full cursor-zoom-in',
              )}
            />
          </div>
        </div>
      )}
    </>
  );
}
