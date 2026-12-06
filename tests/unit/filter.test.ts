import { describe, expect, it } from 'vitest';
import { products } from '../../src/data/products';
import { defaultFilters, filterProducts, matchesQuery, sizeOptions } from '../../src/utils/filterProducts';
import { fromPrice } from '../../src/utils/pricing';

describe('product discovery', () => {
  it('has at least 24 products with cats prioritised', () => {
    expect(products.length).toBeGreaterThanOrEqual(24);
    expect(products[0].pet).toBe('cats');
    expect(products.filter((p) => p.pet === 'cats').length).toBeGreaterThan(products.filter((p) => p.pet === 'dogs').length);
  });

  it('searches name, pet, brand and tags (plural tolerant)', () => {
    const shampoo = products.find((p) => p.id === 'pet-grooming-shampoo')!;
    expect(matchesQuery(shampoo, 'shampoo')).toBe(true);
    expect(matchesQuery(shampoo, 'mickie care')).toBe(true);
    expect(filterProducts(products, { ...defaultFilters, query: 'cats treats' }).every((p) => p.pet === 'cats' && p.category === 'treats')).toBe(true);
    expect(filterProducts(products, { ...defaultFilters, query: 'zzzz' })).toHaveLength(0);
  });

  it('combines pet + category + price + stock filters', () => {
    const r = filterProducts(products, { ...defaultFilters, pets: ['cats', 'dogs'], categories: ['food'], maxPrice: 50000, inStockOnly: true });
    expect(r.length).toBeGreaterThan(0);
    r.forEach((p) => {
      expect(['cats', 'dogs']).toContain(p.pet);
      expect(p.category).toBe('food');
      expect(fromPrice(p)).toBeLessThanOrEqual(50000);
    });
  });

  it('filters by size label', () => {
    const r = filterProducts(products, { ...defaultFilters, sizes: ['7kg'] });
    expect(r.map((p) => p.id).sort()).toEqual(['cat-adult-chicken-fish', 'dog-adult-dry']);
    expect(sizeOptions(products).indexOf('500g')).toBeLessThan(sizeOptions(products).indexOf('1kg'));
  });

  it('sorts by price both ways and by name', () => {
    const asc = filterProducts(products, { ...defaultFilters, sort: 'price-asc' }).map(fromPrice);
    expect([...asc].sort((a, b) => a - b)).toEqual(asc);
    const desc = filterProducts(products, { ...defaultFilters, sort: 'price-desc' }).map(fromPrice);
    expect([...desc].sort((a, b) => b - a)).toEqual(desc);
    const names = filterProducts(products, { ...defaultFilters, sort: 'name-asc' }).map((p) => p.name);
    expect([...names].sort((a, b) => a.localeCompare(b))).toEqual(names);
  });
});
