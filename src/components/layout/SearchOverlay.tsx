import { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { useUiStore } from '../../stores/uiStore';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useDebounced } from '../../hooks/useDebounced';
import { products } from '../../data/products';
import { matchesQuery } from '../../utils/filterProducts';
import { petBySlug } from '../../data/categories';
import { formatPrice } from '../../utils/format';
import { fromPrice } from '../../utils/pricing';
import { track } from '../../utils/analytics';
import { ProductImage } from '../products/ProductImage';

const suggestions = ['cat food', 'treats', 'bowl', 'toy', 'grooming', 'bird seed', 'rabbit'];

export function SearchOverlay() {
  const overlay = useUiStore((s) => s.overlay);
  const close = useUiStore((s) => s.close);
  const openProduct = useUiStore((s) => s.openProduct);
  const open = overlay === 'search';
  const ref = useFocusTrap<HTMLDivElement>(open, close);
  const [q, setQ] = useState('');
  const dq = useDebounced(q, 180);
  const results = useMemo(() => (dq.trim() ? products.filter((p) => matchesQuery(p, dq)).slice(0, 8) : []), [dq]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[75]">
      <div className="absolute inset-0 bg-[#173e2f]/30 backdrop-blur-[2px]" onClick={close} />
      <div ref={ref} role="dialog" aria-modal="true" aria-label="Search products" className="relative mx-auto mt-0 max-h-[100dvh] w-full max-w-2xl overflow-y-auto bg-cream p-4 shadow-2xl sm:mt-20 sm:rounded-2xl sm:p-6">
        <div className="flex items-center gap-2">
          <label className="relative flex-1">
            <span className="sr-only">Search MickieWorld</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-5 -translate-y-1/2 text-ink-soft" />
            <input
              data-autofocus
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && dq && track('search', { search_term: dq })}
              placeholder="Search products, pets, brands…"
              className="field min-h-12 pl-10 text-base"
              data-testid="search-input"
            />
          </label>
          <button type="button" onClick={close} className="grid size-11 place-items-center rounded-full hover:bg-sand" aria-label="Close search">
            <X className="size-5" />
          </button>
        </div>
        {!dq.trim() && (
          <div className="mt-5">
            <p className="marker mb-3 text-ink-soft">Popular searches</p>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((s) => (
                <button key={s} type="button" className="chip" onClick={() => setQ(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}
        {dq.trim() && (
          <div className="mt-4" aria-live="polite">
            {results.length === 0 ? (
              <p className="py-8 text-center text-sm text-ink-soft">No products found for “{dq}”.</p>
            ) : (
              <ul className="divide-y divide-line">
                {results.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => {
                        close();
                        openProduct(p.id);
                      }}
                      className="flex w-full items-center gap-3 py-3 text-left hover:bg-sand/40"
                    >
                      <ProductImage src={p.images[0]} alt="" className="size-14 rounded-lg border border-line bg-white object-contain p-1" />
                      <span className="flex-1">
                        <span className="block text-sm font-bold">{p.name}</span>
                        <span className="block text-xs text-ink-soft">
                          {petBySlug[p.pet].name} · {p.type}
                        </span>
                      </span>
                      <span className="text-sm font-semibold tabular-nums">{formatPrice(fromPrice(p))}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
