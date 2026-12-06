import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { productById } from '../data/products';
import { ProductMesh, modelHeight } from './products/ProductMesh';
import { AnimalModel } from './animals/AnimalModel';
import { Podium } from './architecture/Architecture';
import type { Species } from '../data/animals';

/**
 * Development/build helper: renders one product or animal on a transparent stage so
 * scripts/render-thumbnails.mjs can capture listing images from the real 3D models.
 * Usage: /?thumb=product:<id>  or  /?thumb=animal:<species>
 */
export default function ThumbStage({ spec }: { spec: string }) {
  const [type, id] = spec.split(':');
  const product = type === 'product' ? productById[id] : undefined;
  const h = product ? modelHeight[product.model.kind] : 1.2;
  const scale = product ? 0.9 / Math.max(h, 0.45) : 1;
  const camY = product ? h * scale * 0.55 + 0.25 : 0.75;
  document.documentElement.style.background = 'transparent';
  document.body.style.background = 'transparent';
  return (
    <div style={{ width: '100vw', height: '100vh', background: 'transparent' }}>
      <Canvas
        shadows
        dpr={2}
        gl={{ alpha: true, preserveDrawingBuffer: true }}
        camera={{ position: [0, camY + 0.5, product ? 2.6 : 3.4], fov: 30 }}
        onCreated={({ gl, camera }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.setClearColor(0x000000, 0);
          camera.lookAt(0, product ? (h * scale) / 2 : 0.72, 0);
          setTimeout(() => document.body.setAttribute('data-ready', '1'), 600);
        }}
      >
        <hemisphereLight args={['#FFF6E6', '#D9CDB0', 1]} />
        <directionalLight position={[3, 5, 3]} intensity={2.4} color="#FFE7C4" castShadow shadow-mapSize={[1024, 1024]} />
        <Environment resolution={64} frames={1}>
          <Lightformer form="rect" intensity={1.6} color="#FFF1DA" position={[3, 4, 3]} scale={[6, 4, 1]} />
          <Lightformer form="rect" intensity={0.8} color="#EDE6D6" position={[-4, 2, 1]} scale={[6, 4, 1]} />
        </Environment>
        {product ? (
          <ProductMesh model={product.model} scale={scale} rotation={[0, -0.35, 0]} />
        ) : (
          <group>
            <Podium radius={0.62} height={0.22} color={id === 'cat' ? 'clay' : 'sage'} />
            <AnimalModel species={id as Species} position={[0, 0.22, 0]} scale={id === 'bird' ? 1.8 : id === 'fish' ? 1.6 : 0.95} rotation={[0, -0.25, 0]} />
          </group>
        )}
        <ContactShadows position={[0, 0.001, 0]} opacity={0.35} blur={2.4} scale={4} far={1.5} />
      </Canvas>
    </div>
  );
}
