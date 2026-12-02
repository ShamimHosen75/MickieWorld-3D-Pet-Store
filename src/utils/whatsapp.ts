import type { CartItem, DeliveryZone } from '../types';
import { petBySlug } from '../data/categories';
import { storeConfig } from '../config/store';
import { computeTotals, lineTotal } from './pricing';
import { formatPriceText } from './format';

export interface CustomerDetails {
  name: string;
  phone: string;
  district: string;
  area: string;
  address: string;
  notes?: string;
}

export interface OrderMessageInput {
  items: CartItem[];
  customer?: CustomerDetails | null;
  zone?: DeliveryZone | null;
  /** 'cod' → full checkout; 'quick' → product/cart enquiry without delivery details. */
  mode: 'cod' | 'quick';
}

/** Build the WhatsApp order message from real application state. */
export function buildOrderMessage({ items, customer, zone, mode }: OrderMessageInput): string {
  const totals = computeTotals(items, zone ?? null);
  const L: string[] = [];
  L.push('Hello MickieWorld!');
  L.push(items.length === 1 && mode === 'quick' ? 'I would like to order the following item.' : 'I would like to place the following order.');
  if (customer) {
    L.push('');
    L.push('CUSTOMER INFORMATION');
    L.push(`Name: ${customer.name.trim()}`);
    L.push(`Phone: ${customer.phone.trim()}`);
    L.push(`Delivery Address: ${[customer.address.trim(), customer.area.trim(), customer.district.trim()].filter(Boolean).join(', ')}`);
  }
  L.push('');
  L.push('ORDER DETAILS');
  const bundles = new Map<string, string>();
  items.forEach((item, i) => {
    if (item.bundle) bundles.set(item.bundle.bundleId, item.bundle.name);
    L.push('');
    L.push(`${i + 1}. ${item.productName}`);
    L.push(`Pet Category: ${petBySlug[item.pet]?.name ?? item.pet}`);
    L.push(`Variant: ${item.variantLabel}`);
    L.push(`Quantity: ${item.quantity}`);
    L.push(`Unit Price: ${formatPriceText(item.unitPrice)}`);
    L.push(`Total: ${formatPriceText(lineTotal(item.unitPrice, item.quantity))}`);
    if (item.bundle) L.push(`Part of: ${item.bundle.name}`);
  });
  L.push('');
  L.push('ORDER SUMMARY');
  L.push(`Subtotal: ${formatPriceText(totals.subtotal)}`);
  L.push(`Delivery Charge: ${totals.delivery === null ? 'To Be Confirmed' : formatPriceText(totals.delivery)}`);
  if (zone) L.push(`Delivery Zone: ${zone.name}`);
  L.push(`Estimated Total: ${formatPriceText(totals.total)}${totals.delivery === null ? ' + delivery' : ''}`);
  L.push('Payment Method: Cash on Delivery');
  if (customer) L.push(`Additional Notes: ${customer.notes?.trim() || 'None'}`);
  L.push('');
  L.push('Please confirm my order and delivery availability.');
  L.push('Thank you!');
  return L.join('\n');
}

/**
 * Click-to-chat URL. Without a configured business number the message opens WhatsApp's
 * contact chooser (wa.me/?text=), so nothing is ever sent to an invented number.
 */
export function whatsappUrl(message: string, phone: string | null = storeConfig.whatsapp): string {
  const encoded = encodeURIComponent(message);
  return phone ? `https://wa.me/${phone}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}

export const isWhatsappConfigured = () => Boolean(storeConfig.whatsapp);

/** Bangladesh mobile numbers: 01XXXXXXXXX, optionally prefixed with +880 / 880. */
export const BD_PHONE = /^(?:\+?880|0)1[3-9]\d{8}$/;
export const normalisePhone = (s: string) => s.replace(/[\s-]/g, '');
