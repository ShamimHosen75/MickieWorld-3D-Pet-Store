/**
 * Analytics event bridge. Events are pushed to window.dataLayer only when the visitor has
 * granted consent and an analytics ID is configured (VITE_GA4_ID / VITE_GTM_ID / VITE_META_PIXEL_ID).
 * No Purchase event exists: opening WhatsApp is not a completed order.
 */
export type AnalyticsEvent =
  | 'view_content'
  | 'view_item'
  | 'select_item'
  | 'search'
  | 'add_to_wishlist'
  | 'add_to_cart'
  | 'remove_from_cart'
  | 'begin_checkout'
  | 'bundle_created'
  | 'whatsapp_order_click'
  | 'cod_request_prepared';

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

const CONSENT_KEY = 'mw:analytics-consent';

export const analyticsConfigured = () =>
  Boolean(import.meta.env?.VITE_GA4_ID || import.meta.env?.VITE_GTM_ID || import.meta.env?.VITE_META_PIXEL_ID);

export function hasConsent(): boolean {
  try {
    return localStorage.getItem(CONSENT_KEY) === 'granted';
  } catch {
    return false;
  }
}

export function setConsent(granted: boolean) {
  try {
    localStorage.setItem(CONSENT_KEY, granted ? 'granted' : 'denied');
  } catch {
    /* ignore */
  }
}

export function track(event: AnalyticsEvent, params: Record<string, unknown> = {}) {
  if (typeof window === 'undefined') return;
  if (import.meta.env?.DEV) console.debug('[analytics]', event, params);
  if (!analyticsConfigured() || !hasConsent()) return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event, ...params });
}
