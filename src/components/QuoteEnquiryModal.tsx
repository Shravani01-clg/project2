import { useEffect, useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { COMPANY } from '../data/content';
import type { Product } from '../data/products';
import { cn, formatINR } from '../lib/format';
import { showToast } from '../lib/toast';
import { btnPrimary, inputClass, labelClass } from '../lib/ui';

interface QuoteEnquiryModalProps {
  product: Product;
  qty: number;
  colour?: string;
  size?: string;
  method?: string;
  onClose: () => void;
}

interface EnquiryForm {
  name: string;
  email: string;
  phone: string;
  quantity: string;
  location: string;
  message: string;
}

const EMPTY_FORM: EnquiryForm = {
  name: '',
  email: '',
  phone: '',
  quantity: '',
  location: '',
  message: '',
};

const MAX_QTY = 100000;

function fieldClass(error?: string) {
  return cn(inputClass, error && 'border-[#c98275] focus:border-[#a43d2c]');
}

export function QuoteEnquiryModal({ product, qty, colour, size, method, onClose }: QuoteEnquiryModalProps) {
  const minimumQty = product.moq ?? 1;
  const [form, setForm] = useState<EnquiryForm>(() => ({
    ...EMPTY_FORM,
    quantity: String(Math.max(minimumQty, Math.floor(qty) || minimumQty)),
    message: `I would like a quotation for ${product.name}.`,
  }));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [success, setSuccess] = useState<{ reference: string } | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const setField = (key: keyof EnquiryForm, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: '' }));
  };

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submitting) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose, submitting]);

  const validate = () => {
    const next: Record<string, string> = {};
    if (form.name.trim().length < 2) next.name = 'Enter your full name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) next.email = 'Enter a valid email address.';
    const digits = form.phone.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 13) next.phone = 'Enter a 10-digit mobile number.';
    const parsedQty = Number(form.quantity);
    if (!Number.isFinite(parsedQty) || Math.floor(parsedQty) < 1) next.quantity = 'Enter a quantity of 1 or more.';
    else if (parsedQty > MAX_QTY) next.quantity = 'Enter a quantity below 1,00,000.';
    if (form.location.trim().length < 2) next.location = 'Enter your city or delivery location.';
    if (form.message.trim().length < 10) next.message = 'Describe your requirement in a few words.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;
    if (!validate()) return;
    setSubmitting(true);
    setSubmitError('');

    const quantity = Math.max(1, Math.floor(Number(form.quantity)));

    // Open WhatsApp in a new tab right away, so the browser does not block the popup.
    const whatsappLines = [
      'Hello Systemagic Printers, I want a quotation.',
      `Product: ${product.name}`,
      `Quantity: ${quantity}`,
      colour ? `Colour: ${colour}` : '',
      size ? `Size: ${size}` : '',
      method ? `Branding: ${method}` : '',
      `Name: ${form.name.trim()}`,
      `Email: ${form.email.trim()}`,
      `Mobile: ${form.phone.trim()}`,
      `Location: ${form.location.trim()}`,
      `Message: ${form.message.trim()}`,
    ].filter(Boolean);
    const whatsappUrl = `${COMPANY.whatsapp}?text=${encodeURIComponent(whatsappLines.join('\n'))}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    const payload = {
      company: {
        name: form.name.trim(),
        contactPerson: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        gstin: null,
      },
      items: [
        {
          slug: product.slug,
          name: product.name,
          quantity,
          colour: colour || null,
          size: size || null,
          method: method || null,
          indicativeUnitPriceINR: product.price ?? null,
          pricing: product.price != null ? 'indicative' : 'on_request',
        },
      ],
      brandingRequirements: form.message.trim(),
      printingMethod: method || null,
      deliveryLocation: form.location.trim(),
      requiredDeliveryDate: null,
      additionalInstructions: `Quick enquiry from the ${product.name} product page.`,
      indicativeSubtotalINR: product.price != null ? product.price * quantity : null,
      currency: 'INR',
    };

    try {
      const body = new FormData();
      body.append('payload', JSON.stringify(payload));
      const response = await fetch('/api/quotes', { method: 'POST', body });
      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; reference?: string; error?: string }
        | null;
      if (!response.ok || !data?.ok || !data.reference) {
        throw new Error(data?.error || 'The sales desk could not receive your enquiry right now.');
      }
      setSuccess({ reference: data.reference });
      showToast('Enquiry sent. Our sales desk will contact you shortly.');
    } catch (error) {
      const message = error instanceof Error ? error.message : '';
      setSubmitError(
        message && !/fetch|network|load failed/i.test(message)
          ? message
          : 'We could not send your enquiry. Check your connection and try again, or message us on WhatsApp.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const configSummary = [
    colour ? `Colour: ${colour}` : null,
    size ? `Size: ${size}` : null,
    method ? `Method: ${method}` : null,
  ].filter(Boolean) as string[];

  const modal = (
    <div
      className="fixed inset-0 z-[95] flex items-center justify-center bg-gunmetal/60 p-3 backdrop-blur-sm sm:p-6"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget && !submitting) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-enquiry-title"
        className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-[0_24px_60px_-12px_rgba(41,50,65,0.45)]"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 bg-gunmetal px-5 py-4 text-white sm:px-7">
          <div className="min-w-0">
            <p className="text-[13px] font-semibold uppercase tracking-[0.16em] text-white/60">Quick Enquiry</p>
            <h2 id="quick-enquiry-title" className="mt-1 truncate font-serif text-[22px] leading-tight">
              {product.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close enquiry window"
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-white/80 transition-colors hover:bg-white/15 hover:text-white"
          >
            <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
              <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {success ? (
          <div className="px-5 py-8 text-center sm:px-8">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-sienna text-[24px] text-white">
              ✓
            </span>
            <h3 className="mt-4 font-serif text-[26px] text-gunmetal">Thank you!</h3>
            <p className="mt-1.5 text-[15px] leading-relaxed text-muted">
              We received your enquiry for <span className="font-medium text-gunmetal">{product.name}</span>. One of
              our team members will get in touch with you soon.
            </p>
            <div className="mx-auto mt-5 w-fit rounded-lg border border-line bg-mist px-4 py-2.5">
              <p className="text-[13px] font-semibold uppercase tracking-[0.14em] text-muted">Reference</p>
              <p className="mt-0.5 font-mono text-[17px] font-semibold text-yinmn">{success.reference}</p>
            </div>
            <p className="mt-3 text-[14px] leading-relaxed text-muted">
              WhatsApp should have opened in a new tab with your enquiry. If it did not, use the button below.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-3">
              <a
                href={`${COMPANY.whatsapp}?text=${encodeURIComponent(
                  [
                    'Hello Systemagic Printers, I want a quotation.',
                    `Product: ${product.name}`,
                    `Quantity: ${form.quantity}`,
                    `Reference: ${success.reference}`,
                  ].join('\n'),
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-full border-[1.5px] border-[#25D366] bg-white px-5 py-3 text-[14.5px] font-semibold text-gunmetal transition-colors duration-200 hover:bg-[#25D366]/10"
              >
                <svg viewBox="0 0 24 24" className="h-5 w-5 text-[#25D366]" fill="none" aria-hidden="true">
                  <path
                    d="M12 3.2a8.8 8.8 0 0 0-7.5 13.4L3.3 20.7l4.2-1.1A8.8 8.8 0 1 0 12 3.2Z"
                    stroke="currentColor"
                    strokeWidth="1.7"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M8.9 8.2c.2-.4.4-.4.7-.4h.4c.2 0 .4 0 .5.4l.7 1.5c.1.2 0 .4-.1.6l-.5.6c.7 1.4 1.8 2.5 3.2 3.1l.6-.6c.2-.2.4-.2.6-.1l1.5.7c.3.1.4.3.4.5v.4c0 .4-.2.7-.5.9-.4.2-1 .3-1.6.2-2.9-.5-5.2-2.8-5.7-5.7-.1-.6 0-1.1.2-2.1Z"
                    fill="currentColor"
                  />
                </svg>
                Open WhatsApp
              </a>
              <button type="button" onClick={onClose} className={btnPrimary}>
                Continue Browsing
              </button>
            </div>
          </div>
        ) : (
          <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[0.85fr_1.15fr] lg:gap-8">
            {/* ---------- LEFT: PRODUCT ---------- */}
            <div className="lg:sticky lg:top-0 lg:self-start">
              <div className="overflow-hidden rounded-xl border border-line bg-cream/60">
                <img
                  src={product.image}
                  alt={product.name}
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
              <h3 className="mt-4 font-serif text-[22px] leading-tight text-gunmetal">{product.name}</h3>
              <p className="mt-1 text-[14px] leading-relaxed text-muted">{product.shortDescription}</p>

              <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-gunmetal/10 pt-4">
                {product.verifiedPricing && product.price != null ? (
                  <p className="flex items-baseline gap-1.5">
                    <span className="font-serif text-[24px] leading-none text-gunmetal">
                      {formatINR(product.price)}
                    </span>
                    <span className="text-[13.5px] text-muted">/ pc · indicative</span>
                  </p>
                ) : (
                  <p className="font-serif text-[20px] leading-none text-gunmetal">Price on request</p>
                )}
                <span className="rounded-full border border-sienna/35 bg-sienna/10 px-2.5 py-1 text-[13.5px] font-semibold uppercase tracking-[0.08em] text-sienna">
                  {product.verifiedPricing && product.moq != null ? `MOQ ${product.moq} pcs` : 'MOQ on request'}
                </span>
              </div>

              {configSummary.length > 0 && (
                <dl className="mt-4 space-y-1.5 text-[14px]">
                  {configSummary.map((item) => {
                    const [label, ...rest] = item.split(': ');
                    return (
                      <div key={item} className="flex gap-2">
                        <dt className="shrink-0 font-medium text-gunmetal/60">{label}:</dt>
                        <dd className="text-gunmetal/85">{rest.join(': ')}</dd>
                      </div>
                    );
                  })}
                </dl>
              )}

              <p className="mt-4 text-[13.5px] leading-relaxed text-muted">
                Indicative price only, exclusive of GST. Final price, MOQ and delivery are confirmed in your written
                quotation.
              </p>
            </div>

            {/* ---------- RIGHT: FORM ---------- */}
            <form noValidate onSubmit={onSubmit} aria-label={`Enquiry form for ${product.name}`}>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="qe-name" className={labelClass}>
                    Full Name <span aria-hidden="true" className="text-sienna">*</span>
                  </label>
                  <input
                    ref={nameRef}
                    id="qe-name"
maxLength={80}
                    type="text"
                    autoComplete="name"
                    value={form.name}
                    onChange={(event) => setField('name', event.target.value)}
                    className={fieldClass(errors.name)}
                    aria-invalid={!!errors.name}
                    placeholder="Full name"
                  />
                  {errors.name && (
                    <p role="alert" className="mt-1 text-[14px] font-medium text-[#a43d2c]">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="qe-email" className={labelClass}>
                    Email ID <span aria-hidden="true" className="text-sienna">*</span>
                  </label>
                  <input
                    id="qe-email"
maxLength={120}
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={(event) => setField('email', event.target.value)}
                    className={fieldClass(errors.email)}
                    aria-invalid={!!errors.email}
                    placeholder="name@company.com"
                  />
                  {errors.email && (
                    <p role="alert" className="mt-1 text-[14px] font-medium text-[#a43d2c]">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="qe-phone" className={labelClass}>
                    Mobile Number <span aria-hidden="true" className="text-sienna">*</span>
                  </label>
                  <input
                    id="qe-phone"
maxLength={20}
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(event) => setField('phone', event.target.value.replace(/[^\d+\s-]/g, ''))}
                    className={fieldClass(errors.phone)}
                    aria-invalid={!!errors.phone}
                    placeholder="+91 98221 21283"
                  />
                  {errors.phone && (
                    <p role="alert" className="mt-1 text-[14px] font-medium text-[#a43d2c]">
                      {errors.phone}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="qe-qty" className={labelClass}>
                    Quantity <span aria-hidden="true" className="text-sienna">*</span>
                  </label>
                  <input
                    id="qe-qty"
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={MAX_QTY}
                    value={form.quantity}
                    onChange={(event) => setField('quantity', event.target.value)}
                    className={fieldClass(errors.quantity)}
                    aria-invalid={!!errors.quantity}
                  />
                  {errors.quantity && (
                    <p role="alert" className="mt-1 text-[14px] font-medium text-[#a43d2c]">
                      {errors.quantity}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="qe-location" className={labelClass}>
                    Your Location <span aria-hidden="true" className="text-sienna">*</span>
                  </label>
                  <input
                    id="qe-location"
maxLength={100}
                    type="text"
                    autoComplete="address-level2"
                    value={form.location}
                    onChange={(event) => setField('location', event.target.value)}
                    className={fieldClass(errors.location)}
                    aria-invalid={!!errors.location}
                    placeholder="e.g. Wakad, Pune"
                  />
                  {errors.location && (
                    <p role="alert" className="mt-1 text-[14px] font-medium text-[#a43d2c]">
                      {errors.location}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="qe-message" className={labelClass}>
                    Your Message <span aria-hidden="true" className="text-sienna">*</span>
                  </label>
                  <textarea
                    id="qe-message"
maxLength={2000}
                    rows={3}
                    value={form.message}
                    onChange={(event) => setField('message', event.target.value)}
                    className={fieldClass(errors.message)}
                    aria-invalid={!!errors.message}
                    placeholder="Logo placement, colours, delivery date or any other requirement."
                  />
                  {errors.message && (
                    <p role="alert" className="mt-1 text-[14px] font-medium text-[#a43d2c]">
                      {errors.message}
                    </p>
                  )}
                </div>
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="mt-4 rounded-md border border-[#e5b8ae] bg-[#fdf3f0] px-4 py-3 text-[14px] leading-relaxed text-[#8a3323]"
                >
                  {submitError}
                </div>
              )}

              <button type="submit" disabled={submitting} className={cn(btnPrimary, 'mt-5 w-full min-w-[190px]')}>
                {submitting ? 'Sending…' : 'Submit Enquiry'}
              </button>
              <p className="mt-3 text-center text-[13.5px] leading-relaxed text-muted">
                This is an enquiry, not a confirmed order.{' '}
                <Link
                  to={`/quote?product=${encodeURIComponent(product.slug)}&qty=${encodeURIComponent(form.quantity || String(minimumQty))}`}
                  onClick={onClose}
                  className="font-medium text-yinmn hover:underline"
                >
                  Need multiple products? Open the full quote form
                </Link>
                .
              </p>
            </form>
          </div>
        )}
      </div>
    </div>
  );

  if (typeof document === 'undefined') return null;
  return createPortal(modal, document.body);
}
