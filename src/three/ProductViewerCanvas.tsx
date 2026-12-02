import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { productById } from '../data/products';
import { ProductMesh, modelHeight } from './products/ProductMesh';
import { Podium } from './architecture/Architecture';
import { palette } from '../config/brand';

/** Animates the outgoing product out and the next one in when the product changes. */
function SwitchingProduct({ productId }: { productId: string }) {
  const [shown, setShown] = useState(productId);
  const group = useRef<THREE.Group>(null);
  const phase = useRef<'in' | 'out'>('in');
  const scaleRef = useRef(0);
  useEffect(() => {
    if (productId !== shown) phase.current = 'out';
  }, [productId, shown]);
  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    const target = phase.current === 'out' ? 0 : 1;
    scaleRef.current = THREE.MathUtils.damp(scaleRef.current, target, phase.current === 'out' ? 14 : 7, dt);
    if (phase.current === 'out' && scaleRef.current < 0.02) {
      phase.current = 'in';
      setShown(productId);
    }
    const s = scaleRef.current;
    g.scale.setScalar(Math.max(0.0001, s));
    g.rotation.y += (1 - s) * dt * 8;
    g.position.y = 0.22 + (1 - s) * 0.25;
  });
  const product = productById[shown];
  if (!product) return null;
  const h = modelHeight[product.model.kind];
  const norm = 0.95 / Math.max(h, 0.5);
  return (
    <group ref={group}>
      <ProductMesh model={product.model} scale={norm} />
    </group>
  );
}

export interface ViewerHandle {
  reset: () => void;
}

export default function ProductViewerCanvas({
  productId,
  autoRotate,
  resetSignal,
  onReady,
}: {
  productId: string;
  autoRotate: boolean;
  resetSignal: number;
  onReady?: () => void;
}) {
  const controls = useRef<OrbitControlsImpl>(null);
  useEffect(() => {
    if (resetSignal) controls.current?.reset();
  }, [resetSignal]);
  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [1.6, 1.35, 2.5], fov: 32 }}
      onCreated={({ gl, scene }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        scene.background = new THREE.Color(palette.muted);
        onReady?.();
      }}
      aria-hidden="true"
    >
      <hemisphereLight args={['#FFF6E6', '#D9CDB0', 0.9]} />
      <directionalLight position={[3, 5, 3]} intensity={2.3} color="#FFE7C4" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} />
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={1.6} color="#FFF1DA" position={[3, 4, 3]} scale={[6, 4, 1]} />
        <Lightformer form="rect" intensity={0.9} color="#EDE6D6" position={[-4, 2, -1]} scale={[6, 4, 1]} />
      </Environment>
      <Podium radius={0.75} height={0.22} color="sage" />
      <SwitchingProduct productId={productId} />
      <ContactShadows position={[0, 0.0, 0]} opacity={0.3} blur={2.6} scale={5} far={2} />
      <OrbitControls
        ref={controls}
        makeDefault
        target={[0, 0.62, 0]}
        enablePan={false}
        minDistance={1.4}
        maxDistance={5}
        minPolarAngle={0.3}
        maxPolarAngle={Math.PI / 2 - 0.05}
        autoRotate={autoRotate}
        autoRotateSpeed={1.4}
        enableDamping
      />
    </Canvas>
  );
}
