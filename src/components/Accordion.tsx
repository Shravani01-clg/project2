import { useId, useState } from 'react';
import type { FaqItem } from '../data/content';
import { cn } from '../lib/format';

interface AccordionProps {
  items: FaqItem[];
  /** Index of the item open by default. -1 = all closed. */
  defaultOpen?: number;
}

export function Accordion({ items, defaultOpen = -1 }: AccordionProps) {
  const [open, setOpen] = useState<number>(defaultOpen);
  const baseId = useId();

  return (
    <div className="divide-y divide-line border-y border-line">
      {items.map((item, index) => {
        const isOpen = open === index;
        const buttonId = `${baseId}-button-${index}`;
        const panelId = `${baseId}-panel-${index}`;
        return (
          <div
            key={item.q}
            className="fade-up group relative"
            style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
          >
            <span
              aria-hidden="true"
              className={cn(
                'absolute left-0 top-3 bottom-3 w-[2px] origin-top rounded-full bg-sienna transition-transform duration-300 ease-out',
                isOpen ? 'scale-y-100' : 'scale-y-0 group-hover:scale-y-50 group-hover:bg-sienna/40',
              )}
            />
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpen(isOpen ? -1 : index)}
                className="flex w-full items-center justify-between gap-6 py-5 pl-4 text-left transition-colors duration-200 hover:text-sienna"
              >
                <span
                  className={cn(
                    'text-[14.5px] font-medium transition-colors duration-200 sm:text-[15.5px]',
                    isOpen ? 'text-sienna' : 'text-gunmetal group-hover:text-sienna',
                  )}
                >
                  {item.q}
                </span>
                <span
                  aria-hidden="true"
                  className={cn(
                    'grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[15px] leading-none transition-all duration-300',
                    isOpen
                      ? 'rotate-45 border-sienna bg-sienna text-white shadow-[0_6px_14px_-6px_rgba(238,108,77,0.9)]'
                      : 'border-line text-yinmn group-hover:border-sienna/50 group-hover:text-sienna',
                  )}
                >
                  +
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className={cn(
                'grid transition-[grid-template-rows,opacity] duration-300 ease-out',
                isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
              )}
            >
              <div className="overflow-hidden">
                <p className="max-w-3xl pb-5 pl-4 pr-8 text-[13.5px] leading-relaxed text-muted sm:text-[14px]">
                  {item.a}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
