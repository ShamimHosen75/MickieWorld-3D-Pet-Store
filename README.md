# MickieWorld — Immersive 3D Pet Store

*Where Happy Pets Belong. A Little World of Big Love.*

MickieWorld is a pet shop for Bangladesh, built as a scroll-driven 3D gallery that turns into a working store. Visitors walk through five chapters of a warm arcade of arches, podiums and plants, meet the resident animals (Mickie the ginger cat leads), then shop the full collection. Orders are paid by Cash on Delivery and confirmed on WhatsApp.

> **Demo catalogue.** Product names, prices, delivery charges and descriptions are placeholders until the business approves them. The site never invents a phone number, discount, rating or nutrition claim. See [docs/PRODUCT_CONFIGURATION.md](docs/PRODUCT_CONFIGURATION.md).

## Stack

React 19, TypeScript, Vite 8, Tailwind CSS 4, Three.js with React Three Fiber and Drei, GSAP with ScrollTrigger, Zustand, React Hook Form with Zod, Vitest and Playwright.

## Getting started

```bash
npm install
cp .env.example .env        # optional: set VITE_WHATSAPP_NUMBER
npm run dev                 # http://localhost:5173
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Vite dev server |
| `npm run build` | Type-check and production build to `dist/` |
| `npm run preview` | Serve the production build |
| `npm run lint` / `npm run typecheck` | ESLint / `tsc -b` |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | Playwright end-to-end tests against `vite preview` (build first) |
| `npm run icons` | Regenerate favicons, the OG image and the brand webps from `references/` |

Asset scripts (need a running dev or preview server):

- `node scripts/render-thumbnails.mjs <baseUrl> [productId]` renders the product and animal listing images from the 3D models into `public/images/`.
- `node scripts/capture-world.mjs <baseUrl> <outDir> [w] [h] [prefix]` captures the five chapters. With `CLEAN=1` it hides the HTML overlays, which is how `public/images/world/chapter-N.webp` (the Simpler View images) are made.

## What is on the page

1. **Immersive world** (`#world`): five chapters (The Arrival, The Companions, The Collection, Our Philosophy, Their World) on a single persistent canvas. Scroll drives the camera; the chapter rail at the bottom jumps between chapters. Animals and products have hover and click hotspots.
2. **Simpler View**: a switch (lower left, also in the menu) replaces the canvas with static renders and plain sections. It is the default when the visitor prefers reduced motion or WebGL is missing, and the choice is remembered.
3. **Store**: Shop by Pet, Featured, the full Collection (search, pet/type/brand/price/size/stock filters, sort), category rails, product detail with variants and a 3D viewer for selected products, a Pet Essentials bundle builder, cart and wishlist (saved in LocalStorage), and COD checkout that prepares a WhatsApp message.
4. **Brand story, delivery animation, FAQs and the oversized wordmark footer.**

## Documentation

| Topic | File |
| --- | --- |
| Agent / contributor guide | [CLAUDE.md](CLAUDE.md) |
| Reference analysis | [docs/REFERENCE_ANALYSIS.md](docs/REFERENCE_ANALYSIS.md) |
| Scene layout | [docs/SCENE_BREAKDOWN.md](docs/SCENE_BREAKDOWN.md) |
| Camera path | [docs/CAMERA_PATH.md](docs/CAMERA_PATH.md) |
| Animation timeline | [docs/ANIMATION_TIMELINE.md](docs/ANIMATION_TIMELINE.md) |
| Design system | [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) |
| Architecture | [docs/PROJECT_ARCHITECTURE.md](docs/PROJECT_ARCHITECTURE.md) |
| Implementation plan and status | [docs/IMPLEMENTATION_PLAN.md](docs/IMPLEMENTATION_PLAN.md) |
| Swapping in licensed 3D models | [docs/MODEL_INTEGRATION_GUIDE.md](docs/MODEL_INTEGRATION_GUIDE.md) |
| Asset licences | [docs/ASSET_LICENSES.md](docs/ASSET_LICENSES.md) |
| Editing products, prices, delivery | [docs/PRODUCT_CONFIGURATION.md](docs/PRODUCT_CONFIGURATION.md) |
| Ordering flow | [docs/ORDER_WORKFLOW.md](docs/ORDER_WORKFLOW.md) |
| Visual comparison with the reference | [docs/VISUAL_COMPARISON.md](docs/VISUAL_COMPARISON.md) |
| QA report (what was actually run) | [docs/QA_REPORT.md](docs/QA_REPORT.md) |
| Deployment | [docs/DEPLOYMENT_GUIDE.md](docs/DEPLOYMENT_GUIDE.md) |

## Before launch

- Set `VITE_WHATSAPP_NUMBER` to the approved business number.
- Replace the demo catalogue, prices and delivery charges in `src/data/products.ts` and `src/config/store.ts`.
- Fill phone, email, address, hours and social links in `src/config/store.ts` (they show "To be confirmed" until then).
- Optionally drop licensed rigged GLB animals into `public/models/animals/` (see the model guide).
