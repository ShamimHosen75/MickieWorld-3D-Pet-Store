import { describe, expect, it } from 'vitest';
import { BD_PHONE, buildOrderMessage, normalisePhone, whatsappUrl } from '../../src/utils/whatsapp';
import type { CartItem } from '../../src/types';
import { checkoutSchema } from '../../src/components/checkout/CheckoutModal';

const items: CartItem[] = [
  { id: 'a', productId: 'cat-adult-chicken-fish', variantId: 'cat-adult-chicken-fish-v2', productName: 'Premium Adult Cat Food — Chicken & Fish', variantLabel: '1kg', pet: 'cats', quantity: 2, unitPrice: 65000, image: '' },
  { id: 'b', productId: 'dog-rope-toy', variantId: 'dog-rope-toy-v1', productName: 'Rope Chew Toy', variantLabel: 'M (30cm)', pet: 'dogs', quantity: 1, unitPrice: 28000, image: '' },
];

describe('WhatsApp ordering', () => {
  it('builds a COD message with consistent totals', () => {
    const msg = buildOrderMessage({
      items,
      mode: 'cod',
      zone: { id: 'dhaka-inside', name: 'Inside Dhaka City', charge: 6000 },
      customer: { name: 'Rahim', phone: '01712345678', district: 'Dhaka', area: 'Dhanmondi', address: 'House 1, Road 2', notes: '' },
    });
    expect(msg).toContain('Hello MickieWorld!');
    expect(msg).toContain('Name: Rahim');
    expect(msg).toContain('1. Premium Adult Cat Food — Chicken & Fish');
    expect(msg).toContain('Quantity: 2');
    expect(msg).toContain('Total: ৳1,300 BDT');
    expect(msg).toContain('Subtotal: ৳1,580 BDT');
    expect(msg).toContain('Delivery Charge: ৳60 BDT');
    expect(msg).toContain('Estimated Total: ৳1,640 BDT');
    expect(msg).toContain('Payment Method: Cash on Delivery');
    expect(msg).toContain('Additional Notes: None');
  });

  it('marks delivery as to be confirmed in quick orders', () => {
    const msg = buildOrderMessage({ items: [items[0]], mode: 'quick' });
    expect(msg).toContain('Delivery Charge: To Be Confirmed');
    expect(msg).not.toContain('CUSTOMER INFORMATION');
  });

  it('encodes the message and never invents a number', () => {
    expect(whatsappUrl('Hi & bye', null)).toBe('https://wa.me/?text=Hi%20%26%20bye');
    expect(whatsappUrl('x', '8801700000000')).toBe('https://wa.me/8801700000000?text=x');
  });

  it('validates Bangladeshi mobile numbers', () => {
    expect(BD_PHONE.test(normalisePhone('017-1234 5678'))).toBe(true);
    expect(BD_PHONE.test('+8801912345678')).toBe(true);
    expect(BD_PHONE.test('0121234567')).toBe(false);
  });

  it('checkout schema requires complete details', () => {
    expect(checkoutSchema.safeParse({ name: 'A', phone: '1', district: '', zone: '', area: '', address: '' }).success).toBe(false);
    expect(
      checkoutSchema.safeParse({ name: 'Rahim', phone: '01712345678', district: 'Dhaka', zone: 'dhaka-inside', area: 'Dhanmondi', address: 'House 1, Road 2, Block A' }).success,
    ).toBe(true);
  });
});
