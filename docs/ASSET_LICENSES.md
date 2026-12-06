# Asset licences

| Asset | Source | Licence / status |
| --- | --- | --- |
| MickieWorld logo, icon, favicon | Supplied by the client (`references/*-source.png`) | Client-owned brand assets |
| Derived icons, OG image, brand webps (`public/branding`, `public/icons`) | Generated from the client logo by `scripts/generate-icons.mjs` | Client-owned |
| All 3D architecture, plants, animals and products | Original procedural geometry written in this repository (`src/three/`) | Project code |
| Product labels and packaging art | Generated at runtime on canvas (`labelTexture` in `materials.ts`) | Project code |
| Product, animal and Simpler View photos (`public/images/products`, `public/images/animals`, `public/images/world`) | Owner-supplied photos (Persian cat, kitten, golden retriever puppy in `references/photos`), placed by `scripts/build-photos.mjs` from `scripts/photos.manifest.json`. Bird, rabbit and fish images are still the earlier 3D renders until the owner shares photos | Client-supplied |
| Delivery illustration | Hand-written inline SVG in `sections/Delivery.tsx` | Project code |
| Icons in the UI | lucide-react | ISC |
| Fonts: DM Sans, Cormorant Garamond, Manrope | Google Fonts | SIL Open Font License 1.1 |
| Libraries | three (MIT), @react-three/fiber and drei (MIT), gsap (GSAP standard "no charge" licence), zustand (MIT), react-hook-form (MIT), zod (MIT) | As listed |

**Not used:** no model, texture, image, font or code from the reference site or the reference video. No HDRI files (lighting uses Drei Lightformers). Photos are the owner's own uploads; no stock-photo service is used.

The reference video and its extracted frames are kept out of git (`.gitignore`); only a small contact sheet is committed for documentation.
