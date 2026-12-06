import { create } from 'zustand';
import type { CartBundleInfo, CartItem, Product } from '../types';
import { productById } from '../data/products';
import { storeConfig } from '../config/store';
import { getVariant } from '../utils/pricing';
import { readJSON, writeJSON } from '../utils/storage';
import { track } from '../utils/analytics';

const KEY = 'mw:cart:v1';

export const cartItemId = (productId: string, variantId: string, bundleId?: string) =>
  [productId, variantId, bundleId].filter(Boolean).join('::');

const clampQty = (q: number) => Math.max(1, Math.min(storeConfig.maxQuantityPerLine, Math.floor(q)));

/**
 * Restore cart lines from storage, re-validating every line against the live catalogue:
 * unknown products/variants are dropped and prices/names are refreshed from configuration,
 * so a tampered or stale cart can never change what a customer is charged.
 */
export function sanitizeCart(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  const out: CartItem[] = [];
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue;
    const e = entry as Partial<CartItem>;
    if (typeof e.productId !== 'string' || typeof e.variantId !== 'string') continue;
    const product = productById[e.productId];
    if (!product) continue;
    const variant = product.variants.find((v) => v.id === e.variantId);
    if (!variant || !variant.available) continue;
    const qty = typeof e.quantity === 'number' && Number.isFinite(e.quantity) ? clampQty(e.quantity) : 1;
    const bundle =
      e.bundle && typeof e.bundle === 'object' && typeof e.bundle.bundleId === 'string' && typeof e.bundle.name === 'string'
        ? { bundleId: e.bundle.bundleId, name: e.bundle.name, pet: e.bundle.pet ?? product.pet }
        : undefined;
    const id = cartItemId(product.id, variant.id, bundle?.bundleId);
    const existing = out.find((i) => i.id === id);
    if (existing) existing.quantity = clampQty(existing.quantity + qty);
    else out.push(toLine(product, variant.id, qty, bundle));
  }
  return out;
}

function toLine(product: Product, variantId: string, quantity: number, bundle?: CartBundleInfo): CartItem {
  const variant = getVariant(product, variantId);
  return {
    id: cartItemId(product.id, variant.id, bundle?.bundleId),
    productId: product.id,
    variantId: variant.id,
    productName: product.name,
    variantLabel: variant.label,
    pet: product.pet,
    quantity: clampQty(quantity),
    unitPrice: variant.price,
    image: product.images[0],
    bundle,
  };
}

interface CartState {
  items: CartItem[];
  lastAddedAt: number;
  add: (productId: string, variantId: string, quantity?: number, bundle?: CartBundleInfo) => boolean;
  addMany: (lines: { productId: string; variantId: string; quantity: number }[], bundle?: CartBundleInfo) => void;
  setQuantity: (id: string, quantity: number) => void;
  remove: (id: string) => void;
  removeBundle: (bundleId: string) => void;
  clear: () => void;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: sanitizeCart(readJSON<unknown>(KEY, [])),
  lastAddedAt: 0,
  add: (productId, variantId, quantity = 1, bundle) => {
    const product = productById[productId];
    if (!product) return false;
    const variant = product.variants.find((v) => v.id === variantId);
    if (!variant || !variant.available) return false;
    const id = cartItemId(productId, variantId, bundle?.bundleId);
    const items = [...get().items];
    const idx = items.findIndex((i) => i.id === id);
    if (idx >= 0) items[idx] = { ...items[idx], quantity: clampQty(items[idx].quantity + quantity) };
    else items.push(toLine(product, variantId, quantity, bundle));
    set({ items, lastAddedAt: Date.now() });
    track('add_to_cart', { item_id: productId, variant: variant.label, quantity, value: variant.price / 100, currency: 'BDT' });
    return true;
  },
  addMany: (lines, bundle) => {
    let items = [...get().items];
    for (const l of lines) {
      const product = productById[l.productId];
      const variant = product?.variants.find((v) => v.id === l.variantId);
      if (!product || !variant?.available) continue;
      const id = cartItemId(l.productId, l.variantId, bundle?.bundleId);
      const idx = items.findIndex((i) => i.id === id);
      if (idx >= 0) items[idx] = { ...items[idx], quantity: clampQty(items[idx].quantity + l.quantity) };
      else items = [...items, toLine(product, l.variantId, l.quantity, bundle)];
    }
    set({ items, lastAddedAt: Date.now() });
  },
  setQuantity: (id, quantity) =>
    set({ items: get().items.map((i) => (i.id === id ? { ...i, quantity: clampQty(quantity) } : i)) }),
  remove: (id) => {
    const item = get().items.find((i) => i.id === id);
    if (item) track('remove_from_cart', { item_id: item.productId, quantity: item.quantity });
    set({ items: get().items.filter((i) => i.id !== id) });
  },
  removeBundle: (bundleId) => set({ items: get().items.filter((i) => i.bundle?.bundleId !== bundleId) }),
  clear: () => set({ items: [] }),
}));

useCartStore.subscribe((s) => writeJSON(KEY, s.items));
