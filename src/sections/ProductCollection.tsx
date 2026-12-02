import { useEffect, useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { brands, products } from '../data/products';
import { petCategories, productCategories } from '../data/categories';
import { activeFilterCount, defaultFilters, filterProducts, sizeOptions } from '../utils/filterProducts';
import type { PetSlug, ProductCategorySlug, ProductFilters, SortKey } from '../types';
import { ProductCard } from '../components/products/ProductCard';
import { useUiStore } from '../stores/uiStore';
import { useDebounced } from '../hooks/useDebounced';
import { useRevealAll } from '../hooks/useReveal';
import { Sheet } from '../components/ui/Sheet';
import { track } from '../utils/analytics';
import { PawIcon } from '../components/ui/Icons';

const sorts: { value: SortKey; label: string }[] = [
  { value: 'featured', label: 'Featured' },
  { value: 'name-asc', label: 'Name A–Z' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
];

const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

export function ProductCollection() {
  const [filters, setFilters] = useState<ProductFilters>(defaultFilters);
  const [queryInput, setQueryInput] = useState('');
  const [sheet, setSheet] = useState(false);
  const query = useDebounced(queryInput, 220);
  const shopPet = useUiStore((s) => s.shopPet);
  const shopPetNonce = useUiStore((s) => s.shopPetNonce);

  // Category requests from the 3D world / Shop by Pet.
  useEffect(() => {
    if (!shopPetNonce) return;
    setFilters((f) => ({ ...f, pets: shopPet === 'all' ? [] : [shopPet] }));
  }, [shopPet, shopPetNonce]);

  useEffect(() => {
    setFilters((f) => ({ ...f, query }));
    if (query.trim()) track('search', { search_term: query.trim() });
  }, [query]);

  const results = useMemo(() => filterProducts(products, filters), [filters]);
  const sizes = useMemo(() => sizeOptions(products), []);
  const active = activeFilterCount(filters);
  useRevealAll([results]);

  const clearAll = () => {
    setFilters(defaultFilters);
    setQueryInput('');
  };

  const sidebar = <FilterPanel filters={filters} setFilters={setFilters} sizes={sizes} />;

  return (
    <section id="collection-grid" aria-labelledby="collection-title" className="scroll-mt-20 border-t border-line bg-muted/40 py-20">
      <div className="wrap">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="marker text-secondary">Complete collection</p>
            <h2 id="collection-title" className="display mt-3 text-[clamp(1.9rem,4.5vw,3.2rem)]">
              Find their <span className="editorial">favorites.</span>
            </h2>
          </div>
          <div className="flex w-full flex-col gap-2 sm:flex-row md:w-auto">
            <label className="relative block sm:w-72">
              <span className="sr-only">Search the collection</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-soft" />
              <input
                type="search"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder="Search food, toys, brands…"
                className="field pl-9 pr-9"
                data-testid="collection-search"
              />
              {queryInput && (
                <button type="button" onClick={() => setQueryInput('')} className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full hover:bg-sand" aria-label="Clear search">
                  <X className="size-4" />
                </button>
              )}
            </label>
            <label className="flex items-center gap-2">
              <span className="sr-only">Sort by</span>
              <select value={filters.sort} onChange={(e) => setFilters({ ...filters, sort: e.target.value as SortKey })} className="field sm:w-52" data-testid="sort-select">
                {sorts.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {/* pet chips */}
        <div className="no-scrollbar -mx-4 mb-6 flex gap-2 overflow-x-auto px-4" role="group" aria-label="Filter by pet">
          <button type="button" className="chip shrink-0" aria-pressed={filters.pets.length === 0} onClick={() => setFilters({ ...filters, pets: [] })}>
            All pets
          </button>
          {petCategories.map((p) => (
            <button key={p.slug} type="button" className="chip shrink-0" aria-pressed={filters.pets.includes(p.slug)} onClick={() => setFilters({ ...filters, pets: toggle(filters.pets, p.slug) })}>
              {p.name}
            </button>
          ))}
          <button type="button" className="chip shrink-0 lg:hidden" onClick={() => setSheet(true)}>
            <SlidersHorizontal className="size-3.5" /> Filters {active > 0 && `(${active})`}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[230px_1fr] [&>*]:min-w-0">
          <aside className="hidden lg:block" aria-label="Product filters">
            {sidebar}
          </aside>
          <div>
            <div className="mb-4 flex items-center justify-between text-sm">
              <p aria-live="polite" data-testid="result-count">
                <strong>{results.length}</strong> {results.length === 1 ? 'product' : 'products'}
              </p>
              {active > 0 && (
                <button type="button" onClick={clearAll} className="font-semibold text-secondary underline-offset-2 hover:underline">
                  Clear all filters
                </button>
              )}
            </div>
            {results.length ? (
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4 md:gap-4">
                {results.map((p, i) => (
                  <ProductCard key={p.id} product={p} index={i} />
                ))}
              </div>
            ) : (
              <div className="grid place-items-center rounded-2xl border border-dashed border-line bg-cream px-6 py-16 text-center">
                <PawIcon className="size-8 text-sage" />
                <p className="display mt-4 text-xl">Nothing here yet.</p>
                <p className="mt-2 max-w-sm text-sm text-ink-soft">No products match these filters. Try a different search or clear the filters.</p>
                <button type="button" onClick={clearAll} className="btn btn-outline mt-5">
                  Clear all filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      <Sheet
        open={sheet}
        onClose={() => setSheet(false)}
        title="Filters"
        labelId="filters-title"
        side="left"
        footer={
          <div className="flex gap-2">
            <button type="button" className="btn btn-outline flex-1" onClick={clearAll}>
              Clear all
            </button>
            <button type="button" className="btn btn-primary flex-1" onClick={() => setSheet(false)}>
              Show {results.length}
            </button>
          </div>
        }
      >
        {sidebar}
      </Sheet>
    </section>
  );
}

function FilterPanel({ filters, setFilters, sizes }: { filters: ProductFilters; setFilters: (f: ProductFilters) => void; sizes: string[] }) {
  const [min, setMin] = useState('');
  const [max, setMax] = useState('');
  useEffect(() => {
    setMin(filters.minPrice === null ? '' : String(filters.minPrice / 100));
    setMax(filters.maxPrice === null ? '' : String(filters.maxPrice / 100));
  }, [filters.minPrice, filters.maxPrice]);
  const applyPrice = () => {
    const lo = min.trim() === '' ? null : Math.max(0, Math.round(Number(min) * 100));
    const hi = max.trim() === '' ? null : Math.max(0, Math.round(Number(max) * 100));
    setFilters({ ...filters, minPrice: Number.isFinite(lo) ? lo : null, maxPrice: Number.isFinite(hi) ? hi : null });
  };
  return (
    <div className="space-y-7 text-sm">
      <Group title="Pet">
        {petCategories.map((p) => (
          <Check key={p.slug} label={p.name} checked={filters.pets.includes(p.slug)} onChange={() => setFilters({ ...filters, pets: toggle<PetSlug>(filters.pets, p.slug) })} />
        ))}
      </Group>
      <Group title="Product type">
        {productCategories.map((c) => (
          <Check key={c.slug} label={c.name} checked={filters.categories.includes(c.slug)} onChange={() => setFilters({ ...filters, categories: toggle<ProductCategorySlug>(filters.categories, c.slug) })} />
        ))}
      </Group>
      <Group title="Brand">
        {brands.map((b) => (
          <Check key={b} label={b} checked={filters.brands.includes(b)} onChange={() => setFilters({ ...filters, brands: toggle(filters.brands, b) })} />
        ))}
      </Group>
      <Group title="Price (৳)">
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            applyPrice();
          }}
        >
          <input aria-label="Minimum price in taka" inputMode="numeric" className="field min-h-9 px-2 py-1 text-sm" placeholder="Min" value={min} onChange={(e) => setMin(e.target.value.replace(/[^\d]/g, ''))} onBlur={applyPrice} />
          <span aria-hidden="true">–</span>
          <input aria-label="Maximum price in taka" inputMode="numeric" className="field min-h-9 px-2 py-1 text-sm" placeholder="Max" value={max} onChange={(e) => setMax(e.target.value.replace(/[^\d]/g, ''))} onBlur={applyPrice} />
        </form>
      </Group>
      <Group title="Weight / size">
        <div className="flex flex-wrap gap-1.5">
          {sizes.map((s) => (
            <button key={s} type="button" className="chip min-h-8 px-2.5 text-xs" aria-pressed={filters.sizes.includes(s)} onClick={() => setFilters({ ...filters, sizes: toggle(filters.sizes, s) })}>
              {s}
            </button>
          ))}
        </div>
      </Group>
      <Group title="Availability">
        <Check label="In stock only" checked={filters.inStockOnly} onChange={() => setFilters({ ...filters, inStockOnly: !filters.inStockOnly })} />
      </Group>
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="marker mb-3 text-ink-soft">{title}</legend>
      <div className="space-y-2">{children}</div>
    </fieldset>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5">
      <input type="checkbox" checked={checked} onChange={onChange} className="size-4 accent-[#173e2f]" />
      <span>{label}</span>
    </label>
  );
}
