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
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-[0_2px_12px_rgba(41,50,65,0.04)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_44px_rgba(41,50,65,0.12)]">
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
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-3.5 sm:p-5">
        <h3>
          <Link
            to={`/catalogue/${product.slug}`}
            className="font-serif text-[18px] leading-snug text-gunmetal transition-colors hover:text-yinmn sm:text-[22px]"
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
                  className="inline-flex items-center gap-1 rounded-full bg-gunmetal px-3.5 py-2 text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-yinmn sm:px-4 sm:text-[15px]"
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
                  className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-gunmetal/60 px-3.5 py-2 text-[15px] font-semibold text-gunmetal transition-colors duration-200 hover:bg-gunmetal hover:text-white sm:px-4 sm:text-[15px]"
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
