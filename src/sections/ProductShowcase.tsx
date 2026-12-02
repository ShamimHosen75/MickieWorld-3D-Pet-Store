import { useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import { products } from '../data/products';
import { petBySlug } from '../data/categories';
import { ProductViewer } from '../components/products/ProductViewer';
import { formatPrice } from '../utils/format';
import { fromPrice } from '../utils/pricing';
import { useUiStore } from '../stores/uiStore';
import { useInView } from '../hooks/useInView';

export function ProductShowcase() {
  const showcase = products.filter((p) => p.viewer3d);
  const [id, setId] = useState(showcase[0]?.id);
  const openProduct = useUiStore((s) => s.openProduct);
  const [ref, inView] = useInView<HTMLDivElement>('200px');
  const current = showcase.find((p) => p.id === id) ?? showcase[0];
  if (!current) return null;
  return (
    <section aria-labelledby="showcase-title" className="py-20">
      <div className="wrap">
        <div className="reveal mb-8 max-w-2xl">
          <p className="marker text-secondary">Look a little closer</p>
          <h2 id="showcase-title" className="display mt-3 text-[clamp(1.9rem,4.5vw,3.2rem)]">
            Turn it around. <span className="editorial">Take a good look.</span>
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div ref={ref} className="min-w-0">
            {inView ? (
              <ProductViewer productId={current.id} label={current.name} className="aspect-[4/3] w-full border border-line" />
            ) : (
              <div className="aspect-[4/3] w-full rounded-xl border border-line bg-muted" />
            )}
          </div>
          <div className="flex min-w-0 flex-col">
            <div role="tablist" aria-label="Products available in 3D" className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-2 lg:flex-wrap">
              {showcase.map((p) => (
                <button key={p.id} type="button" role="tab" aria-selected={p.id === current.id} onClick={() => setId(p.id)} className="chip shrink-0" aria-pressed={p.id === current.id}>
                  {p.name.split(' — ')[0]}
                </button>
              ))}
            </div>
            <div className="mt-6 rounded-xl border border-line bg-white/50 p-6" aria-live="polite">
              <p className="marker text-ink-soft">
                {petBySlug[current.pet].name} · {current.type}
              </p>
              <h3 className="display mt-2 text-2xl">{current.name}</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">{current.shortDescription}</p>
              <p className="mt-4 text-xl font-bold">
                {current.variants.length > 1 && <span className="mr-1 text-xs font-semibold text-ink-soft">from</span>}
                {formatPrice(fromPrice(current))}
              </p>
              <button type="button" className="btn btn-primary mt-5 w-full" onClick={() => openProduct(current.id)}>
                <ShoppingBag className="size-4" /> View options & add to cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
