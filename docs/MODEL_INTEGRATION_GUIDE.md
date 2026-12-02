# Model integration guide

Every animal in the world is an original procedural sculpt. To replace one with a licensed rigged model:

1. **Get a licensed GLB.** Check the licence allows commercial web use and redistribution inside a web bundle. Record it in `docs/ASSET_LICENSES.md`.
2. **Prepare it.** Y-up, metres, facing +Z, feet at y = 0, roughly 0.5–1 m tall for a cat. Compress with `gltf-transform optimize in.glb out.glb --texture-compress webp` (Draco or Meshopt geometry). Aim for under 1.5 MB and under 40k triangles per animal.
3. **Place it** in `public/models/animals/<species>/<name>.glb`.
4. **Point the config at it** in `src/data/animals.ts`:
   ```ts
   { id: 'hero-cat', species: 'cat', modelPath: '/models/animals/cat/mickie.glb', idleClip: 'Idle', scale: 1, … }
   ```
   `AnimalModel` then loads it with `useGLTF`, plays `idleClip` (or the first clip) through `useAnimations`, enables shadows on every mesh, and keeps the podium, hotspot and click behaviour.
5. **Tune** `scale`, `rotationY` and `hotspotY`, re-capture the Simpler View images and re-render the animal thumbnails:
   `node scripts/render-thumbnails.mjs http://127.0.0.1:5173`.

Products follow the same idea: a `model.kind` maps to a procedural mesh in `ProductMesh.tsx`. A GLB product path can be added the same way if real packaging scans become available.
