import { Link } from 'react-router-dom';
import type { Product } from '../data/products';
import { useQuoteBag } from '../lib/bag';
import { formatINR } from '../lib/format';
import { showToast } from '../lib/toast';

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useQuoteBag();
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
        <span className="absolute left-2.5 top-2.5 rounded bg-white/95 px-2 py-1 text-[15px] font-semibold uppercase tracking-[0.08em] text-yinmn shadow-[0_1px_4px_rgba(41,50,65,0.08)] sm:left-3 sm:top-3 sm:text-[14px]">
          {hasPublishedPrice ? `MOQ ${product.moq} pcs` : 'MOQ on request'}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-3.5 sm:p-5">
        <p className="text-[8.5px] font-semibold uppercase tracking-[0.16em] text-muted sm:text-[14.5px]">
          {product.cardLabel}
        </p>
        <h3 className="mt-1.5">
          <Link
            to={`/catalogue/${product.slug}`}
            className="font-serif text-[18px] leading-snug text-gunmetal transition-colors hover:text-yinmn sm:text-[22px]"
          >
            {product.name}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-1 text-[14.5px] leading-relaxed text-muted sm:mt-2 sm:text-[14px]">
          {product.shortDescription}
        </p>

        <div className="mt-2 flex flex-wrap gap-1.5">
          {product.methods.slice(0, 2).map((method) => (
            <span
              key={method}
              className="rounded-md border border-line bg-mist px-2.5 py-1.5 text-[14px] font-semibold leading-none text-gunmetal"
            >
              {method}
            </span>
          ))}
          {product.specLine && (
            <span
              title={product.specLine}
              className="max-w-full truncate rounded-md border border-line bg-white px-2.5 py-1.5 text-[14px] font-semibold leading-none text-gunmetal/80"
            >
              {product.specLine.replace(/^Specs:\s*/i, '')}
            </span>
          )}
        </div>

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
                  <span className="text-[14.5px] text-muted sm:text-[15px]">MOQ confirmed on quote</span>
                </div>
                <Link
                  to={`/quote?product=${product.slug}`}
                  className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-gunmetal/60 px-3.5 py-2 text-[15px] font-semibold text-gunmetal transition-colors duration-200 hover:bg-gunmetal hover:text-white sm:px-4 sm:text-[15px]"
                >
                  Request Quote
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
