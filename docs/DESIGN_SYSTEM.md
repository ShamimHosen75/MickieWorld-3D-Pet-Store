# Design system

Tokens live in `src/styles/index.css` (`@theme`) and are mirrored for Three.js in `src/config/brand.ts`.

## Colour
| Token | Hex | Use |
| --- | --- | --- |
| primary / ink | `#173E2F` | Text, primary buttons, wordmark |
| secondary | `#B74B2B` | Italic accent words, markers, links |
| accent | `#D18757` | Ginger highlights, prices on dark |
| cream | `#F3EFE3` | Page background |
| sand | `#E8E0C9` | Hover fills, chips |
| muted | `#EDE6D6` | Alternate section background |
| sage | `#CECEAE` | Podiums, arches, quiet fills |
| ink-soft | `#52634D` | Secondary text |
| line | `#D5CEBC` | Rules and borders |

3D-only shades (`wall`, `floor`, `clay`, `sageDeep`, `leaf`, …) stay inside the same hue families.

## Type
- **DM Sans** 600 (`.display`): headlines, tight tracking.
- **Cormorant Garamond Italic** 500 (`.editorial`): the second line of each headline, in secondary red.
- **Manrope** (`body`, `.marker`): body copy; `.marker` is the small uppercase tracked label (`01 / 05 — The Arrival`).

## Components (Tailwind `@layer components`)
`.wrap` (max-width container), `.btn` + `.btn-primary` / `.btn-outline` / `.btn-ghost` (pill buttons, 44 px min height), `.chip` (toggle chips with `aria-pressed` styling), `.field` (inputs and selects), `.marker`, `.display`, `.editorial`, `.reveal` (fade-up on view), `.link-underline`, `.no-scrollbar`.

## Brand assets
Logo, icon and favicon come from the supplied PNGs in `references/` and are generated into `public/branding` and `public/icons` by `npm run icons`. The footer wordmark is typeset text (`MickieWorld`, "Mickie" in primary green, "World" in secondary orange), not an image.

## Accessibility rules
- Text contrast: ink on cream is about 11:1; secondary red on cream about 5.6:1.
- Every interactive element has a visible focus ring (`:focus-visible` outline in primary).
- Touch targets are at least 44 px for buttons; chips are 32 px with spacing.
- Motion respects `prefers-reduced-motion`.
