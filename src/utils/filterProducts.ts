import type { Product, ProductFilters } from '../types';
import { fromPrice, isInStock } from './pricing';
import { petBySlug, productCategories } from '../data/categories';

export const defaultFilters: ProductFilters = {
  query: '',
  pets: [],
  categories: [],
  brands: [],
  sizes: [],
  minPrice: null,
  maxPrice: null,
  inStockOnly: false,
  sort: 'featured',
};

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');

/** Text haystack: name, pet, brand, category, tags, description. */
export function searchText(p: Product): string {
  const cat = productCategories.find((c) => c.slug === p.category)?.name ?? '';
  return norm([p.name, p.brand, p.type, petBySlug[p.pet]?.name, cat, p.tags.join(' '), p.shortDescription].join(' '));
}

export function matchesQuery(p: Product, query: string): boolean {
  const terms = norm(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return true;
  const hay = searchText(p);
  // singular/plural tolerance: "cats" matches "cat"
  return terms.every((t) => hay.includes(t) || (t.endsWith('s') && hay.includes(t.slice(0, -1))));
}

export function filterProducts(list: Product[], f: ProductFilters): Product[] {
  const out = list.filter((p) => {
    if (!matchesQuery(p, f.query)) return false;
    if (f.pets.length && !f.pets.includes(p.pet)) return false;
    if (f.categories.length && !f.categories.includes(p.category)) return false;
    if (f.brands.length && !f.brands.includes(p.brand)) return false;
    if (f.sizes.length && !p.variants.some((v) => f.sizes.includes(v.label))) return false;
    if (f.inStockOnly && !isInStock(p)) return false;
    const price = fromPrice(p);
    if (f.minPrice !== null && price < f.minPrice) return false;
    if (f.maxPrice !== null && price > f.maxPrice) return false;
    return true;
  });
  return sortProducts(out, f.sort);
}

export function sortProducts(list: Product[], sort: ProductFilters['sort']): Product[] {
  const copy = [...list];
  switch (sort) {
    case 'name-asc':
      return copy.sort((a, b) => a.name.localeCompare(b.name));
    case 'price-asc':
      return copy.sort((a, b) => fromPrice(a) - fromPrice(b));
    case 'price-desc':
      return copy.sort((a, b) => fromPrice(b) - fromPrice(a));
    case 'featured':
    default:
      // stable: featured first, then catalogue order (cats first by design)
      return copy.sort((a, b) => Number(b.featured) - Number(a.featured));
  }
}

export function activeFilterCount(f: ProductFilters): number {
  return (
    f.pets.length +
    f.categories.length +
    f.brands.length +
    f.sizes.length +
    (f.minPrice !== null ? 1 : 0) +
    (f.maxPrice !== null ? 1 : 0) +
    (f.inStockOnly ? 1 : 0) +
    (f.query ? 1 : 0)
  );
}

/** Weight / size options that actually exist in the catalogue (for the size filter). */
export function sizeOptions(list: Product[]): string[] {
  const set = new Set<string>();
  list.forEach((p) => p.variants.forEach((v) => (v.weight || v.size) && set.add(v.label)));
  const weightValue = (s: string) => {
    const m = s.match(/^([\d.]+)\s*(kg|g|ml|l)\b/i);
    if (!m) return Number.MAX_SAFE_INTEGER;
    const n = parseFloat(m[1]);
    const unit = m[2].toLowerCase();
    return unit === 'kg' || unit === 'l' ? n * 1000 : n;
  };
  return [...set].sort((a, b) => weightValue(a) - weightValue(b) || a.localeCompare(b));
}
