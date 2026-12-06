# Deployment guide

The site is a static Vite build (`dist/`), so any static host works. `vercel.json` is included for Vercel.

> Nothing has been deployed publicly. Deploying is the owner's decision.

## Vercel
1. Import the GitHub repository in Vercel. Framework preset **Vite** (build `npm run build`, output `dist`).
2. Add environment variables (Production and Preview):
   - `VITE_WHATSAPP_NUMBER`: business WhatsApp number, digits only, e.g. `8801XXXXXXXXX`.
   - Optional analytics: `VITE_GA4_ID`, `VITE_GTM_ID`, `VITE_META_PIXEL_ID` (only used after visitor consent).
3. Deploy. `vercel.json` sets long-lived immutable caching for the hashed files in `/assets`.
4. Add the custom domain (`mickieworld.com`) in the project's Domains settings.

## Other hosts (Netlify, Cloudflare Pages, nginx)
Build with `npm ci && npm run build` and serve `dist/`. It is a single-page site, so no rewrites are required beyond serving `index.html` at `/`.

## Before going live
- Replace demo catalogue, prices and delivery charges (PRODUCT_CONFIGURATION).
- Fill contact details in `src/config/store.ts`.
- Update `public/sitemap.xml`, `robots.txt` and the canonical/OG URLs in `index.html` if the domain differs from `mickieworld.com`.
- Run `npm run lint && npm test && npm run build && npm run test:e2e`.
- Test on at least one mid-range Android phone and one iPhone for frame rate and the WhatsApp hand-off.
