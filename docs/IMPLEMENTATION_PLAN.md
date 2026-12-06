# Implementation plan and status

| # | Phase | Status |
| --- | --- | --- |
| 1 | Analyse reference video, brand assets and product-grid screenshots | Done (live site blocked, see REFERENCE_ANALYSIS) |
| 2 | Scaffold Vite + React + TS + Tailwind 4, lint, tests | Done |
| 3 | Design tokens, fonts, brand assets, SEO head, manifest | Done |
| 4 | Architecture kit: arches, arcade, podiums, plants, materials, lighting | Done |
| 5 | Procedural animals with idle animation; GLB swap path | Done |
| 6 | Camera path, scroll mapping, chapter UI and rail, hotspots | Done |
| 7 | Loader, Simpler View, fallbacks, performance guards | Done |
| 8 | Catalogue, pricing engine, filters, product cards and modal, 3D viewer | Done |
| 9 | Cart, wishlist, bundle builder, COD + WhatsApp checkout | Done |
| 10 | Brand story, delivery animation, FAQs, footer | Done |
| 11 | Unit and e2e tests, visual checks, docs | Done |

## Remaining work and known limitations
- **Animals are stylised procedural sculpts**, not photoreal rigged models like the reference's. The GLB path (MODEL_INTEGRATION_GUIDE) is ready for licensed assets.
- **Catalogue is demo data.** Prices, names, delivery charges and descriptions need business approval. Ingredient, nutrition and feeding fields are intentionally empty.
- **WhatsApp number is not set.** Until `VITE_WHATSAPP_NUMBER` is configured, WhatsApp opens its contact chooser with the message pre-filled.
- **Contact details** (phone, email, address, hours, socials) show "To be confirmed".
- **Performance was only measured in a software-rendered container**, not on real phones or GPUs. Lighthouse and real-device FPS should be checked before launch.
- **Analytics IDs** are not configured; the consent-gated bridge is a no-op until they are.
