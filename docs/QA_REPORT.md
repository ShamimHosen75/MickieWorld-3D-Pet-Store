# QA report

Run on 2 December 2026 in a Linux cloud container. Browser: Playwright Chromium with **SwiftShader software WebGL** (no GPU). Everything below was actually executed; nothing is claimed that was not run.

## Results
| Check | Command | Result |
| --- | --- | --- |
| Type check | `npx tsc -b` | Pass |
| Lint | `npm run lint` | Pass, 0 warnings |
| Production build | `npm run build` | Pass |
| Unit tests | `npm test` | **27 / 27 pass** (5 files) |
| End-to-end | `npm run test:e2e` | **13 / 13 pass** (desktop 1440×900: 10, Pixel 7: 3) in 2.7 min |

### Unit tests (`tests/unit`)
Pricing engine (integer totals, delivery "to be confirmed", variant lookup), filters and sort, cart store (add/merge, clamping, sanitising restored data, bundles), WhatsApp message and URL (configured and unconfigured number), checkout schema (BD phone validation), camera path (keyframes hit exactly, monotonic progress, chapter index).

### End-to-end tests (`tests/e2e`)
- Immersive: homepage loads the world with no page errors; chapter rail moves through all five chapters and back; Simpler View switch works and persists across reload; reduced motion defaults to Simpler View.
- Shop: filter, search and sort; product detail variant price, quantity total, add to cart, cart persists across reload, remove; 3D viewer opens; wishlist; essentials builder adds a care box; COD checkout validates and prepares the WhatsApp message.
- Mobile: menu navigation to the shop; cart sheet with **no horizontal overflow**; immersive hero renders.

## Issues found and fixed during QA
- Mobile pages were 864 px wide on a 412 px phone because a horizontally scrolling tab list stretched its grid track. Fixed with `min-w-0` / `grid-cols-1` on the affected grids.
- The e2e search expectation for "seed" in Birds was wrong (3 products match, including the feeding bowl described as a seed dish); the test was corrected.
- The Simpler View test looked for `#world`, which is also a chapter `id` in Simpler View; it now checks `#world canvas`.
- A dark green collar read as a floating black ring in chapters 1–3; the display now shows the red cat collar on a cream pillar.

## Not measured
- **Real-device performance.** SwiftShader renders the full world at about 1–2 fps, which says nothing about real GPUs. The chapter-navigation test has a 240 s timeout for that reason. Frame rate on mid-range Android and iPhone, and Lighthouse scores, still need checking on real hardware.
- **Cross-browser.** Only Chromium was run. Safari and Firefox are untested.
- **Screen-reader pass.** Semantics were built in (landmarks, labelled controls, `aria-live` result counts, focus traps in dialogs, `aria-current` chapter rail) but no manual NVDA/VoiceOver session was done.
- **WhatsApp hand-off** was tested up to the generated `wa.me` URL; the WhatsApp app itself was not opened.

## Bundle size (gzip)
Main app chunk 139 KB, R3F + Three vendor chunk 290 KB (loaded only for the immersive world and 3D viewers), GSAP 44 KB, CSS 10 KB. Product, animal and world images total about 0.8 MB, loaded lazily.
