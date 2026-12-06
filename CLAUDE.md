# CLAUDE.md — working on MickieWorld

## Commands
- `npm run dev`, `npm run build` (tsc + vite), `npm run lint`, `npm test` (Vitest, `tests/unit`), `npm run test:e2e` (Playwright, needs `npm run build` first; it serves `dist` via `vite preview` on :4173).
- Playwright runs on SwiftShader (software WebGL) in containers. The full world renders at 1–2 fps there, so immersive tests are slow; that is expected, not a bug.

## Ground rules
- **No invented business facts.** Phone, email, address, hours, socials stay `null` in `src/config/store.ts` until the owner supplies them. No fake order IDs or confirmations, ratings, discounts or health/nutrition claims. Product copy is marked demo.
- **Money is integer minor units (poisha).** Never use floats for prices. Use `src/utils/pricing.ts` and `formatPrice`.
- **LocalStorage holds only non-sensitive state**: cart, wishlist, view mode. Customer delivery details are never persisted.
- **Do not copy the reference site's code or assets.** Everything 3D is original procedural geometry in `src/three/`.

## Architecture in one breath
- `scrollState.progress` (`src/stores/sceneStore.ts`) is the single source of truth for the world. Only the ScrollTrigger in `ImmersiveHero` writes it; `CameraRig` in `ImmersiveWorld.tsx` reads it each frame and evaluates the CatmullRom path from `src/config/camera.ts` via `src/utils/cameraPath.ts`. GSAP never animates the camera directly.
- One persistent `<Canvas>`; `FrameGate` sets `frameloop="never"` when the world is off-screen.
- Animals are hierarchical procedural rigs (`src/three/animals`); animation only rotates and scales pivots. `AnimalModel` swaps in a GLB when `modelPath` is set in `src/data/animals.ts`.
- Products are procedural meshes (`src/three/products/ProductMesh.tsx`) keyed by `product.model.kind`. Listing images in `public/images/products` are renders of these meshes from `scripts/render-thumbnails.mjs` (route `/?thumb=product:<id>`); the owner likes them, keep them.
- Layout: world placements live in `src/config/scene.ts` and `src/data/animals.ts`; chapter copy in `src/config/chapters.ts`.

## When you change things
- **Pet images are the owner's real photos**; product images in `public/images/products` stay as the item renders (owner decision, 2026-12-06: never replace an item image with a pet photo). Pet photos come only from the owner's uploads in `references/photos` (owner decision, 2026-12-06: no Unsplash). Want a different pet photo → edit `scripts/photos.manifest.json` and run `npm run photos [filter]`; it centres the cut-out on a soft backdrop and writes webp. In the essentials-builder 3D scene, cats and dogs are the owner's cut-out photos (`public/images/pets/*-cutout.webp`) animated by `src/three/animals/PhotoPet.tsx`. Bird, rabbit and fish images are still 3D renders until the owner shares photos for them.
- Grids with horizontally scrolling children need `min-w-0` on grid items, or mobile gets horizontal overflow.
- A section `id` equal to a chapter id (`world`, `arrival`, …) exists in Simpler View, so test for `#world canvas`, not `#world`.
