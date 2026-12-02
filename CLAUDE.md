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
- Products are procedural meshes (`src/three/products/ProductMesh.tsx`) keyed by `product.model.kind`. Listing images in `public/images/products` are renders of those meshes (`scripts/render-thumbnails.mjs`, route `/?thumb=product:<id>`).
- Layout: world placements live in `src/config/scene.ts` and `src/data/animals.ts`; chapter copy in `src/config/chapters.ts`.

## When you change things
- Changed a product's 3D model or added a product → re-render its thumbnail.
- Changed the world or camera → re-capture the Simpler View images with `CLEAN=1 node scripts/capture-world.mjs <url> <tmpdir> 1280 800 chapter` and convert to `public/images/world/chapter-N.webp`.
- Grids with horizontally scrolling children need `min-w-0` on grid items, or mobile gets horizontal overflow.
- A section `id` equal to a chapter id (`world`, `arrival`, …) exists in Simpler View, so test for `#world canvas`, not `#world`.
