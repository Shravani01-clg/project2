import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Reveal } from '../components/Reveal';
import { COMPANY } from '../data/content';
import { usePageMeta } from '../lib/meta';
import { cn } from '../lib/format';

const FORM_SPECS: Array<{ label: string; name: string; type: string; placeholder: string; optional?: boolean }> = [
  { label: 'Name', name: 'name', type: 'text', placeholder: 'Your full name' },
  { label: 'Email address', name: 'email', type: 'email', placeholder: 'you@company.com' },
  { label: 'Phone number', name: 'phone', type: 'tel', placeholder: '+91 98221 21283' },
  { label: 'Company name', name: 'company', type: 'text', placeholder: 'Your company (optional)', optional: true },
  { label: 'Subject', name: 'subject', type: 'text', placeholder: 'Project enquiry, bulk order, artwork review…' },
  { label: 'Message', name: 'message', type: 'textarea', placeholder: 'Tell us about quantities, fabrics, artwork, timelines…' },
];

function fieldError(name: string, values: Record<string, string>) {
  const v = (values[name] ?? '').trim();
  if (name === 'name') return !v ? 'Name is required.' : v.length < 2 ? 'Enter your full name.' : '';
  if (name === 'email') return !v ? 'Email is required.' : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? 'Enter a valid email address.' : '';
  if (name === 'phone') return !v ? 'Phone number is required.' : v.replace(/[^+\d]/g, '').length < 7 ? 'Enter a valid phone number.' : '';
  if (name === 'subject') return !v ? 'Subject is required.' : v.length < 4 ? 'Keep it short but clear.' : '';
  if (name === 'message') return !v ? 'Message is required.' : v.length < 12 ? 'Write a few more words so we understand your request.' : '';
  return '';
}

function MessageInput({
  id,
  name,
  label,
  type,
  placeholder,
  optional,
  value,
  onChange,
  error,
  autoFocus,
  maxLength,
}: {
  id: string;
  name: string;
  label: string;
  type: string;
  placeholder: string;
  optional?: boolean;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  error: string;
  autoFocus?: boolean;
  maxLength?: number;
}) {
  const comp = type === 'textarea' ? (
    <textarea
      id={id}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={!optional}
      maxLength={maxLength}
      aria-invalid={!!error}
      aria-describedby={error ? `${id}-error` : undefined}
      autoFocus={autoFocus}
      rows={4}
      className={cn(
        'block w-full resize-none rounded-xl border border-yinmn/20 bg-cream/55 px-4 py-3.5 text-[15px] text-gunmetal placeholder:text-muted/65 transition-colors duration-200 focus:border-sienna/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sienna/20',
        error && 'border-red-400/70 focus:ring-red-200',
      )}
    />
  ) : (
    <input
      id={id}
      name={name}
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={!optional}
      maxLength={maxLength}
      aria-invalid={!!error}
      aria-describedby={error ? `${id}-error` : undefined}
      autoFocus={autoFocus}
      className={cn(
        'block w-full rounded-xl border border-yinmn/20 bg-cream/55 px-4 py-3.5 text-[15px] text-gunmetal placeholder:text-muted/65 transition-colors duration-200 focus:border-sienna/40 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sienna/20',
        error && 'border-red-400/70 focus:ring-red-200',
        type === 'tel' && 'text-right',
      )}
    />
  );

  return (
    <div className="group/field">
      <label htmlFor={id} className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5 text-[13.5px] font-semibold uppercase tracking-[0.18em] text-gunmetal/65">
        <span className="flex items-center gap-2">
          <span aria-hidden="true" className="h-1 w-1 rounded-full bg-sienna" />
          {label}
          {optional && <span className="text-muted/60 font-normal">(optional)</span>}
        </span>
      </label>
      {comp}
      {error ? (
        <p id={`${id}-error`} className="mt-1.5 flex items-start gap-1.5 text-[13.5px] text-red-600">
          <svg viewBox="0 0 20 20" className="mt-0.5 h-4 w-4 shrink-0" fill="none" aria-hidden="true">
            <path d="M10 3 3 17h14L10 3Z" stroke="currentColor" strokeWidth="1.6" />
            <path d="m6.5 8.5 3 3 5-6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function ContactUs() {
  usePageMeta(
    'Contact Us — Systemagic Printers Pune',
    'Get in touch with Systemagic Printers in Pune for bulk corporate apparel, caps, umbrellas and laptop backpacks. Request a quotation, artwork review or factory visit at our Mandai and Shukrawar Peth office.',
  );

  const [values, setValues] = useState<Record<string, string>>({
    name: '',
    email: '',
    phone: '',
    company: '',
    subject: '',
    message: '',
  });
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [submitError, setSubmitError] = useState('');
  const [reference, setReference] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setValues((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const firstErrorField = (() => {
    const order = ['name', 'email', 'phone', 'subject', 'message'];
    for (const name of order) {
      if (fieldError(name, values)) return name;
    }
    return null;
  })();

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const newValues = { ...values };
    setValues(newValues);
    const errors = Object.fromEntries(
      ['name', 'email', 'phone', 'subject', 'message'].map((n) => [n, fieldError(n, newValues)]),
    ) as Record<string, string>;
    if (Object.values(errors).some(Boolean)) {
      setStatus('error');
      setSubmitError('Please fix the highlighted fields before sending.');
      return;
    }
    setStatus('submitting');
    setSubmitError('');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
          company: values.company.trim(),
          subject: values.subject.trim(),
          message: values.message.trim(),
        }),
      });
      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; reference?: string; error?: string }
        | null;
      if (!response.ok || !data?.ok) {
        throw new Error(data?.error || 'Your message could not be sent right now.');
      }
      setReference(data.reference ?? '');
      setStatus('success');
    } catch (error) {
      const message = error instanceof Error ? error.message : '';
      setStatus('error');
      setSubmitError(
        message && !/fetch|network|load failed/i.test(message)
          ? message
          : `We could not send your message. Check your connection and try again, or call our sales desk at ${COMPANY.phoneMandai}.`,
      );
    }
  };

  const whatsappHref = (() => {
    const lines = [
      'Hello Systemagic Printers,',
      values.name ? `Name: ${values.name}` : '',
      values.company ? `Company: ${values.company}` : '',
      values.subject ? `Subject: ${values.subject}` : '',
      values.message ? `Message: ${values.message}` : '',
    ].filter(Boolean);
    return `${COMPANY.whatsapp}?text=${encodeURIComponent(lines.join('\n'))}`;
  })();

  const emailHref = (() => {
    const subject = values.subject.trim() || 'Website enquiry';
    const lines = [
      'Hello Systemagic Printers,',
      values.name ? `Name: ${values.name}` : '',
      values.company ? `Company: ${values.company}` : '',
      values.email ? `Email: ${values.email}` : '',
      values.phone ? `Phone: ${values.phone}` : '',
      values.message ? `Message: ${values.message}` : '',
    ].filter(Boolean);
    return `mailto:${COMPANY.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
  })();

  const mapQuery = '2nd Floor, Ankita Chambers, 351, Chhatrapati Shivaji Maharaj Rd, above Hotel Avishkar, Mandai, Shukrawar Peth, Pune, Maharashtra 411002';
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&output=embed`;
  const mapFallback = `https://www.google.com/maps?q=${encodeURIComponent(mapQuery)}&z=16&output=embed`;

  return (
    <>
      {/* ---------- HERO ---------- */}
      <section className="relative overflow-hidden border-b border-[#e2d7c5] bg-[#f8f1e4]">
        <img
          src="/images/hero/page-title-banner.webp"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[center_bottom]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(248,243,232,0.92)_0%,rgba(248,243,232,0.76)_100%)] sm:bg-[linear-gradient(90deg,rgba(248,243,232,0.95)_0%,rgba(248,243,232,0.88)_48%,rgba(248,243,232,0.42)_72%,rgba(248,243,232,0.05)_95%)]"
        />
        <div className="contact-hero-arrow relative z-10 mx-auto max-w-[1200px] px-5 py-14 sm:px-8 sm:py-18 lg:px-10">
          <div className="text-center">
            <div aria-hidden="true" className="relative mx-auto mb-6 h-16 w-16 sm:h-20 sm:w-20">
              <span className="absolute right-0 top-1 h-9 w-9 rounded-full bg-sienna/10 ring-1 ring-sienna/20" />
              <span className="absolute left-2 top-2 h-4 w-4 rotate-45 bg-sienna/20 ring-1 ring-sienna/10" />
              <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" fill="none" aria-hidden="true">
                <path d="M9 55 L45 14 L91 55 L45 96 L9 55 Z" stroke="rgba(41,50,65,0.10)" strokeWidth="2.4" strokeLinejoin="round" />
                <path d="M9 55 L45 96 L91 55" stroke="rgba(41,50,65,0.18)" strokeWidth="2.4" strokeLinejoin="round" />
              </svg>
              <span className="absolute left-0 top-3 h-9 w-9 rounded-full bg-yinmn/15 ring-1 ring-yinmn/25" />
            </div>

            <p className="hero-hero-enter text-[13.5px] font-semibold uppercase tracking-[0.2em] text-yinmn">Every project, one conversation</p>
            <h1 className="hero-hero-enter mt-4 font-serif text-[58px] leading-[1.02] tracking-[-0.01em] text-gunmetal sm:text-[78px] lg:text-[96px]">
              Contact Us
            </h1>
            <span aria-hidden="true" className="hero-hero-enter mx-auto mt-5 block h-[4px] w-20 rounded-full bg-sienna" />
            <p className="hero-hero-enter mt-5 max-w-xl text-center text-[18px] leading-relaxed text-gunmetal/75 sm:text-[20px]">
              Have a project in mind? Let’s bring your ideas to life.
            </p>

            <div className="relative" aria-hidden="true">
              <span className="absolute left-0 top-0 h-24 w-6 -translate-y-1/2 border-y border-r border-gunmetal/10 rounded-br-[2rem]" />
              <span className="absolute right-0 top-0 h-24 w-6 translate-y-1/2 border-y border-l border-gunmetal/10 rounded-bl-[2rem]" />
            </div>
          </div>
        </div>
        <div className="relative z-0">
          <div className="contact-hero-arrow mx-auto max-w-[1200px] px-5 pb-9 sm:px-8 sm:pb-12 lg:px-10">
            <div className="flex items-center justify-center gap-6 sm:gap-9">
              <span className="relative">
                <span className="relative block h-2 w-24 rounded-full bg-white/70 ring-1 ring-gunmetal/10" />
                <span className="absolute right-0 top-1/2 -translate-y-1/2 h-5 w-5 rounded-full bg-sienna/80 ring-1 ring-white/60" />
              </span>
              <span className="relative h-2 w-24 rounded-full bg-white/40" />
              <span className="relative h-2 w-24 rounded-full bg-white/70 ring-1 ring-gunmetal/10" />
              <span className="relative h-2 w-24 rounded-full bg-white/40" />
              <span className="relative h-2 w-24 rounded-full bg-white/70 ring-1 ring-gunmetal/10" />
            </div>
          </div>
        </div>
      </section>
      <style>{`
        @keyframes hero-hero-enter {
          from { opacity: 0; transform: translate3d(36px, 12px, 0); }
          to { opacity: 1; transform: none; }
        }
        .hero-hero-enter { animation: hero-hero-enter 0.7s cubic-bezier(0.22, 1, 0.36, 1) both; }
        .contact-hero-arrow { animation: hero-hero-enter 0.7s cubic-bezier(0.22, 1, 0.36, 1) both; }
      `}</style>

      {/* ---------- MAIN CONTENT ---------- */}
      <div className="relative bg-cream/30">
        <div className="mx-auto max-w-[1200px] px-5 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-12">
          <Reveal>
                          <div className="relative grid gap-6 lg:grid-cols-[1fr_360px] lg:gap-8">
              {/* FORM */}
              <div className="relative rounded-2xl border border-line bg-white p-6 sm:p-8 shadow-[0_10px_30px_-18px_rgba(41,50,65,0.12)] lg:p-9">
                <span aria-hidden="true" className="accent-line mb-1 block h-[3px] w-14 rounded-full bg-sienna" />

                <div className="mb-6 flex items-baseline justify-between">
                  <div>
                    <p className="eyebrow text-sienna">Send us a message</p>
                    <h2 className="mt-2 font-serif text-[26px] leading-[1.1] text-gunmetal sm:text-[30px]">
                      Start a conversation
                    </h2>
                  </div>
                  <p className="text-right text-[13.5px] leading-snug text-muted">
                    We reply within 2 to 4 business hours.
                  </p>
                </div>

                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <MessageInput
                    id="field-name"
maxLength={80}
                    name="name"
                    label="Name"
                    type="text"
                    placeholder="Your full name"
                    value={values.name}
                    onChange={handleChange}
                    error={status === 'error' ? fieldError('name', values) : ''}
                    autoFocus={firstErrorField === 'name'}
                  />
                  <div className="grid gap-5 sm:grid-cols-2">
                    <MessageInput
                      id="field-email"
maxLength={120}
                      name="email"
                      label="Email address"
                      type="email"
                      placeholder="you@company.com"
                      value={values.email}
                      onChange={handleChange}
                      error={status === 'error' ? fieldError('email', values) : ''}
                    />
                    <MessageInput
                      id="field-phone"
maxLength={20}
                      name="phone"
                      label="Phone number"
                      type="tel"
                      placeholder="+91 98221 21283"
                      value={values.phone}
                      onChange={handleChange}
                      error={status === 'error' ? fieldError('phone', values) : ''}
                    />
                  </div>
                  <MessageInput
                    id="field-company"
maxLength={120}
                    name="company"
                    label="Company name"
                    type="text"
                    placeholder="Your company (optional)"
                    optional
                    value={values.company}
                    onChange={handleChange}
                    error={status === 'error' ? fieldError('company', values) : ''}
                  />
                  <MessageInput
                    id="field-subject"
maxLength={120}
                    name="subject"
                    label="Subject"
                    type="text"
                    placeholder="Project enquiry, bulk order, artwork review…"
                    value={values.subject}
                    onChange={handleChange}
                    error={status === 'error' ? fieldError('subject', values) : ''}
                    autoFocus={firstErrorField === 'subject'}
                  />
                  <MessageInput
                    id="field-message"
maxLength={2000}
                    name="message"
                    label="Message"
                    type="textarea"
                    placeholder="Tell us about quantities, fabrics, artwork, timelines…"
                    value={values.message}
                    onChange={handleChange}
                    error={status === 'error' ? fieldError('message', values) : ''}
                    autoFocus={firstErrorField === 'message'}
                  />

                  <p className="flex flex-wrap gap-x-4 gap-y-2 text-[13px] text-muted">
                    <span className="flex items-center gap-1.5">
                      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
                        <path d="M10 3 3 17h14L10 3Z" stroke="currentColor" strokeWidth="1.6" />
                        <path d="M6 11h3.5v4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      This form is for project enquiries, artwork reviews and bulk quote requests.
                    </span>
                  </p>
                  <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                    <button
                      type="submit"
                      disabled={status === 'submitting'}
                      className={cn(
                        'inline-flex items-center justify-center rounded-full bg-gunmetal px-6 py-3.5 text-[15px] font-semibold uppercase tracking-[0.18em] text-white shadow-[0_8px_22px_rgba(41,50,65,0.25)] transition-all duration-200 hover:bg-yinmn focus:outline-none focus:ring-2 focus:ring-gunmetal/30 active:scale-[0.98]',
                        status === 'submitting' && 'opacity-80 cursor-wait pointer-events-none',
                      )}
                    >
                      {status === 'submitting' ? (
                        <span className="flex items-center gap-2">
                          <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                          Sending…
                        </span>
                      ) : (
                        <>
                          Send Message
                          <svg viewBox="0 0 20 20" className="ml-2 h-4.5 w-4.5" fill="none" aria-hidden="true">
                            <path d="M4.5 10h11M12.7 6.3l3.1 3.1M15.9 11.3l-3.1 3.1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </>
                      )}
                    </button>
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-full border-[1.5px] border-[#25D366] bg-white px-6 py-3.5 text-[15px] font-semibold uppercase tracking-[0.18em] text-gunmetal transition-colors duration-200 hover:bg-[#25D366]/10 focus:outline-none focus:ring-2 focus:ring-[#25D366]/40"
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
                      Send on WhatsApp
                    </a>
                  </div>
                </form>

                {status === 'error' && submitError ? (
                  <p className="mt-4 rounded-xl border border-red-200/70 bg-red-50/70 p-4 text-[14px] text-red-700">{submitError}</p>
                ) : null}

                {status === 'success' && (
                  <div className="mt-5 overflow-hidden rounded-xl border border-sienna/25 bg-[linear-gradient(135deg,rgba(238,108,77,0.08),rgba(255,255,255,0.95))] p-5 shadow-[0_8px_24px_rgba(238,108,77,0.08)]">
                    <div className="flex items-start gap-3.5">
                      <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-sienna/15 text-[15px] text-sienna ring-1 ring-sienna/20">✓</span>
                      <div className="min-w-0">
                        <p className="text-[15px] font-semibold text-gunmetal">Message sent</p>
                        <p className="mt-1.5 text-[14px] leading-relaxed text-muted">
                          Thank you. Our Pune sales desk will reply within 2 to 4 business hours.
                          {reference ? (
                            <>
                              {' '}
                              Your reference is <span className="font-semibold text-gunmetal">{reference}</span>.
                            </>
                          ) : null}{' '}
                          You can also email us at{' '}
                          <a href={emailHref} className="font-medium text-yinmn underline">
                            {COMPANY.email}
                          </a>
                          .
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <span className="rounded-full border border-yinmn/20 bg-white/60 px-3.5 py-1.5 text-[13px] font-medium text-yinmn ring-1 ring-yinmn/15">
                            {COMPANY.phoneMandai}
                          </span>
                          <span className="rounded-full border border-yinmn/20 bg-white/60 px-3.5 py-1.5 text-[13px] font-medium text-yinmn ring-1 ring-yinmn/15">
                            {COMPANY.email}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* CONTACT DETAILS */}
              <aside className="relative order-2 flex flex-col gap-4 lg:order-2 lg:min-w-[360px]">
                <div className="flex flex-col gap-3">
                  <ContactInfoCard
                    icon={<svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" aria-hidden="true"><path d="M3 4h14v12H3z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /><path d="M3 7l7 5 7-5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                    label="Email Us"
                    primary={COMPANY.email}
                    subtext="Send artwork, quote requests and general enquiries."
                    href={`mailto:${COMPANY.email}`}
                    tint="card-a"
                  />
                  <ContactInfoCard
                    icon={<svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" aria-hidden="true"><path d="M4 3h3l1.5 4-2 1.5a11 11 0 0 0 5 5l1.5-2 4 1.5v3a2 2 0 0 1-2 2A15 15 0 0 1 2 5a2 2 0 0 1 2-2Z" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>}
                    label="Call Us"
                    primary={COMPANY.phoneMandai}
                    subtext="Speak to our Pune sales desk for quotes and timelines."
                    href={`tel:${COMPANY.phoneMandaiRaw}`}
                    tint="card-b"
                  />
                  <ContactInfoCard
                    icon={<svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" aria-hidden="true"><path d="M10 2a6 6 0 0 0-6 6c0 4.5 6 10 6 10s6-5.5 6-10a6 6 0 0 0-6-6Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /><circle cx="10" cy="8" r="2" stroke="currentColor" strokeWidth="1.6" /></svg>}
                    label="Visit Us"
                    primary="Pune, Maharashtra"
                    subtext="Come to our Mandai & Shukrawar Peth office for fabric swatches and walk-in quotations."
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent('2nd Floor, Ankita Chambers, 351, Chhatrapati Shivaji Maharaj Rd, above Hotel Avishkar, Mandai, Shukrawar Peth, Pune, Maharashtra 411002')}`}
                    tint="card-a"
                  />
                </div>

                {/* SOCIAL LINKS */}
                <div className="rounded-2xl border border-line bg-white p-5 shadow-[0_10px_28px_-18px_rgba(41,50,65,0.14)]">
                  <p className="text-center text-[13px] font-semibold uppercase tracking-[0.18em] text-gunmetal/65">
                    Follow us
                  </p>
                  <div className="mt-4 grid grid-cols-3 gap-3">
                    <a
                      href="https://facebook.com/people/Systemagic-Printer/100068736681873/"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Systemagic Printers on Facebook"
                      className="group flex flex-col items-center gap-2 rounded-2xl border border-[#dbe4ec] bg-mist px-2 py-4 text-gunmetal transition-colors duration-200 hover:border-sienna/40 hover:text-sienna"
                    >
                      <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-[#1877F2] ring-1 ring-[#dbe4ec]">
                        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden="true">
                          <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.7" />
                          <path
                            d="M13.6 19v-5.6h1.9l.3-2.2h-2.2V9.8c0-.6.2-1.1 1.1-1.1h1.2V6.8c-.4-.1-1-.1-1.6-.1-1.7 0-2.8 1-2.8 2.9v1.6H9.6v2.2h1.9V19h2.1Z"
                            fill="currentColor"
                          />
                        </svg>
                      </span>
                      <span className="text-[13.5px] font-semibold">Facebook</span>
                    </a>
                    <a
                      href="https://instagram.com/systemagicprinters/"
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Systemagic Printers on Instagram"
                      className="group flex flex-col items-center gap-2 rounded-2xl border border-[#dbe4ec] bg-mist px-2 py-4 text-gunmetal transition-colors duration-200 hover:border-sienna/40 hover:text-sienna"
                    >
                      <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-[#E1306C] ring-1 ring-[#dbe4ec]">
                        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden="true">
                          <rect x="3.5" y="3.5" width="17" height="17" rx="5" stroke="currentColor" strokeWidth="1.7" />
                          <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.7" />
                          <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" />
                        </svg>
                      </span>
                      <span className="text-[13.5px] font-semibold">Instagram</span>
                    </a>
                    <a
                      href="https://youtube.com/@SystemagicPrintersPvt.Ltd."
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Systemagic Printers on YouTube"
                      className="group flex flex-col items-center gap-2 rounded-2xl border border-[#dbe4ec] bg-mist px-2 py-4 text-gunmetal transition-colors duration-200 hover:border-sienna/40 hover:text-sienna"
                    >
                      <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-[#FF0000] ring-1 ring-[#dbe4ec]">
                        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" aria-hidden="true">
                          <rect x="2.8" y="5.5" width="18.4" height="13" rx="4" stroke="currentColor" strokeWidth="1.7" />
                          <path d="M10.2 9.4v5.2l4.4-2.6-4.4-2.6Z" fill="currentColor" />
                        </svg>
                      </span>
                      <span className="text-[13.5px] font-semibold">YouTube</span>
                    </a>
                  </div>
                </div>
              </aside>
            </div>
          </Reveal>
        </div>

        {/* ---------- B2B QUOTE DESK ---------- */}
        <div className="mx-auto max-w-[1200px] px-5 py-8 sm:px-8 sm:py-10 lg:px-10">
          <Reveal>
            <div className="rounded-2xl border border-line bg-white p-6 sm:p-8 shadow-[0_10px_30px_-18px_rgba(41,50,65,0.12)]">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="eyebrow text-sienna">B2B wholesale quote desk</p>
                  <h2 className="mt-2 font-serif text-[24px] text-gunmetal sm:text-[28px]">
                    Need a bulk quotation? Use our 3-step form.
                  </h2>
                  <p className="mt-2 max-w-xl text-[14.5px] leading-relaxed text-muted">
                    Three short steps: company details, order &amp; branding requirements, then artwork &amp; review. Our
                    Pune sales desk replies with a confirmed quotation.
                  </p>
                  <ol className="mt-4 flex flex-wrap gap-3 text-[13.5px] font-medium text-gunmetal/80">
                    <li className="flex items-center gap-2">
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-sienna text-white">1</span>
                      Company details
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-sienna text-white">2</span>
                      Order &amp; branding
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="grid h-6 w-6 place-items-center rounded-full bg-sienna text-white">3</span>
                      Artwork &amp; review
                    </li>
                  </ol>
                </div>
                <Link to="/quote" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-gunmetal px-6 py-3 text-[14.5px] font-semibold text-white transition-colors duration-200 hover:bg-yinmn">
                  Open the quote desk →
                </Link>
              </div>
            </div>
          </Reveal>
        </div>

        {/* ---------- MAP ---------- */}
        <div className="mx-auto max-w-[1200px] px-5 pb-10 sm:px-8 sm:pb-12 lg:px-10">
          <Reveal>
            <div className="rounded-2xl border border-line bg-white overflow-hidden shadow-[0_12px_36px_-20px_rgba(41,50,65,0.18)]">
              <div className="sr-only">Google Maps location of Systemagic Printers, Pune</div>
              <iframe
                title="Systemagic Printers location"
                src={mapSrc}
                className="h-[420px] w-full border-0"
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
                onError={(e) => {
                  const target = e.currentTarget as HTMLIFrameElement;
                  target.src = mapFallback;
                }}
                style={{ minHeight: '420px' }}
              />
            </div>
          </Reveal>
        </div>
      </div>

    </>
  );
}

function ContactInfoCard({
  icon,
  label,
  primary,
  subtext,
  href,
  tint,
}: {
  icon: React.ReactNode;
  label: string;
  primary: string;
  subtext: string;
  href: string;
  tint: 'card-a' | 'card-b';
}) {
  const tintClass = tint === 'card-a' ? 'bg-cream ring-cream/60' : 'bg-sand ring-sand/60';

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        'group relative flex flex-col gap-2 overflow-hidden rounded-2xl border-2 p-5 text-center shadow-[0_10px_28px_-18px_rgba(41,50,65,0.14)]',
        tint === 'card-a' ? 'border-yinmn/25 ring-yinmn/15 hover:border-sienna/40' : 'border-yinmn/20 ring-yinmn/10 hover:border-sienna/40',
        'transition-colors duration-200 hover:shadow-[0_14px_32px_-16px_rgba(238,108,77,0.2)]',
      )}
      aria-label={`${label}: ${primary}`}
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/70 p-2.5 ring-1 ring-yinmn/15">
        <span className={cn('text-sienna', tint === 'card-b' && 'text-gunmetal')}>{icon}</span>
      </span>
      <p className="font-serif text-[19px] leading-none text-gunmetal sm:text-[21px]">{primary}</p>
      <p className="text-[13.5px] leading-relaxed text-muted">{subtext}</p>
      <span className="absolute left-4 top-4 h-2 w-2 rounded-full bg-sienna opacity-0 transition-opacity duration-200 group-hover:opacity-100 ring-1 ring-white" aria-hidden="true" />
    </a>
  );
}
