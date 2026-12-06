import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { AdaptiveDpr, Environment, Lightformer, PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import { animals } from '../data/animals';
import { plants, productDisplays } from '../config/scene';
import { desktopKeyframes, mobileKeyframes } from '../config/camera';
import { createCameraPath, evaluateCamera } from '../utils/cameraPath';
import { scrollState, useSceneStore } from '../stores/sceneStore';
import { useUiStore } from '../stores/uiStore';
import { productById } from '../data/products';
import { palette } from '../config/brand';
import { ArchitectureGallery, BotanicalPlant, Podium } from './architecture/Architecture';
import { AnimalModel } from './animals/AnimalModel';
import { ProductMesh } from './products/ProductMesh';

/**
 * Reads scroll progress (written only by ScrollTrigger) and drives the single camera.
 * GSAP never touches the camera; R3F never writes progress — one source of truth.
 */
function CameraRig({ mobile, pointerParallax }: { mobile: boolean; pointerParallax: boolean }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const path = useMemo(() => createCameraPath(mobile ? mobileKeyframes : desktopKeyframes), [mobile]);
  const pos = useMemo(() => new THREE.Vector3(), []);
  const target = useMemo(() => new THREE.Vector3(), []);
  const lookAt = useRef(new THREE.Vector3());
  const initialised = useRef(false);

  useFrame(({ pointer }, dt) => {
    const fov = evaluateCamera(path, scrollState.progress, pos, target);
    if (pointerParallax) {
      const fade = 1 - Math.min(1, scrollState.progress * 3);
      pos.x += pointer.x * 0.25 * fade;
      pos.y += pointer.y * 0.12 * fade;
    }
    if (!initialised.current) {
      camera.position.copy(pos);
      lookAt.current.copy(target);
      initialised.current = true;
    }
    const lambda = 5;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, pos.x, lambda, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, pos.y, lambda, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, pos.z, lambda, dt);
    lookAt.current.x = THREE.MathUtils.damp(lookAt.current.x, target.x, lambda, dt);
    lookAt.current.y = THREE.MathUtils.damp(lookAt.current.y, target.y, lambda, dt);
    lookAt.current.z = THREE.MathUtils.damp(lookAt.current.z, target.z, lambda, dt);
    camera.lookAt(lookAt.current);
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = THREE.MathUtils.damp(camera.fov, fov, lambda, dt);
      camera.updateProjectionMatrix();
    }
  });
  return null;
}

/** Warm sun that follows the camera's focus so a modest shadow map stays crisp everywhere. */
function LightingRig({ shadowSize }: { shadowSize: number }) {
  const sun = useRef<THREE.DirectionalLight>(null);
  const camera = useThree((s) => s.camera);
  const focus = useMemo(() => new THREE.Vector3(), []);
  const dir = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    const light = sun.current;
    if (!light) return;
    camera.getWorldDirection(dir);
    // focus a few metres in front of the camera, projected to the floor
    focus.copy(camera.position).addScaledVector(dir, 6);
    focus.y = 0;
    const overview = scrollState.progress > 0.82;
    const extent = overview ? 22 : 11;
    const cam = light.shadow.camera as THREE.OrthographicCamera;
    if (cam.right !== extent) {
      cam.left = -extent;
      cam.right = extent;
      cam.top = extent;
      cam.bottom = -extent;
      cam.updateProjectionMatrix();
    }
    light.position.set(focus.x + 7, 12, focus.z + 6);
    light.target.position.copy(focus);
    light.target.updateMatrixWorld();
  });
  return (
    <>
      <hemisphereLight args={['#FFF6E6', '#D9CDB0', 0.9]} />
      <directionalLight
        ref={sun}
        color="#FFE7C4"
        intensity={2.6}
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-radius={6}
        shadow-camera-near={0.5}
        shadow-camera-far={45}
      />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={1.6} color="#FFF1DA" position={[6, 8, 4]} scale={[10, 6, 1]} />
        <Lightformer form="rect" intensity={0.8} color="#EDE6D6" position={[-8, 4, -2]} scale={[10, 6, 1]} />
        <Lightformer form="circle" intensity={0.6} color="#ffffff" position={[0, 10, -6]} scale={6} />
      </Environment>
    </>
  );
}

function WorldContent({ lowDetail }: { lowDetail: boolean }) {
  const hovered = useSceneStore((s) => s.hoveredAnimal);
  const setHovered = useSceneStore((s) => s.setHoveredAnimal);
  const openProduct = useUiStore((s) => s.openProduct);
  const [hoverProduct, setHoverProduct] = useState<string | null>(null);

  useEffect(() => {
    document.body.style.cursor = hovered || hoverProduct ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hovered, hoverProduct]);

  return (
    <>
      <ArchitectureGallery />
      {animals.map((a, i) => (
        <group key={a.id}>
          {a.podium && (
            <Podium
              position={[a.position[0], 0, a.position[2]]}
              radius={a.podium.radius}
              height={a.podium.height}
              color={a.podium.color}
              pillar={a.podium.pillar}
              highlighted={hovered === a.id}
            />
          )}
          <group
            onPointerOver={(e) => {
              if (!a.interactive) return;
              e.stopPropagation();
              setHovered(a.id);
            }}
            onPointerOut={() => a.interactive && setHovered(null)}
          >
            <AnimalModel
              species={a.species}
              variant={a.variant}
              modelPath={a.modelPath}
              idleClip={a.idleClip}
              position={a.position}
              rotation={[0, a.rotationY, 0]}
              scale={a.scale}
              seed={i}
              lookAtPointer={a.id === 'hero-cat'}
            />
          </group>
        </group>
      ))}
      {productDisplays.map((d, i) => {
        const product = productById[d.productId];
        if (!product) return null;
        return (
          <group key={d.productId}>
            {d.podium && (
              <Podium
                position={[d.position[0], 0, d.position[2]]}
                radius={d.podium.radius}
                height={d.podium.height}
                color={d.podium.color}
                pillar={d.podium.pillar}
                highlighted={hoverProduct === d.productId}
              />
            )}
            <FloatingProduct
              index={i}
              position={d.position}
              rotationY={d.rotationY}
              scale={d.scale}
              onOver={() => setHoverProduct(d.productId)}
              onOut={() => setHoverProduct(null)}
              onClick={() => d.interaction === 'detail' && openProduct(d.productId)}
            >
              <ProductMesh model={product.model} />
            </FloatingProduct>
          </group>
        );
      })}
      {plants.slice(0, lowDetail ? 6 : plants.length).map((p, i) => (
        <BotanicalPlant key={i} kind={p.kind} position={p.position} scale={p.scale} seed={i * 1.3} />
      ))}
    </>
  );
}

function FloatingProduct({
  children,
  position,
  rotationY,
  scale,
  index,
  onOver,
  onOut,
  onClick,
}: {
  children: React.ReactNode;
  position: [number, number, number];
  rotationY: number;
  scale: number;
  index: number;
  onOver: () => void;
  onOut: () => void;
  onClick: () => void;
}) {
  const ref = useRef<THREE.Group>(null);
  const hover = useRef(false);
  useFrame(({ clock }, dt) => {
    if (!ref.current) return;
    const t = clock.elapsedTime + index;
    ref.current.rotation.y = rotationY + Math.sin(t * 0.4) * 0.12 + (hover.current ? 0.25 : 0);
    const lift = hover.current ? 0.06 : 0;
    ref.current.position.y = THREE.MathUtils.damp(ref.current.position.y, position[1] + lift, 6, dt);
  });
  return (
    <group
      ref={ref}
      position={position}
      scale={scale}
      onPointerOver={(e) => {
        e.stopPropagation();
        hover.current = true;
        onOver();
      }}
      onPointerOut={() => {
        hover.current = false;
        onOut();
      }}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
    >
      {children}
    </group>
  );
}

/** Pauses rendering when the immersive section is off-screen. */
function FrameGate() {
  const setFrameloop = useThree((s) => s.setFrameloop);
  useEffect(() => {
    let raf = 0;
    let last = scrollState.inView;
    const tick = () => {
      if (scrollState.inView !== last) {
        last = scrollState.inView;
        setFrameloop(last ? 'always' : 'never');
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [setFrameloop]);
  return null;
}

export interface ImmersiveWorldProps {
  mobile: boolean;
  onReady: () => void;
  /** Renderer lost its context — fall back to Simpler View. */
  onFailure: () => void;
  /** Sustained low frame rate — offer Simpler View. */
  onStruggle: () => void;
}

export default function ImmersiveWorld({ mobile, onReady, onFailure, onStruggle }: ImmersiveWorldProps) {
  const [degraded, setDegraded] = useState(mobile);
  const [dpr, setDpr] = useState<[number, number]>(mobile ? [1, 1.5] : [1, 1.75]);
  const failures = useRef(0);
  return (
    <Canvas
      className="!absolute inset-0"
      shadows={{ type: THREE.PCFSoftShadowMap }}
      dpr={dpr}
      camera={{ position: [-0.6, 2.05, 7.4], fov: 42, near: 0.1, far: 80 }}
      gl={{ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false }}
      onCreated={({ gl, scene }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        gl.outputColorSpace = THREE.SRGBColorSpace;
        scene.background = new THREE.Color(palette.cream);
        scene.fog = new THREE.Fog(palette.cream, 22, 46);
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
          onFailure();
        });
        requestAnimationFrame(() => requestAnimationFrame(onReady));
      }}
      aria-hidden="true"
    >
      <PerformanceMonitor
        onDecline={() => {
          failures.current += 1;
          setDegraded(true);
          setDpr([1, 1.25]);
          if (failures.current === 3) onStruggle();
        }}
      />
      <AdaptiveDpr pixelated={false} />
      <FrameGate />
      <CameraRig mobile={mobile} pointerParallax={!mobile} />
      <Suspense fallback={null}>
        <LightingRig shadowSize={degraded ? 1024 : 2048} />
        <WorldContent lowDetail={degraded} />
      </Suspense>
    </Canvas>
  );
}
