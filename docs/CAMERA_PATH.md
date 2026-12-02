# Camera path

Source: `src/config/camera.ts` (keyframes) and `src/utils/cameraPath.ts` (maths). Unit-tested in `tests/unit/camera.test.ts`.

## Model
- Five keyframes, one per chapter, at progress 0, .25, .5, .75 and 1.
- Positions and look-at targets each go through a **centripetal CatmullRom** curve, so the path is smooth and never overshoots.
- Within each segment, progress is remapped with **HOLD = 0.18**: the first and last 18 % of a segment keep the camera parked on the keyframe (so chapter text can be read), and the middle is eased with `easeInOutCubic`.
- FOV is interpolated linearly between keyframes.
- `CameraRig` damps position, target and FOV towards the evaluated values every frame (`THREE.MathUtils.damp`), which smooths scroll-wheel steps.

## Desktop keyframes
| Chapter | Position | Target | FOV |
| --- | --- | --- | --- |
| Arrival | (−0.3, 2.1, 7.7) | (−0.7, 1.3, 0.8) | 42 |
| Companions | (−2.3, 2.4, 0.2) | (−0.5, 0.95, −6.8) | 42 |
| Collection | (−2.3, 2.2, −7.9) | (−0.1, 1.0, −14.2) | 40 |
| Philosophy | (−0.7, 2.25, −16.9) | (0.95, 1.05, −22.2) | 40 |
| Their World | (8.5, 14.5, 1.5) | (−3.2, 0, −13.5) | 38 |

## Mobile keyframes (< 768 px)
Text sits at the top on phones, so the camera shifts right and frames the subject lower.

| Chapter | Position | Target | FOV |
| --- | --- | --- | --- |
| Arrival | (0.9, 2.35, 6.9) | (1.35, 1.7, 1.4) | 52 |
| Companions | (0.4, 2.8, −0.4) | (0.9, 1.3, −6.8) | 54 |
| Collection | (0.4, 2.6, −8.0) | (1.1, 0.75, −15.4) | 52 |
| Philosophy | (0.9, 2.6, −16.9) | (1.9, 1.55, −22.2) | 52 |
| Their World | (12, 19, −2.5) | (0, 0, −17) | 46 |

## Scroll mapping
`#world` is 520vh tall with a sticky 100vh canvas. A ScrollTrigger (`start: top top`, `end: bottom bottom`) writes `scrollState.progress` (0–1). `chapterIndexForProgress` rounds to the nearest chapter for the rail and the active text panel. `scrollToChapter(i)` scrolls the window to the matching position, so keyboard and rail navigation use native scroll.
