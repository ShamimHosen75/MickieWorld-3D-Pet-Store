import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ThreeElements } from '@react-three/fiber';

type GroupProps = Omit<ThreeElements['group'], 'ref'>;
import { archZ, corridor, philosophyPodium } from '../../config/scene';
import { palette } from '../../config/brand';
import { fur, glossy, matte, plaster } from '../materials';
import { Ell } from '../animals/parts';

/** U-shaped arch profile (spring line + semicircle) extruded with a soft bevel. */
export function makeArchGeometry(width: number, height: number, frame: number, depth: number) {
  const R = width / 2;
  const r = R - frame;
  const spring = height - R;
  const s = new THREE.Shape();
  s.moveTo(-R, 0);
  s.lineTo(-R, spring);
  s.absarc(0, spring, R, Math.PI, 0, true);
  s.lineTo(R, 0);
  s.lineTo(r, 0);
  s.lineTo(r, spring);
  s.absarc(0, spring, r, 0, Math.PI, false);
  s.lineTo(-r, 0);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.06,
    bevelSegments: 4,
    curveSegments: 48,
  });
  g.translate(0, 0, -depth / 2);
  return g;
}

/** A long wall with a row of arched openings, built as a shape with holes. */
function makeArcadeWall(length: number, height: number, openings: number, openW: number, openH: number, thickness: number) {
  const s = new THREE.Shape();
  s.moveTo(-length / 2, 0);
  s.lineTo(length / 2, 0);
  s.lineTo(length / 2, height);
  s.lineTo(-length / 2, height);
  s.closePath();
  const step = length / openings;
  for (let i = 0; i < openings; i++) {
    const cx = -length / 2 + step * (i + 0.5);
    const h = new THREE.Path();
    const rr = openW / 2;
    const spring = openH - rr;
    h.moveTo(cx - rr, 0.35);
    h.lineTo(cx + rr, 0.35);
    h.lineTo(cx + rr, spring);
    h.absarc(cx, spring, rr, 0, Math.PI, false);
    h.lineTo(cx - rr, 0.35);
    s.holes.push(h);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: thickness, bevelEnabled: false, curveSegments: 32 });
  g.translate(0, 0, -thickness / 2);
  return g;
}

export function Podium({
  radius,
  height,
  color,
  pillar = false,
  highlighted = false,
  ...props
}: {
  radius: number;
  height: number;
  color: 'clay' | 'sage' | 'cream';
  pillar?: boolean;
  highlighted?: boolean;
} & GroupProps) {
  const body = color === 'clay' ? matte(palette.clay, 0.75) : color === 'sage' ? plaster(palette.sageLight) : plaster('#F4EFE2');
  const band = color === 'clay' ? matte(palette.clayDeep, 0.8) : color === 'sage' ? plaster(palette.sageDeep) : plaster(palette.wallShade);
  const top = color === 'clay' ? plaster('#F3EEE4') : body;
  const ring = useRef<THREE.Mesh>(null);
  useFrame((_, dt) => {
    if (!ring.current) return;
    const m = ring.current.material as THREE.MeshBasicMaterial;
    m.opacity = THREE.MathUtils.damp(m.opacity, highlighted ? 0.85 : 0, 8, dt);
    ring.current.visible = m.opacity > 0.01;
  });
  const lip = pillar ? 0 : Math.min(0.08, height * 0.2);
  return (
    <group {...props}>
      <mesh position={[0, (height - lip) / 2, 0]} material={body} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius * (pillar ? 1 : 1.02), height - lip, 64]} />
      </mesh>
      {!pillar && (
        <>
          <mesh position={[0, height * 0.18, 0]} material={band} receiveShadow>
            <cylinderGeometry args={[radius * 1.025, radius * 1.03, height * 0.08, 64]} />
          </mesh>
          <mesh position={[0, height - lip / 2, 0]} material={top} castShadow receiveShadow>
            <cylinderGeometry args={[radius * 0.97, radius * 0.97, lip, 64]} />
          </mesh>
        </>
      )}
      <mesh ref={ring} position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <ringGeometry args={[radius * 1.08, radius * 1.16, 64]} />
        <meshBasicMaterial color={palette.secondary} transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}

export function Pot({ radius = 0.28, height = 0.42, color = palette.clay }: { radius?: number; height?: number; color?: string }) {
  const geo = useMemo(() => {
    const pts = [
      [0, 0],
      [radius * 0.72, 0],
      [radius * 0.82, height * 0.5],
      [radius, height * 0.9],
      [radius * 1.04, height],
      [radius * 0.95, height],
      [radius * 0.9, height * 0.93],
      [0, height * 0.9],
    ].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 40);
  }, [radius, height]);
  return <mesh geometry={geo} material={matte(color, 0.85)} castShadow receiveShadow />;
}

/** Procedural potted plants with a slow, gentle sway. */
export function BotanicalPlant({ kind, seed = 0, ...props }: { kind: 'snake' | 'leafy' | 'fern'; seed?: number } & GroupProps) {
  const sway = useRef<THREE.Group>(null);
  const leaf = fur(palette.leaf, '#cfe0b8');
  const leafLight = fur(palette.leafLight, '#e4f0d0');
  const stem = matte('#5E6B3F', 0.8);
  useFrame(({ clock }) => {
    if (!sway.current) return;
    const t = clock.elapsedTime * 0.6 + seed;
    sway.current.rotation.z = Math.sin(t) * 0.025;
    sway.current.rotation.x = Math.sin(t * 0.8 + 1) * 0.02;
  });
  const leaves = useMemo(() => {
    const out: { p: [number, number, number]; r: [number, number, number]; s: [number, number, number]; light: boolean }[] = [];
    if (kind === 'snake') {
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2 + seed;
        const h = 0.5 + ((i * 37) % 10) / 22;
        out.push({ p: [Math.cos(a) * 0.08, 0.38 + h * 0.5, Math.sin(a) * 0.08], r: [Math.sin(a) * 0.18, a, Math.cos(a) * 0.18], s: [0.065, h * 0.55, 0.014], light: i % 3 === 0 });
      }
    } else if (kind === 'leafy') {
      for (let i = 0; i < 11; i++) {
        const a = i * 2.39996 + seed;
        const y = 0.55 + (i / 11) * 0.75;
        const d = 0.12 + (1 - i / 11) * 0.14;
        out.push({ p: [Math.cos(a) * d, y, Math.sin(a) * d], r: [0.9 - (i / 11) * 0.5, -a + Math.PI / 2, 0], s: [0.13, 0.012, 0.22], light: i % 2 === 0 });
      }
    } else {
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2 + seed;
        out.push({ p: [Math.cos(a) * 0.2, 0.5, Math.sin(a) * 0.2], r: [Math.cos(a) * 0.9, 0, -Math.sin(a) * 0.9], s: [0.05, 0.34, 0.012], light: i % 2 === 1 });
      }
    }
    return out;
  }, [kind, seed]);
  return (
    <group {...props}>
      <Pot />
      <group ref={sway} position={[0, 0.02, 0]}>
        {kind === 'leafy' && (
          <mesh position={[0, 0.75, 0]} material={stem} castShadow>
            <cylinderGeometry args={[0.012, 0.018, 0.9, 8]} />
          </mesh>
        )}
        {leaves.map((l, i) => (
          <Ell key={i} s={l.s} position={l.p} rotation={l.r} material={l.light ? leafLight : leaf} low />
        ))}
      </group>
    </group>
  );
}

/** The continuous gallery: floor plinth, arcade walls, freestanding arches, stepped podium. */
export function ArchitectureGallery() {
  const { halfWidth, wallHeight, zStart, zEnd } = corridor;
  const length = zStart - zEnd;
  const midZ = (zStart + zEnd) / 2;
  const archGeo = useMemo(() => makeArchGeometry(halfWidth * 2 - 0.4, 6.2, 0.62, 0.7), [halfWidth]);
  const wallGeo = useMemo(() => makeArcadeWall(length, wallHeight, 7, 2.3, 3.1, 0.45), [length, wallHeight]);
  const wallMat = plaster(palette.wall);
  const archMat = plaster('#F2EADA');
  const sageArch = plaster(palette.sageLight);
  const floorMat = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ color: palette.floor, roughness: 0.6, metalness: 0 });
    return m;
  }, []);
  const plinthMat = plaster(palette.wallShade);
  const inlay = glossy(palette.accent, 0.3);
  return (
    <group>
      {/* diorama plinth + floor */}
      <mesh position={[0, -0.25, midZ]} material={plinthMat} receiveShadow castShadow>
        <boxGeometry args={[halfWidth * 2 + 6, 0.5, length + 4]} />
      </mesh>
      <mesh position={[0, 0.001, midZ]} rotation={[-Math.PI / 2, 0, 0]} material={floorMat} receiveShadow>
        <planeGeometry args={[halfWidth * 2 + 6, length + 4]} />
      </mesh>
      {/* thin brass inlay lines that lead the eye down the corridor */}
      {[-1.3, 1.3].map((x) => (
        <mesh key={x} position={[x, 0.004, midZ]} rotation={[-Math.PI / 2, 0, 0]} material={inlay}>
          <planeGeometry args={[0.025, length]} />
        </mesh>
      ))}
      {/* arcade side walls */}
      <mesh geometry={wallGeo} material={wallMat} position={[-halfWidth, 0, midZ]} rotation={[0, Math.PI / 2, 0]} castShadow receiveShadow />
      <mesh geometry={wallGeo} material={wallMat} position={[halfWidth, 0, midZ]} rotation={[0, -Math.PI / 2, 0]} castShadow receiveShadow />
      {/* wall cornices */}
      {[-halfWidth, halfWidth].map((x) => (
        <mesh key={x} position={[x, wallHeight + 0.06, midZ]} material={archMat} castShadow>
          <boxGeometry args={[0.65, 0.12, length]} />
        </mesh>
      ))}
      {/* back wall */}
      <mesh position={[0, wallHeight / 2, zEnd]} material={wallMat} receiveShadow castShadow>
        <boxGeometry args={[halfWidth * 2, wallHeight, 0.45]} />
      </mesh>
      {/* freestanding arches */}
      {archZ.map((z, i) => (
        <mesh key={z} geometry={archGeo} material={i % 3 === 1 ? sageArch : archMat} position={[0, 0, z]} castShadow receiveShadow />
      ))}
      {/* low curved bench walls that frame the hero */}
      <mesh position={[-3.2, 0.45, 3.4]} material={archMat} castShadow receiveShadow>
        <cylinderGeometry args={[1.05, 1.05, 0.9, 48]} />
      </mesh>
      {/* philosophy stepped podium */}
      <group position={philosophyPodium.position}>
        {philosophyPodium.tiers.reduce<{ y: number; nodes: React.ReactNode[] }>(
          (acc, tier, i) => {
            acc.nodes.push(
              <mesh key={i} position={[0, acc.y + tier.height / 2, 0]} material={plaster(i === 2 ? '#E2E2C8' : i === 1 ? palette.sageLight : palette.sage)} castShadow receiveShadow>
                <cylinderGeometry args={[tier.radius, tier.radius, tier.height, 72]} />
              </mesh>,
            );
            acc.y += tier.height;
            return acc;
          },
          { y: 0, nodes: [] },
        ).nodes}
      </group>
      {/* decorative spheres and a little stack of books-like slabs for the philosophy scene */}
      <Ell s={[0.16, 0.16, 0.16]} position={[0.5, 0.46, -21.3]} material={matte(palette.accent, 0.6)} />
      <Ell s={[0.1, 0.1, 0.1]} position={[0.75, 0.4, -21.0]} material={plaster(palette.sage)} />
    </group>
  );
}

