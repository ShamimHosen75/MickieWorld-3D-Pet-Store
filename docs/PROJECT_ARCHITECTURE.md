# Project architecture

```
src/
  App.tsx              page composition, view-mode fallback, loader steps
  main.tsx             entry; `/?thumb=…` renders ThumbStage for asset generation
  config/              brand, store, chapters, scene layout, camera keyframes
  data/                products (demo), categories, animals, faqs
  types/               shared types
  stores/              Zustand: scene, ui, cart, wishlist, bundle
  utils/               pricing, format, filterProducts, whatsapp, cameraPath, scroll, storage, analytics, webgl
  hooks/               focus trap, media query, reveal, debounce, in-view
  three/               ImmersiveWorld, architecture, animals, products, materials, viewers, ThumbStage
  sections/            page sections (ImmersiveHero, SimpleHero, ShopByPet, …, Delivery, Faqs)
  components/          layout, ui primitives, products, cart, wishlist, checkout
tests/unit, tests/e2e  Vitest and Playwright
scripts/               icons, thumbnails, world capture, dev helpers
```

## Data flow
- **World.** ScrollTrigger → `scrollState.progress` (a plain mutable object, not React state, so scrolling never re-renders React) → `CameraRig.useFrame`. The active chapter index is mirrored into `useSceneStore` only when it changes, for the UI.
- **View mode.** `useSceneStore.viewMode` (`immersive` | `simple`) is persisted under `mw:view-mode`. `App` falls back to `simple` when WebGL is unavailable, on reduced motion (unless chosen), or when the world reports a failure (`WorldErrorBoundary`, context loss, or a sustained low-FPS signal from `PerformanceMonitor`, which first shows a banner offering Simpler View).
- **Code splitting.** `ImmersiveWorld`, the product viewer and the bundle scene are lazy imports; Three/R3F and GSAP are separate vendor chunks. The store sections do not wait for 3D.
- **Cart.** `cartStore` persists `{ items }` to `mw:cart:v1`. On load, every line is re-validated against the catalogue (`sanitizeCart`): unknown products or variants are dropped, prices are taken from the catalogue, quantities clamped to 1–20.
- **Wishlist.** Product IDs only, `mw:wishlist:v1`.
- **Bundle builder.** `bundleStore` picks one product per slot (food, treats, bowl, toy, grooming, accessory) for a pet; "Add bundle" adds each line to the cart with shared `bundle` metadata so the cart groups and can remove it as one.
- **Checkout.** `CheckoutModal` uses React Hook Form + Zod (`checkoutSchema`). Submitting builds the message with `buildOrderMessage` and shows it for review; nothing is persisted and no order ID is created.

## Rendering budget
DPR is capped at 1.75 (1.5 on mobile) and adapted by `AdaptiveDpr`/`PerformanceMonitor`. Shadows come from one directional light with a 2048 map (1024 once the performance monitor degrades quality). Geometries and materials are shared and cached. The canvas stops rendering when `#world` is off-screen (`FrameGate`).
