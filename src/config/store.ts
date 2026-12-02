import type { StoreConfig } from '../types';

/**
 * Central store configuration. Values set to `null` are placeholders that the business owner
 * must supply — the UI shows "To be confirmed" instead of inventing details.
 *
 * WhatsApp: set VITE_WHATSAPP_NUMBER (international format, digits only, e.g. 8801XXXXXXXXX)
 * in a .env file or Vercel project settings. Until then WhatsApp links open the generic
 * share chooser (wa.me/?text=) so the customer can pick the shop's chat manually.
 */
const envWhatsapp = (import.meta.env?.VITE_WHATSAPP_NUMBER as string | undefined)?.replace(/\D/g, '') || null;

export const storeConfig: StoreConfig = {
  brandName: 'MickieWorld',
  domain: 'mickieworld.com',
  tagline: 'Where Happy Pets Belong.',
  slogan: 'A Little World of Big Love.',
  logo: '/branding/logo-full.webp',
  icon: '/branding/mickie-icon.webp',
  favicon: '/icons/favicon-32.png',
  currency: { code: 'BDT', symbol: '৳', locale: 'en-BD' },
  phone: null,
  whatsapp: envWhatsapp,
  email: null,
  address: null,
  businessHours: null,
  social: [
    { label: 'Facebook', url: null },
    { label: 'Instagram', url: null },
    { label: 'TikTok', url: null },
  ],
  // Demonstration delivery charges — replace with the approved courier rates.
  deliveryZones: [
    { id: 'dhaka-inside', name: 'Inside Dhaka City', charge: 6000 },
    { id: 'dhaka-suburbs', name: 'Dhaka Suburbs (Savar, Gazipur, Narayanganj)', charge: 10000 },
    { id: 'outside-dhaka', name: 'Outside Dhaka', charge: 13000 },
    { id: 'other', name: 'Other / Not sure', charge: null },
  ],
  orderingNote:
    'Final prices, stock and delivery availability are confirmed by MickieWorld on WhatsApp before your order is processed.',
  maxQuantityPerLine: 20,
};

export const isDemoCatalog = true;
