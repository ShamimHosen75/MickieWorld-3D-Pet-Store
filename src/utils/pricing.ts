import type { CartItem, DeliveryZone, Product, ProductVariant } from '../types';

/**
 * Pricing engine. All amounts are integers in minor units — never floats — so product detail,
 * cart, checkout and WhatsApp totals always agree.
 */

export const lineTotal = (unitPrice: number, quantity: number): number => {
  if (!Number.isInteger(unitPrice) || !Number.isInteger(quantity)) throw new Error('Prices and quantities must be integers');
  return unitPrice * quantity;
};

export const subtotal = (items: Pick<CartItem, 'unitPrice' | 'quantity'>[]): number =>
  items.reduce((sum, i) => sum + lineTotal(i.unitPrice, i.quantity), 0);

export interface Totals {
  subtotal: number;
  /** null → delivery charge must be confirmed by the seller. */
  delivery: number | null;
  discount: number;
  total: number;
  itemCount: number;
}

export function computeTotals(
  items: Pick<CartItem, 'unitPrice' | 'quantity'>[],
  zone?: DeliveryZone | null,
  approvedDiscount = 0,
): Totals {
  const sub = subtotal(items);
  const delivery = items.length === 0 ? 0 : zone ? zone.charge : null;
  const discount = Math.min(Math.max(0, Math.round(approvedDiscount)), sub);
  return {
    subtotal: sub,
    delivery,
    discount,
    total: sub + (delivery ?? 0) - discount,
    itemCount: items.reduce((n, i) => n + i.quantity, 0),
  };
}

export function getVariant(product: Product, variantId?: string): ProductVariant {
  return product.variants.find((v) => v.id === variantId) ?? product.variants.find((v) => v.available) ?? product.variants[0];
}

/** Lowest available selling price — used for "from" prices and sorting. */
export function fromPrice(product: Product): number {
  const avail = product.variants.filter((v) => v.available);
  return Math.min(...(avail.length ? avail : product.variants).map((v) => v.price));
}

export const isInStock = (product: Product) => product.variants.some((v) => v.available);
