import { describe, expect, it } from 'vitest';
import { computeTotals, fromPrice, getVariant, lineTotal, subtotal } from '../../src/utils/pricing';
import { formatPrice } from '../../src/utils/format';
import { productById } from '../../src/data/products';

describe('pricing engine', () => {
  it('multiplies integer minor units', () => {
    expect(lineTotal(65000, 3)).toBe(195000);
    expect(() => lineTotal(650.5, 1)).toThrow();
  });

  it('sums line totals without float drift', () => {
    const items = Array.from({ length: 10 }, () => ({ unitPrice: 1010, quantity: 3 }));
    expect(subtotal(items)).toBe(30300);
  });

  it('adds delivery and approved discount only', () => {
    const t = computeTotals([{ unitPrice: 65000, quantity: 2 }], { id: 'z', name: 'Z', charge: 6000 }, 5000);
    expect(t).toMatchObject({ subtotal: 130000, delivery: 6000, discount: 5000, total: 131000, itemCount: 2 });
  });

  it('keeps delivery null when it must be confirmed', () => {
    const t = computeTotals([{ unitPrice: 10000, quantity: 1 }], { id: 'o', name: 'Other', charge: null });
    expect(t.delivery).toBeNull();
    expect(t.total).toBe(10000);
  });

  it('never discounts below zero', () => {
    expect(computeTotals([{ unitPrice: 1000, quantity: 1 }], null, 99999).total).toBe(0);
  });

  it('formats BDT', () => {
    expect(formatPrice(125000)).toBe('৳1,250');
    expect(formatPrice(12550)).toBe('৳125.50');
  });

  it('resolves variants and skips unavailable ones by default', () => {
    const p = productById['cat-adult-chicken-fish'];
    expect(getVariant(p, 'cat-adult-chicken-fish-v2').label).toBe('1kg');
    expect(getVariant(p, 'nope').available).toBe(true);
    expect(fromPrice(p)).toBe(38000);
  });
});
