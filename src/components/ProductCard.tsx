import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Product } from '../data/products';
import { useQuoteBag } from '../lib/bag';
import { formatINR } from '../lib/format';
import { showToast } from '../lib/toast';
import { QuoteEnquiryModal } from './QuoteEnquiryModal';

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useQuoteBag();
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const hasPublishedPrice = product.verifiedPricing && product.price != null && product.moq != null;

  const handleAddMoq = () => {
    if (product.moq == null) return;
    addItem({ slug: product.slug, qty: product.moq });
    showToast(`Added ${product.moq} × ${product.name} to your Quote Bag.`);
  };

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-[0_8px_26px_-18px_rgba(41,50,65,0.45)] transition-all duration-300 hover:-translate-y-1.5 hover:border-sienna/35 hover:shadow-[0_22px_48px_-20px_rgba(41,50,65,0.5)]">
      <span
        aria-hidden="true"
        className="absolute inset-x-0 top-0 z-10 h-1 origin-left scale-x-0 bg-[linear-gradient(90deg,#ee6c4d,#98c1d9)] transition-transform duration-300 group-hover:scale-x-100"
      />
      <Link
        to={`/catalogue/${product.slug}`}
        className="relative block overflow-hidden bg-cream"
        aria-label={`View ${product.name}`}
      >
        <div className="aspect-[4/3] w-full overflow-hidden">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]"
          />
        </div>
        <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-gunmetal/25 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        {product.cardLabel && (
          <span className="absolute left-3 top-3 rounded-full border border-white/60 bg-white/90 px-2.5 py-1 text-[12px] font-bold uppercase tracking-[0.08em] text-gunmetal backdrop-blur">
            {product.cardLabel}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-3.5 sm:p-4">
        <h3>
          <Link
            to={`/catalogue/${product.slug}`}
            className="text-[15px] font-semibold leading-snug tracking-tight text-gunmetal transition-colors group-hover:text-sienna sm:text-[16px]"
          >
            {product.name}
          </Link>
        </h3>

        <div className="mt-auto pt-3.5 sm:pt-4">
          <div className="border-t border-line pt-3 sm:pt-3.5">
            {hasPublishedPrice ? (
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-2.5">
                <div className="leading-tight">
                  <span className="text-[15px] font-semibold text-gunmetal sm:text-[17px]">
                    {formatINR(product.price!)}
                  </span>
                  <span className="text-[14.5px] text-muted sm:text-[14px]">
                    {' '}
                    / pc <span className="text-muted/80">(indicative)</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleAddMoq}
                  className="inline-flex items-center gap-1 rounded-full bg-[linear-gradient(135deg,#293241,#3d5a80)] px-3.5 py-2 text-[15px] font-bold text-white shadow-[0_8px_18px_-10px_rgba(41,50,65,0.8)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-sienna sm:px-4 sm:text-[15px]"
                >
                  + Add MOQ ({product.moq})
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-2.5">
                <div className="leading-tight">
                  <span className="block text-[15px] font-semibold text-gunmetal sm:text-[15px]">
                    Price on request
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setEnquiryOpen(true)}
                  className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-gunmetal/70 px-3.5 py-2 text-[15px] font-bold text-gunmetal transition-all duration-200 hover:-translate-y-0.5 hover:bg-gunmetal hover:text-white sm:px-4 sm:text-[15px]"
                >
                  Request Quote
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {enquiryOpen && (
        <QuoteEnquiryModal
          product={product}
          qty={product.moq ?? 50}
          onClose={() => setEnquiryOpen(false)}
        />
      )}
    </article>
  );
}
