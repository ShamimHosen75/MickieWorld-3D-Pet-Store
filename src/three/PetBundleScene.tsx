import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { BundleSlot, PetSlug } from '../types';
import { productById } from '../data/products';
import { ProductMesh, modelHeight } from './products/ProductMesh';
import { AnimalModel } from './animals/AnimalModel';
import { PhotoPet } from './animals/PhotoPet';
import { Podium } from './architecture/Architecture';
import { palette } from '../config/brand';
import type { Species } from '../data/animals';

const slotPos: Record<BundleSlot, [number, number, number]> = {
  food: [-1.15, 0.22, 0.15],
  treats: [-0.75, 0.22, 0.85],
  bowl: [0.85, 0.22, 0.75],
  toy: [1.2, 0.22, -0.05],
  grooming: [-0.45, 0.22, -0.85],
  accessory: [0.65, 0.22, -0.85],
};

const speciesFor: Record<PetSlug, Species> = { cats: 'cat', dogs: 'dog', birds: 'bird', rabbits: 'rabbit', fish: 'fish' };

/** One slot: animates the product in (drop + grow) and out (shrink) when the selection changes. */
function SlotItem({ slot, productId }: { slot: BundleSlot; productId: string | null }) {
  const [shown, setShown] = useState<string | null>(productId);
  const g = useRef<THREE.Group>(null);
  const s = useRef(0);
  useEffect(() => {
    if (productId && !shown) setShown(productId);
  }, [productId, shown]);
  useFrame((_, dt) => {
    if (!g.current) return;
    const wantOut = productId !== shown;
    s.current = THREE.MathUtils.damp(s.current, wantOut || !shown ? 0 : 1, wantOut ? 12 : 6, dt);
    if (wantOut && s.current < 0.03) setShown(productId);
    g.current.scale.setScalar(Math.max(0.0001, s.current));
    g.current.position.y = slotPos[slot][1] + (1 - s.current) * 0.8;
    g.current.rotation.y = (1 - s.current) * 2;
  });
  const p = shown ? productById[shown] : null;
  if (!p) return null;
  const norm = Math.min(1.2, 0.62 / Math.max(modelHeight[p.model.kind], 0.25));
  return (
    <group ref={g} position={slotPos[slot]}>
      <ProductMesh model={p.model} scale={norm} />
    </group>
  );
}

export default function PetBundleScene({ pet, selection }: { pet: PetSlug; selection: Partial<Record<BundleSlot, string>> }) {
  const species = speciesFor[pet];
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [0, 2.3, 4.4], fov: 34 }}
      onCreated={({ gl, scene }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        scene.background = new THREE.Color(palette.muted);
      }}
      aria-hidden="true"
    >
      <hemisphereLight args={['#FFF6E6', '#D9CDB0', 0.9]} />
      <directionalLight position={[3, 6, 4]} intensity={2.4} color="#FFE7C4" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} />
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={1.5} color="#FFF1DA" position={[3, 4, 3]} scale={[6, 4, 1]} />
      </Environment>
      <Podium radius={1.85} height={0.22} color="sage" />
      <Podium radius={0.6} height={0.2} color="clay" position={[0, 0.22, 0]} />
      {species === 'cat' || species === 'dog' ? (
        // Cats and dogs are the owner's real photos, animated in the 3D scene.
        <Suspense fallback={null}>
          <PhotoPet key={species} species={species} height={species === 'cat' ? 1.35 : 1.3} position={[0, 0.42, 0]} />
        </Suspense>
      ) : (
        <AnimalModel key={species} species={species} position={[0, 0.42, 0]} scale={species === 'bird' ? 2 : species === 'rabbit' ? 1.15 : 0.95} />
      )}
      {(Object.keys(slotPos) as BundleSlot[]).map((slot) => (
        <SlotItem key={`${pet}-${slot}`} slot={slot} productId={selection[slot] ?? null} />
      ))}
      <ContactShadows position={[0, 0.001, 0]} opacity={0.3} blur={2.5} scale={7} far={2} />
      <OrbitControls enablePan={false} enableZoom={false} target={[0, 0.6, 0]} minPolarAngle={0.6} maxPolarAngle={1.35} autoRotate autoRotateSpeed={0.4} />
    </Canvas>
  );
}
