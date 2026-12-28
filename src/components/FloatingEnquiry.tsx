import { COMPANY } from '../data/content';

const WHATSAPP_MESSAGE =
  'Hello Systemagic Printers, I would like to send an enquiry about custom printing and corporate merchandise. Please share the details.';

const WHATSAPP_LINK = `${COMPANY.whatsapp}?text=${encodeURIComponent(WHATSAPP_MESSAGE)}`;

/** Floating enquiry + WhatsApp buttons pinned to the bottom-right corner on every page. */
export function FloatingEnquiry() {
  return (
    <div className="fixed bottom-5 right-4 z-40 flex flex-col items-end gap-3 sm:right-5">
      <a
        href={WHATSAPP_LINK}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Send an enquiry on WhatsApp"
        className="hover-lift inline-flex items-center gap-2 rounded-full bg-sienna px-4 py-3 text-[14px] font-bold text-white shadow-[0_10px_26px_rgba(41,50,65,0.28)] transition-colors duration-200 hover:bg-[#d85a3b]"
      >
        <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" aria-hidden="true">
          <path
            d="M4.5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v8a1.5 1.5 0 0 1-1.5 1.5H11l-4.5 3v-3h-2A1.5 1.5 0 0 1 3 15V7a1.5 1.5 0 0 1 1.5-1.5Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M7.5 10h9M7.5 13h6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        Send Enquiry
      </a>

      <a
        href={WHATSAPP_LINK}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Systemagic Printers on WhatsApp"
        className="relative grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_10px_26px_rgba(41,50,65,0.28)] ring-2 ring-white transition-transform duration-200 hover:scale-110"
      >
        <span aria-hidden="true" className="ring-pulse pointer-events-none absolute inset-0 rounded-full bg-[#25D366]" />
        <svg viewBox="0 0 32 32" className="h-8 w-8" fill="currentColor" aria-hidden="true">
          <path d="M16.04 4.5c-6.3 0-11.42 5.1-11.42 11.4 0 2.02.53 3.99 1.54 5.72L4.5 27.5l6.02-1.58a11.46 11.46 0 0 0 5.52 1.4h.01c6.3 0 11.42-5.1 11.42-11.4 0-3.05-1.19-5.92-3.35-8.08a11.35 11.35 0 0 0-8.08-3.34Zm0 20.82h-.01a9.5 9.5 0 0 1-4.84-1.33l-.35-.2-3.57.94.95-3.48-.23-.36a9.44 9.44 0 0 1-1.45-5.05c0-5.23 4.26-9.49 9.5-9.49 2.54 0 4.92.99 6.71 2.78a9.42 9.42 0 0 1 2.78 6.72c0 5.23-4.26 9.48-9.49 9.48Zm5.21-7.1c-.29-.15-1.69-.83-1.95-.93-.26-.096-.45-.145-.64.145-.19.29-.74.93-.9 1.12-.17.19-.33.21-.62.07-.29-.145-1.2-.44-2.29-1.41-.85-.75-1.42-1.68-1.58-1.97-.17-.29-.02-.45.12-.59.13-.13.29-.34.44-.5.145-.17.19-.29.29-.48.096-.19.048-.36-.024-.5-.072-.145-.64-1.54-.88-2.11-.23-.55-.47-.48-.64-.49l-.55-.01c-.19 0-.5.072-.76.36-.26.29-1 .97-1 2.37s1.02 2.75 1.16 2.94c.145.19 2.01 3.07 4.87 4.3.68.29 1.21.47 1.63.6.68.22 1.31.19 1.8.12.55-.082 1.69-.69 1.93-1.36.24-.67.24-1.24.17-1.36-.07-.12-.26-.19-.55-.34Z" />
        </svg>
      </a>
    </div>
  );
}
