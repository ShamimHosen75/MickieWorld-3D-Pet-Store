import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { useFocusTrap } from '../../hooks/useFocusTrap';

/** Accessible side drawer (desktop) / bottom sheet (mobile). Kept mounted for smooth transitions. */
export function Sheet({
  open,
  onClose,
  title,
  children,
  footer,
  side = 'right',
  width = 'max-w-md',
  labelId,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  side?: 'right' | 'left';
  width?: string;
  labelId: string;
}) {
  const ref = useFocusTrap<HTMLDivElement>(open, onClose);
  const translate = side === 'right' ? 'sm:translate-x-full' : 'sm:-translate-x-full';
  return (
    <div className={`fixed inset-0 z-[70] ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <div className={`absolute inset-0 bg-[#173e2f]/30 backdrop-blur-[2px] transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`} onClick={onClose} />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelId}
        inert={!open}
        className={`absolute bottom-0 flex max-h-[92dvh] w-full flex-col rounded-t-2xl bg-cream shadow-2xl transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] sm:top-0 sm:max-h-none sm:rounded-none ${width} ${
          side === 'right' ? 'sm:right-0' : 'sm:left-0'
        } ${open ? 'translate-y-0 sm:translate-x-0' : `translate-y-full sm:translate-y-0 ${translate}`}`}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 id={labelId} className="display text-xl">
            {title}
          </h2>
          <button type="button" onClick={onClose} className="grid size-10 place-items-center rounded-full hover:bg-sand" aria-label="Close">
            <X className="size-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4">{children}</div>
        {footer && <div className="border-t border-line bg-muted/60 px-5 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">{footer}</div>}
      </div>
    </div>
  );
}
