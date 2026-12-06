import { useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { ThreeElements } from '@react-three/fiber';
import type { ProductModelConfig } from '../../types';
import { glossy, labelTexture, matte, stripeTexture } from '../materials';
import { palette } from '../../config/brand';

/**
 * Original procedural MickieWorld demonstration products. Every kind is built at real-world
 * proportions (1 unit ≈ 30 cm in the gallery) and normalised so its base sits at y = 0.
 */
type GroupProps = Omit<ThreeElements['group'], 'ref'>;

export function ProductMesh({ model, ...props }: { model: ProductModelConfig } & GroupProps) {
  return <group {...props}>{renderKind(model)}</group>;
}

function useLabel(model: ProductModelConfig, w = 256, h = 360) {
  return useMemo(() => {
    const t = labelTexture({ bg: model.color, accent: model.accent, title: model.label ?? 'MickieWorld', w, h });
    return new THREE.MeshStandardMaterial({ map: t ?? undefined, color: t ? '#ffffff' : model.color, roughness: 0.6 });
  }, [model.color, model.accent, model.label, w, h]);
}

function Bag({ model }: { model: ProductModelConfig }) {
  const label = useLabel(model);
  const body = matte(model.color, 0.75);
  return (
    <group>
      <RoundedBox args={[0.5, 0.7, 0.24]} radius={0.04} smoothness={4} position={[0, 0.35, 0]} material={body} castShadow receiveShadow />
      {/* crimped top seal */}
      <RoundedBox args={[0.5, 0.07, 0.05]} radius={0.015} position={[0, 0.72, 0]} material={body} castShadow />
      <mesh position={[0, 0.34, 0.1215]} material={label}>
        <planeGeometry args={[0.44, 0.6]} />
      </mesh>
    </group>
  );
}

function Pouch({ model }: { model: ProductModelConfig }) {
  const label = useLabel(model, 256, 320);
  const body = matte(model.color, 0.4);
  return (
    <group>
      <RoundedBox args={[0.34, 0.44, 0.08]} radius={0.03} position={[0, 0.22, 0]} material={body} castShadow receiveShadow />
      <mesh position={[0, 0.21, 0.0405]} material={label}>
        <planeGeometry args={[0.3, 0.375]} />
      </mesh>
    </group>
  );
}

function Can({ model }: { model: ProductModelConfig }) {
  const label = useMemo(() => {
    const t = labelTexture({ bg: model.color, accent: model.accent, title: model.label ?? '', w: 512, h: 160 });
    if (t) {
      t.wrapS = THREE.RepeatWrapping;
    }
    return new THREE.MeshStandardMaterial({ map: t ?? undefined, roughness: 0.4 });
  }, [model.color, model.accent, model.label]);
  const metal = useMemo(() => new THREE.MeshStandardMaterial({ color: '#D9D4C8', metalness: 0.8, roughness: 0.3 }), []);
  return (
    <group>
      <mesh position={[0, 0.07, 0]} rotation={[0, Math.PI, 0]} material={label} castShadow receiveShadow>
        <cylinderGeometry args={[0.15, 0.15, 0.13, 40, 1, true]} />
      </mesh>
      <mesh position={[0, 0.138, 0]} material={metal} castShadow>
        <cylinderGeometry args={[0.152, 0.152, 0.012, 40]} />
      </mesh>
      <mesh position={[0, 0.004, 0]} material={metal}>
        <cylinderGeometry args={[0.15, 0.15, 0.008, 40]} />
      </mesh>
    </group>
  );
}

function Tube({ model }: { model: ProductModelConfig }) {
  const body = matte(model.color, 0.45);
  const band = matte(model.accent, 0.5);
  return (
    <group>
      {[-0.12, -0.04, 0.04, 0.12].map((x, i) => (
        <group key={i} position={[x, 0, (i % 2) * 0.02]} rotation={[0, 0, (x / 0.12) * -0.08]}>
          <RoundedBox args={[0.07, 0.48, 0.025]} radius={0.01} position={[0, 0.24, 0]} material={body} castShadow />
          <mesh position={[0, 0.26, 0.0135]} material={band}>
            <circleGeometry args={[0.025, 24]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Bottle({ model }: { model: ProductModelConfig }) {
  const geo = useMemo(() => {
    const pts = [
      [0, 0],
      [0.12, 0],
      [0.13, 0.02],
      [0.13, 0.36],
      [0.11, 0.42],
      [0.05, 0.46],
      [0.045, 0.5],
      [0, 0.5],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 48);
  }, []);
  const glass = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: model.color, roughness: 0.15, clearcoat: 1, transmission: 0.25, thickness: 0.2 }),
    [model.color],
  );
  const label = useMemo(() => {
    const t = labelTexture({ bg: palette.cream, accent: model.accent, title: model.label ?? '', w: 512, h: 240 });
    return new THREE.MeshStandardMaterial({ map: t ?? undefined, roughness: 0.7, side: THREE.DoubleSide });
  }, [model.accent, model.label]);
  const pump = glossy('#1E1A17', 0.35);
  return (
    <group>
      <mesh geometry={geo} material={glass} castShadow receiveShadow />
      <mesh position={[0, 0.19, 0]} material={label}>
        <cylinderGeometry args={[0.1315, 0.1315, 0.2, 48, 1, true, -Math.PI / 2, Math.PI]} />
      </mesh>
      <mesh position={[0, 0.54, 0]} material={pump} castShadow>
        <cylinderGeometry args={[0.04, 0.045, 0.08, 24]} />
      </mesh>
      <mesh position={[0, 0.6, 0]} material={pump}>
        <cylinderGeometry args={[0.012, 0.012, 0.06, 12]} />
      </mesh>
      <RoundedBox args={[0.05, 0.035, 0.16]} radius={0.012} position={[0, 0.635, 0.05]} material={pump} castShadow />
    </group>
  );
}

function Bowl({ model }: { model: ProductModelConfig }) {
  const geo = useMemo(() => {
    // raised pedestal ceramic bowl (outer then inner profile)
    const pts = [
      [0, 0.0],
      [0.15, 0.0],
      [0.13, 0.03],
      [0.09, 0.12],
      [0.1, 0.16],
      [0.26, 0.21],
      [0.28, 0.25],
      [0.265, 0.255],
      [0.24, 0.235],
      [0.09, 0.205],
      [0, 0.2],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 64);
  }, []);
  const ceramic = glossy(model.color, 0.18);
  const kibble = matte('#8A5A33', 0.8);
  const bits = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => {
        const a = i * 2.4;
        const r = 0.04 + ((i * 37) % 17) / 100;
        return [Math.cos(a) * r, 0.225 + ((i * 13) % 5) / 200, Math.sin(a) * r] as [number, number, number];
      }),
    [],
  );
  return (
    <group>
      <mesh geometry={geo} material={ceramic} castShadow receiveShadow />
      {model.label !== 'empty' &&
        bits.map((p, i) => (
          <mesh key={i} position={p} material={kibble} scale={[0.022, 0.014, 0.018]} rotation={[i, i * 2, 0]} castShadow>
            <sphereGeometry args={[1, 8, 6]} />
          </mesh>
        ))}
    </group>
  );
}

function Post({ model }: { model: ProductModelConfig }) {
  const sisal = useMemo(() => {
    const t = stripeTexture('#E3D3AE', '#CDB88C', 24, false);
    if (t) t.repeat.set(1, 3);
    return new THREE.MeshStandardMaterial({ map: t ?? undefined, roughness: 1 });
  }, []);
  const base = matte(model.color, 0.95);
  const ball = matte(model.accent, 0.9);
  return (
    <group>
      <mesh position={[0, 0.03, 0]} material={base} castShadow receiveShadow>
        <cylinderGeometry args={[0.36, 0.38, 0.06, 48]} />
      </mesh>
      <mesh position={[0, 0.5, 0]} material={sisal} castShadow receiveShadow>
        <cylinderGeometry args={[0.07, 0.07, 0.88, 32]} />
      </mesh>
      <mesh position={[0, 0.97, 0]} material={base} castShadow>
        <cylinderGeometry args={[0.085, 0.085, 0.07, 32]} />
      </mesh>
      <mesh position={[0.1, 0.84, 0]} material={matte('#E3D3AE')}>
        <cylinderGeometry args={[0.004, 0.004, 0.18, 6]} />
      </mesh>
      <mesh position={[0.1, 0.74, 0]} material={ball} castShadow>
        <sphereGeometry args={[0.035, 16, 12]} />
      </mesh>
    </group>
  );
}

function Bed({ model }: { model: ProductModelConfig }) {
  const outer = matte(model.color, 1);
  const inner = matte(model.accent, 1);
  return (
    <group>
      <mesh position={[0, 0.1, 0]} rotation={[Math.PI / 2, 0, 0]} material={outer} castShadow receiveShadow>
        <torusGeometry args={[0.36, 0.11, 24, 64]} />
      </mesh>
      <mesh position={[0, 0.05, 0]} material={inner} receiveShadow castShadow>
        <cylinderGeometry args={[0.34, 0.34, 0.09, 48]} />
      </mesh>
      <mesh position={[0, 0.095, 0]} scale={[1, 0.15, 1]} material={inner}>
        <sphereGeometry args={[0.32, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
    </group>
  );
}

function Wand({ model }: { model: ProductModelConfig }) {
  const stick = matte('#C9A67A', 0.7);
  const feather = matte(model.color, 0.9);
  const feather2 = matte(model.accent, 0.9);
  const string = matte('#F3EFE3', 0.9);
  return (
    <group rotation={[0, 0, -0.5]} position={[0.1, 0.05, 0]}>
      <mesh position={[0, 0.4, 0]} material={stick} castShadow>
        <cylinderGeometry args={[0.012, 0.016, 0.8, 12]} />
      </mesh>
      <mesh position={[0.12, 0.62, 0]} rotation={[0, 0, 1.3]} material={string}>
        <cylinderGeometry args={[0.003, 0.003, 0.3, 6]} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[0.27, 0.6 - i * 0.012, 0]} rotation={[0, 0, -1.2 + i * 0.25]} material={i % 2 ? feather : feather2} castShadow>
          <coneGeometry args={[0.028, 0.22, 10]} />
        </mesh>
      ))}
    </group>
  );
}

function Rope({ model }: { model: ProductModelConfig }) {
  const mat = useMemo(() => {
    const t = stripeTexture(model.color, model.accent, 10);
    if (t) t.repeat.set(12, 1);
    return new THREE.MeshStandardMaterial({ map: t ?? undefined, roughness: 1 });
  }, [model.color, model.accent]);
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.3, 0.06, 0),
      new THREE.Vector3(-0.1, 0.06, 0.12),
      new THREE.Vector3(0.12, 0.06, 0.1),
      new THREE.Vector3(0.3, 0.06, -0.04),
    ]);
    return new THREE.TubeGeometry(curve, 64, 0.045, 14, false);
  }, []);
  const knot = useMemo(() => {
    const t = stripeTexture(model.color, model.accent, 6);
    return new THREE.MeshStandardMaterial({ map: t ?? undefined, roughness: 1 });
  }, [model.color, model.accent]);
  return (
    <group>
      <mesh geometry={geo} material={mat} castShadow receiveShadow />
      {[
        [-0.32, 0.075, 0],
        [0.32, 0.075, -0.05],
      ].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]} material={knot} castShadow>
          <sphereGeometry args={[0.075, 20, 14]} />
        </mesh>
      ))}
    </group>
  );
}

function Collar({ model }: { model: ProductModelConfig }) {
  const band = matte(model.color, 0.55);
  const metal = useMemo(() => new THREE.MeshStandardMaterial({ color: '#D8B76A', metalness: 0.9, roughness: 0.25 }), []);
  return (
    <group position={[0, 0.2, 0]} rotation={[0.25, 0, 0]}>
      <mesh material={band} castShadow receiveShadow>
        <torusGeometry args={[0.2, 0.022, 12, 64]} />
      </mesh>
      <mesh position={[0, -0.2, 0.02]} material={metal} castShadow>
        <boxGeometry args={[0.06, 0.05, 0.02]} />
      </mesh>
      <mesh position={[0, -0.26, 0.03]} rotation={[Math.PI / 2, 0, 0]} material={metal} castShadow>
        <cylinderGeometry args={[0.035, 0.035, 0.008, 24]} />
      </mesh>
      <mesh position={[0.16, -0.12, 0]} material={matte(model.accent, 0.6)}>
        <torusGeometry args={[0.02, 0.006, 8, 16]} />
      </mesh>
    </group>
  );
}

function Harness({ model }: { model: ProductModelConfig }) {
  const band = matte(model.color, 0.6);
  const pad = matte(model.accent, 0.9);
  return (
    <group position={[0, 0.18, 0]}>
      <mesh rotation={[0.3, 0, 0]} material={band} castShadow>
        <torusGeometry args={[0.16, 0.025, 12, 48]} />
      </mesh>
      <mesh position={[0, -0.02, -0.2]} rotation={[0.5, 0, 0]} material={band} castShadow>
        <torusGeometry args={[0.2, 0.025, 12, 48]} />
      </mesh>
      <RoundedBox args={[0.18, 0.04, 0.22]} radius={0.015} position={[0, 0.14, -0.12]} material={pad} castShadow />
    </group>
  );
}

function Brush({ model }: { model: ProductModelConfig }) {
  const wood = matte(model.color, 0.6);
  const pad = matte(model.accent, 0.9);
  const pins = useMemo(() => {
    const p: [number, number, number][] = [];
    for (let x = -3; x <= 3; x++) for (let z = -2; z <= 2; z++) p.push([x * 0.022, 0.045, z * 0.022]);
    return p;
  }, []);
  const pinMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#cfcac0', metalness: 0.6, roughness: 0.3 }), []);
  return (
    <group rotation={[0, 0.6, 0]}>
      <RoundedBox args={[0.2, 0.05, 0.14]} radius={0.02} position={[0, 0.03, 0]} material={wood} castShadow receiveShadow />
      <RoundedBox args={[0.17, 0.012, 0.11]} radius={0.005} position={[0, 0.058, 0]} material={pad} />
      {pins.map((p, i) => (
        <mesh key={i} position={p} material={pinMat}>
          <cylinderGeometry args={[0.003, 0.003, 0.03, 4]} />
        </mesh>
      ))}
      <RoundedBox args={[0.26, 0.035, 0.05]} radius={0.015} position={[0.22, 0.03, 0]} material={wood} castShadow />
    </group>
  );
}

function Tub({ model }: { model: ProductModelConfig }) {
  const body = matte(model.color, 0.6);
  const label = useMemo(() => {
    const t = labelTexture({ bg: model.color, accent: model.accent, title: model.label ?? '', w: 512, h: 300 });
    return new THREE.MeshStandardMaterial({ map: t ?? undefined, roughness: 0.6, side: THREE.DoubleSide });
  }, [model.color, model.accent, model.label]);
  const lid = matte(palette.primary, 0.5);
  return (
    <group>
      <mesh position={[0, 0.22, 0]} material={body} castShadow receiveShadow>
        <cylinderGeometry args={[0.22, 0.19, 0.44, 48]} />
      </mesh>
      <mesh position={[0, 0.21, 0]} material={label}>
        <cylinderGeometry args={[0.2105, 0.1995, 0.26, 48, 1, true, -Math.PI / 2, Math.PI]} />
      </mesh>
      <mesh position={[0, 0.455, 0]} material={lid} castShadow>
        <cylinderGeometry args={[0.235, 0.235, 0.04, 48]} />
      </mesh>
      <mesh position={[0, 0.5, 0]} rotation={[0, 0, 0]} material={lid}>
        <torusGeometry args={[0.12, 0.012, 8, 32, Math.PI]} />
      </mesh>
    </group>
  );
}

function Perch({ model }: { model: ProductModelConfig }) {
  const wood = matte(model.color, 0.85);
  const accent = matte(model.accent, 0.8);
  return (
    <group>
      <mesh position={[0, 0.02, 0]} material={accent} castShadow receiveShadow>
        <cylinderGeometry args={[0.22, 0.24, 0.04, 40]} />
      </mesh>
      <mesh position={[0, 0.22, 0]} material={wood} castShadow>
        <cylinderGeometry args={[0.025, 0.03, 0.4, 12]} />
      </mesh>
      <mesh position={[0, 0.42, 0]} rotation={[0, 0, Math.PI / 2]} material={wood} castShadow>
        <cylinderGeometry args={[0.022, 0.022, 0.42, 12]} />
      </mesh>
      {[-0.16, 0.16].map((x) => (
        <mesh key={x} position={[x, 0.42, 0]} material={accent} castShadow>
          <sphereGeometry args={[0.03, 12, 10]} />
        </mesh>
      ))}
    </group>
  );
}

function Jar({ model }: { model: ProductModelConfig }) {
  const label = useMemo(() => {
    const t = labelTexture({ bg: model.color, accent: model.accent, title: model.label ?? '', w: 512, h: 300 });
    return new THREE.MeshStandardMaterial({ map: t ?? undefined, roughness: 0.5 });
  }, [model.color, model.accent, model.label]);
  const lid = glossy(model.accent, 0.3);
  return (
    <group>
      <mesh position={[0, 0.13, 0]} rotation={[0, Math.PI, 0]} material={label} castShadow receiveShadow>
        <cylinderGeometry args={[0.1, 0.1, 0.26, 40]} />
      </mesh>
      <mesh position={[0, 0.28, 0]} material={lid} castShadow>
        <cylinderGeometry args={[0.105, 0.105, 0.05, 40]} />
      </mesh>
    </group>
  );
}

function renderKind(model: ProductModelConfig) {
  switch (model.kind) {
    case 'bag':
      return <Bag model={model} />;
    case 'pouch':
      return <Pouch model={model} />;
    case 'can':
      return <Can model={model} />;
    case 'tube':
      return <Tube model={model} />;
    case 'bottle':
      return <Bottle model={model} />;
    case 'bowl':
      return <Bowl model={model} />;
    case 'post':
      return <Post model={model} />;
    case 'bed':
      return <Bed model={model} />;
    case 'wand':
      return <Wand model={model} />;
    case 'rope':
      return <Rope model={model} />;
    case 'collar':
      return <Collar model={model} />;
    case 'harness':
      return <Harness model={model} />;
    case 'brush':
      return <Brush model={model} />;
    case 'tub':
      return <Tub model={model} />;
    case 'perch':
      return <Perch model={model} />;
    case 'jar':
      return <Jar model={model} />;
  }
}

/** Approximate bounding height per kind — used to frame the viewer camera. */
export const modelHeight: Record<ProductModelConfig['kind'], number> = {
  bag: 0.76,
  pouch: 0.44,
  can: 0.15,
  tube: 0.5,
  bottle: 0.66,
  bowl: 0.26,
  post: 1.0,
  bed: 0.22,
  wand: 0.7,
  rope: 0.15,
  collar: 0.45,
  harness: 0.4,
  brush: 0.08,
  tub: 0.52,
  perch: 0.45,
  jar: 0.3,
};
