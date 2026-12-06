import { forwardRef } from 'react';
import type { ThreeElements } from '@react-three/fiber';
import * as THREE from 'three';

/** Shared low-cost geometries for sculpted animal parts. */
export const sphereGeo = new THREE.SphereGeometry(1, 40, 28);
export const sphereLow = new THREE.SphereGeometry(1, 20, 14);
export const coneGeo = new THREE.ConeGeometry(1, 1, 24, 1);
export const cylGeo = new THREE.CylinderGeometry(1, 1, 1, 20);

type MeshProps = ThreeElements['mesh'];

interface EllProps extends Omit<MeshProps, 'scale'> {
  s: [number, number, number];
  material: THREE.Material;
  low?: boolean;
}

/** An ellipsoid: unit sphere scaled per-axis. Casts and receives shadows by default. */
export const Ell = forwardRef<THREE.Mesh, EllProps>(function Ell({ s, material, low, ...rest }, ref) {
  return (
    <mesh ref={ref} geometry={low ? sphereLow : sphereGeo} material={material} scale={s} castShadow receiveShadow {...rest} />
  );
});

interface CapProps extends Omit<MeshProps, 'scale'> {
  radius: number;
  length: number;
  material: THREE.Material;
}

/** A capsule with explicit radius / straight length. */
const capCache = new Map<string, THREE.CapsuleGeometry>();
function capsule(radius: number, length: number) {
  const key = `${radius}-${length}`;
  let g = capCache.get(key);
  if (!g) {
    g = new THREE.CapsuleGeometry(radius, length, 8, 18);
    capCache.set(key, g);
  }
  return g;
}

export function Cap({ radius, length, material, ...rest }: CapProps) {
  return <mesh geometry={capsule(radius, length)} material={material} castShadow receiveShadow {...rest} />;
}

/** Sinusoidal helper with per-instance phase. */
export const wave = (t: number, speed: number, phase = 0) => Math.sin(t * speed + phase);
