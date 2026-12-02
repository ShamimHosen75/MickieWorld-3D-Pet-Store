# Animation timeline

| When | What | Where |
| --- | --- | --- |
| Load | Loader shows three real steps: fonts ready, 3D engine chunk loaded, first world frame drawn. It fades when the world has drawn (or straight away in Simpler View). It offers "Use Simpler View" while loading. | `components/layout/Loader.tsx`, `App.tsx` |
| Scroll 0 → 1 | Camera travels the path; HOLD plateaus at each chapter | `CameraRig` |
| Chapter change | Text panel cross-fades and slides (CSS transitions keyed on the active chapter); chapter rail updates `aria-current` | `ImmersiveHero.tsx` |
| Always (idle) | Animals breathe (body scale ~1.2 %), blink every 2–6 s, twitch ears every 3–8 s, sway tails as a travelling wave, look around slowly. Bird bobs, rabbit twitches nose and ears, dog wags. | `animals/*` |
| Hero only | Mickie's head follows the pointer (damped, limited range) | `CatModel lookAtPointer` |
| Hover | Podium highlight ring and lift; cursor changes; hotspot label | `WorldContent` |
| Click | Animal → companion card with "Shop for cats" etc.; product → product modal | `ImmersiveHero`, `ProductModal` |
| Products in the world | Gentle float and slow turn | `FloatingProduct` |
| Store sections | `.reveal` elements fade up once on entering the viewport | `useRevealAll` |
| Delivery section | Scrubbed GSAP timeline: van drives to the house, wheels spin, parallax layers, heart pops in at the end; cat tail loops | `sections/Delivery.tsx` |

**Reduced motion.** With `prefers-reduced-motion: reduce` the site starts in Simpler View (unless the visitor chose otherwise), reveal animations are disabled in CSS, and the delivery van is placed at the house with no scrubbing.
