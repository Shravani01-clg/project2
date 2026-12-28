import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { COMPANY } from '../data/content';
import { openCatalogueOverlay } from '../lib/catalogue';

type ChatAction = { label: string; to?: string; href?: string; catalogue?: boolean };

type ChatMessage = {
  id: number;
  from: 'bot' | 'user';
  text: string;
  actions?: ChatAction[];
};

type Reply = { text: string; actions?: ChatAction[] };

const QUICK_REPLIES = [
  'Get a quote',
  'Browse products',
  'Minimum order',
  'Delivery & timing',
];

const CONTACT_ACTIONS: ChatAction[] = [
  { label: 'WhatsApp us', href: COMPANY.whatsapp },
  { label: 'Email us', href: `mailto:${COMPANY.email}` },
  { label: 'Call us', href: `tel:${COMPANY.phoneMandaiRaw}` },
  { label: 'Contact page', to: '/contact' },
];

const FAQ_REPLIES: Array<{ keywords: string[]; reply: Reply }> = [
  {
    keywords: ['quote', 'price', 'pricing', 'cost', 'rate', 'bulk', 'buy'],
    reply: {
      text: 'Final pricing depends on the product, quantity, fabric and printing method. Share your requirement on the quote desk and we send a written quote with a digital mockup in 24–48 hours.',
      actions: [
        { label: 'Request final quote', to: '/quote' },
        { label: 'WhatsApp us', href: COMPANY.whatsapp },
      ],
    },
  },
  {
    keywords: ['product', 'catalogue', 'catalog', 't-shirt', 'tshirt', 'hoodie', 'cap', 'umbrella', 'bag', 'backpack'],
    reply: {
      text: 'We print corporate t-shirts, polos, hoodies, caps, umbrellas, backpacks and promotional gifts. Open the catalogue to see all products.',
      actions: [{ label: 'Open catalogue', catalogue: true }],
    },
  },
  {
    keywords: ['minimum', 'moq', 'quantity', 'pieces', 'units'],
    reply: {
      text: 'MOQ starts at 20–25 pieces for customised apparel and 50 pieces for caps, umbrellas and promotional items. Product pages show the MOQ where it is confirmed.',
    },
  },
  {
    keywords: ['delivery', 'deliver', 'ship', 'shipping', 'pune', 'pcmc', 'where', 'location', 'address', 'visit'],
    reply: {
      text: `We deliver across Pune and PCMC and ship across India. Head office: ${COMPANY.offices[0].address}. Branch: ${COMPANY.offices[1].address}.`,
      actions: [
        { label: 'WhatsApp us', href: COMPANY.whatsapp },
        { label: 'Contact page', to: '/contact' },
      ],
    },
  },
  {
    keywords: ['time', 'timing', 'long', 'turnaround', 'urgent', 'fast', 'delivery time', 'how many days'],
    reply: {
      text: 'Standard production takes 5–7 business days after you approve the digital mockup. Urgent orders can be done in 46–72 hours if capacity allows.',
    },
  },
  {
    keywords: ['logo', 'artwork', 'design', 'mockup', 'proof', 'file'],
    reply: {
      text: 'Yes, we print your logo. Send vector files (AI, CDR, EPS, PDF, SVG) or images (PNG, JPG). Our team sends a digital mockup in 24–48 hours, and production starts only after your approval.',
      actions: [{ label: 'Request final quote', to: '/quote' }],
    },
  },
  {
    keywords: ['sample', 'swatch', 'fabric', 'visit office'],
    reply: {
      text: 'Yes. Fabric swatches and sample checks can be arranged at our Mandai works or our Wakad branch. Call us to book a visit.',
      actions: [
        { label: 'Call us', href: `tel:${COMPANY.phoneMandaiRaw}` },
        { label: 'WhatsApp us', href: COMPANY.whatsapp },
      ],
    },
  },
  {
    keywords: ['phone', 'call', 'contact', 'human', 'person', 'talk', 'email', 'whatsapp', 'help'],
    reply: {
      text: `You can reach our Pune sales desk on ${COMPANY.phoneMandai} (Mandai) or ${COMPANY.phoneWakad} (Wakad), or email ${COMPANY.email}. Open hours: ${COMPANY.hours}.`,
      actions: CONTACT_ACTIONS,
    },
  },
  {
    keywords: ['hi', 'hello', 'hey', 'namaste', 'good morning', 'good evening'],
    reply: {
      text: 'Hello! Ask me about products, pricing, minimum order, delivery or artwork. Or pick a quick option below.',
    },
  },
];

const FALLBACK_REPLY: Reply = {
  text: 'I can help with products, quotes, minimum order, delivery and artwork. For anything else, message our sales desk directly.',
  actions: CONTACT_ACTIONS,
};

function findReply(input: string): Reply {
  const text = input.toLowerCase();
  for (const item of FAQ_REPLIES) {
    if (item.keywords.some((word) => text.includes(word))) return item.reply;
  }
  return FALLBACK_REPLY;
}

function ChatIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M4.5 6.2A2.7 2.7 0 0 1 7.2 3.5h9.6a2.7 2.7 0 0 1 2.7 2.7v7a2.7 2.7 0 0 1-2.7 2.7h-5l-4.6 3.4v-3.4H7.2a2.7 2.7 0 0 1-2.7-2.7v-7Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path d="M8.5 9h7M8.5 12h4.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      from: 'bot',
      text: `Hi! I'm the ${COMPANY.name} assistant. Ask me about products, quotes, minimum order or delivery.`,
    },
  ]);
  const nextId = useRef(2);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (open) endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, typing, open]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const send = (raw: string) => {
    const text = raw.trim();
    if (!text || typing) return;
    const userMessage: ChatMessage = { id: nextId.current++, from: 'user', text };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setTyping(true);

    const reply = findReply(text);
    timerRef.current = window.setTimeout(() => {
      setMessages((prev) => [...prev, { id: nextId.current++, from: 'bot', ...reply }]);
      setTyping(false);
    }, 550);
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    send(input);
  };

  return (
    <>
      {/* Chat panel */}
      {open ? (
        <div
          id="chat-widget-panel"
          role="dialog"
          aria-label={`Chat with ${COMPANY.name}`}
          className="fixed bottom-20 right-4 z-50 flex max-h-[70vh] w-[calc(100vw-2rem)] max-w-[360px] flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-[0_18px_50px_-12px_rgba(41,50,65,0.35)] sm:bottom-24 sm:right-6"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 bg-gunmetal px-4 py-3.5 text-white">
            <div className="flex items-center gap-3">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-white/15 text-white">
                <ChatIcon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-[14.5px] font-semibold leading-tight">{COMPANY.name}</p>
                <p className="mt-0.5 text-[12px] text-white/70">Usually replies right away</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
              className="grid h-8 w-8 place-items-center rounded-full text-white/80 transition-colors hover:bg-white/15 hover:text-white"
            >
              <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
                <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-cream/40 px-4 py-4" aria-live="polite">
            {messages.map((message) => (
              <div key={message.id} className={message.from === 'user' ? 'flex justify-end' : 'flex justify-start'}>
                <div
                  className={
                    message.from === 'user'
                      ? 'max-w-[85%] rounded-2xl rounded-br-md bg-gunmetal px-3.5 py-2.5 text-[14px] leading-relaxed text-white'
                      : 'max-w-[90%] rounded-2xl rounded-bl-md border border-line bg-white px-3.5 py-2.5 text-[14px] leading-relaxed text-gunmetal'
                  }
                >
                  <p>{message.text}</p>
                  {message.actions?.length ? (
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {message.actions.map((action) =>
                        action.catalogue ? (
                          <button
                            key={action.label}
                            type="button"
                            onClick={() => {
                              setOpen(false);
                              openCatalogueOverlay();
                            }}
                            className="rounded-full bg-gunmetal px-3.5 py-1.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-yinmn"
                          >
                            {action.label}
                          </button>
                        ) : action.to ? (
                          <Link
                            key={action.label}
                            to={action.to}
                            onClick={() => setOpen(false)}
                            className="rounded-full bg-gunmetal px-3.5 py-1.5 text-[12.5px] font-semibold text-white transition-colors hover:bg-yinmn"
                          >
                            {action.label}
                          </Link>
                        ) : (
                          <a
                            key={action.label}
                            href={action.href}
                            target={action.href?.startsWith('http') ? '_blank' : undefined}
                            rel={action.href?.startsWith('http') ? 'noopener noreferrer' : undefined}
                            className="rounded-full border border-gunmetal/40 bg-white px-3.5 py-1.5 text-[12.5px] font-semibold text-gunmetal transition-colors hover:border-yinmn hover:text-yinmn"
                          >
                            {action.label}
                          </a>
                        ),
                      )}
                    </div>
                  ) : null}
                </div>
              </div>
            ))}
            {typing ? (
              <div className="flex justify-start">
                <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-line bg-white px-3.5 py-3">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted [animation-delay:-0.2s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted [animation-delay:-0.1s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted" />
                </div>
              </div>
            ) : null}
            <div ref={endRef} />
          </div>

          {/* Quick replies */}
          <div className="flex gap-2 overflow-x-auto border-t border-line bg-white px-3 py-2.5 no-scrollbar">
            {QUICK_REPLIES.map((label) => (
              <button
                key={label}
                type="button"
                onClick={() => send(label)}
                className="shrink-0 rounded-full border border-line bg-mist px-3 py-1.5 text-[12.5px] font-medium text-gunmetal transition-colors hover:border-sienna hover:text-sienna"
              >
                {label}
              </button>
            ))}
          </div>

          {/* Input */}
          <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-line bg-white px-3 py-3">
            <label htmlFor="chat-widget-input" className="sr-only">
              Type your message
            </label>
            <input
              ref={inputRef}
              id="chat-widget-input"
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Type your question..."
              className="min-w-0 flex-1 rounded-full border border-line bg-mist px-3.5 py-2 text-[14px] text-gunmetal placeholder:text-muted/60 focus:border-sienna focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || typing}
              aria-label="Send message"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gunmetal text-white transition-colors hover:bg-yinmn disabled:cursor-not-allowed disabled:opacity-50"
            >
              <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
                <path d="M3.5 10 16.5 3.8 13.8 16.2 9.4 11.8 3.5 10Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                <path d="m9.4 11.8 7.1-8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </button>
          </form>
        </div>
      ) : null}

      {/* Floating button */}
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="chat-widget-panel"
        aria-label={open ? 'Close chat' : 'Chat with us'}
        className="fixed bottom-5 right-4 z-50 inline-flex items-center gap-2 rounded-full bg-gunmetal px-4 py-3 text-[14px] font-semibold text-white shadow-[0_12px_30px_-8px_rgba(41,50,65,0.45)] transition-all duration-200 hover:bg-yinmn active:scale-95 sm:bottom-6 sm:right-6"
      >
        {open ? (
          <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" aria-hidden="true">
            <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        ) : (
          <ChatIcon className="h-5 w-5" />
        )}
        <span>{open ? 'Close' : 'Chat with us'}</span>
      </button>
    </>
  );
}
