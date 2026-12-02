import { products } from '../data/products';
import { ProductCard } from '../components/products/ProductCard';
import type { ProductCategorySlug } from '../types';

const rows: { id: string; marker: string; title: [string, string]; cats: ProductCategorySlug[] }[] = [
  { id: 'food', marker: 'Pet food collection', title: ['Good food.', 'Happy bowls.'], cats: ['food', 'treats'] },
  { id: 'care', marker: 'Pet care & grooming', title: ['Everyday care,', 'gently done.'], cats: ['grooming', 'litter-care'] },
  { id: 'accessories', marker: 'Accessories & toys', title: ['Play, rest,', 'repeat.'], cats: ['accessories', 'toys'] },
];

/** Curated horizontal rails for food, care and accessories — data-driven from the catalogue. */
export function CategoryRows() {
  return (
    <div className="space-y-16 py-20">
      {rows.map((r) => {
        const list = products.filter((p) => r.cats.includes(p.category)).slice(0, 8);
        return (
          <section key={r.id} id={`rail-${r.id}`} aria-labelledby={`rail-${r.id}-title`}>
            <div className="wrap">
              <div className="reveal mb-6 flex items-end justify-between gap-4">
                <div>
                  <p className="marker text-secondary">{r.marker}</p>
                  <h2 id={`rail-${r.id}-title`} className="display mt-2 text-[clamp(1.6rem,3.6vw,2.5rem)]">
                    {r.title[0]} <span className="editorial">{r.title[1]}</span>
                  </h2>
                </div>
                <p className="hidden text-xs text-ink-soft sm:block">{list.length} products · scroll →</p>
              </div>
              <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-2 md:gap-4">
                {list.map((p, i) => (
                  <div key={p.id} className="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[23%] xl:w-[19%]">
                    <ProductCard product={p} index={i} />
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
