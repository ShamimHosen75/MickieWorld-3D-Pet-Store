import { storeConfig } from '../config/store';

/** Format integer minor units (poisha) as BDT, e.g. 125000 → "৳1,250". */
export function formatPrice(minor: number): string {
  const taka = minor / 100;
  const hasFraction = minor % 100 !== 0;
  const n = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: hasFraction ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(taka);
  return `${storeConfig.currency.symbol}${n}`;
}

/** Plain-text variant used in WhatsApp messages (keeps the taka sign, adds "BDT" for clarity). */
export function formatPriceText(minor: number): string {
  return `${formatPrice(minor)} BDT`;
}
