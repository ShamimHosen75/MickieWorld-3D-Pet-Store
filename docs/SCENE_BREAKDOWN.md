# Scene breakdown

The world is a corridor running along **−Z** from z ≈ +6 (entrance) to z ≈ −26 (philosophy steps). Units are roughly metres. Plan sketch: `references/world-overview-plan.svg`. Placements live in `src/config/scene.ts` (architecture, displays, plants) and `src/data/animals.ts` (animals).

| Zone | z range | Contents |
| --- | --- | --- |
| Arrival | +6 → 0 | Hero cat Mickie on a clay podium at (1.55, 0.62, 1.4), scale 1.3; foreground plinth and plants |
| Companions | −3 → −9 | Rabbit Cotton (0.85, 0.38, −4.3), grey cat Pepper (2.1, 0.75, −6.3), dog Biscuit (−0.2, 0.5, −7.3), budgie Kiwi on a pillar (3.3, 1.25, −8.6) |
| Collection | −10 → −16 | Product displays: food bag, pump bottle, bowl, rope toy, scratching post, cans, on sage and clay podiums |
| Philosophy | −18 → −24 | Stepped round podium, resting cat at (1.9, 0.86, −22.2) |
| Overview | whole world | Same scene, seen from above |

## Building blocks (`src/three/`)
- `architecture/Architecture.tsx`: extruded arch geometry (`makeArchGeometry`), arcade side walls with arched openings, podiums with an optional highlight ring, pots, procedural botanical plants (snake plant, fiddle leaf, fern-like fans).
- `animals/`: `CatModel` (ginger and grey palettes) and `CompanionModels` (dog, rabbit, bird, fish). Built from ellipsoids (`Ell`) and capsules (`Cap`) in nested pivot groups.
- `products/ProductMesh.tsx`: 16 procedural kinds (bag, pouch, can, tube, bottle, bowl, post, bed, wand, rope, collar, harness, brush, tub, perch, jar) with canvas-generated labels.
- `materials.ts`: shared cached materials. Plaster uses a grain bump texture; fur uses `MeshPhysicalMaterial` sheen plus a fur bump texture.

## Lighting
Hemisphere light, a warm directional "sun" whose shadow camera follows the current camera focus (keeps shadows crisp along a 30 m corridor), and Drei `Environment` built from `Lightformer`s, so no HDRI file is downloaded.
