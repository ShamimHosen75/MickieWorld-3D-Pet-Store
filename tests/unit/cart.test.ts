import { beforeEach, describe, expect, it } from 'vitest';
import { sanitizeCart, useCartStore } from '../../src/stores/cartStore';
import { optionsFor, useBundleStore, bundleLinesArray } from '../../src/stores/bundleStore';

beforeEach(() => {
  useCartStore.setState({ items: [] });
  useBundleStore.setState({ pet: 'cats', lines: {} });
});

describe('cart', () => {
  it('merges identical product+variant and separates different variants', () => {
    const { add } = useCartStore.getState();
    add('cat-adult-chicken-fish', 'cat-adult-chicken-fish-v1', 1);
    add('cat-adult-chicken-fish', 'cat-adult-chicken-fish-v1', 2);
    add('cat-adult-chicken-fish', 'cat-adult-chicken-fish-v2', 1);
    const items = useCartStore.getState().items;
    expect(items).toHaveLength(2);
    expect(items[0].quantity).toBe(3);
  });

  it('rejects unavailable variants and unknown products', () => {
    const { add } = useCartStore.getState();
    expect(add('cat-adult-chicken-fish', 'cat-adult-chicken-fish-v4')).toBe(false);
    expect(add('nope', 'x')).toBe(false);
  });

  it('updates quantity within limits and removes lines', () => {
    const s = useCartStore.getState();
    s.add('dog-rope-toy', 'dog-rope-toy-v1');
    const id = useCartStore.getState().items[0].id;
    s.setQuantity(id, 999);
    expect(useCartStore.getState().items[0].quantity).toBe(20);
    s.setQuantity(id, 0);
    expect(useCartStore.getState().items[0].quantity).toBe(1);
    s.remove(id);
    expect(useCartStore.getState().items).toHaveLength(0);
  });

  it('sanitises restored data and refreshes prices from the catalogue', () => {
    const restored = sanitizeCart([
      { productId: 'cat-adult-chicken-fish', variantId: 'cat-adult-chicken-fish-v2', quantity: 2, unitPrice: 1 },
      { productId: 'ghost', variantId: 'x', quantity: 1 },
      'garbage',
      { productId: 'cat-adult-chicken-fish', variantId: 'cat-adult-chicken-fish-v2', quantity: 1 },
    ]);
    expect(restored).toHaveLength(1);
    expect(restored[0]).toMatchObject({ unitPrice: 65000, quantity: 3 });
    expect(sanitizeCart({ not: 'array' })).toEqual([]);
  });

  it('keeps bundle lines separate from loose items', () => {
    const s = useCartStore.getState();
    s.add('dog-rope-toy', 'dog-rope-toy-v1');
    s.addMany([{ productId: 'dog-rope-toy', variantId: 'dog-rope-toy-v1', quantity: 1 }], { bundleId: 'b1', pet: 'dogs', name: 'Dog care box' });
    expect(useCartStore.getState().items).toHaveLength(2);
  });
});

describe('essentials bundle', () => {
  it('only suggests products for the selected species', () => {
    optionsFor('birds', 'food').forEach((p) => expect(p.pet).toBe('birds'));
    expect(optionsFor('rabbits', 'grooming')).toHaveLength(0);
    expect(optionsFor('cats', 'grooming').map((p) => p.id)).toContain('pet-grooming-shampoo');
  });

  it('selects, changes variants and quantities, resets on pet change', () => {
    const b = useBundleStore.getState();
    b.choose('food', 'cat-adult-chicken-fish');
    b.setVariant('food', 'cat-adult-chicken-fish-v3');
    b.setQuantity('food', 2);
    const rows = bundleLinesArray(useBundleStore.getState().lines);
    expect(rows[0].unitPrice * rows[0].line.quantity).toBe(370000);
    b.setVariant('food', 'cat-adult-chicken-fish-v4'); // unavailable → ignored
    expect(useBundleStore.getState().lines.food?.variantId).toBe('cat-adult-chicken-fish-v3');
    useBundleStore.getState().setPet('dogs');
    expect(useBundleStore.getState().lines).toEqual({});
  });
});
