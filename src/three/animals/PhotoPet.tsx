import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

/** Owner-supplied cut-out photos (transparent background) shown as real pets in the 3D scenes. */
export const petPhotos = {
  cat: '/images/pets/cat-cutout.webp',
  dog: '/images/pets/dog-cutout.webp',
} as const;
export type PhotoSpecies = keyof typeof petPhotos;

type Props = {
  species: PhotoSpecies;
  /** Height of the photo in world units. */
  height?: number;
  position?: [number, number, number];
  /** How far the photo stands in front of the pedestal centre, toward the camera. */
  forward?: number;
};

/**
 * A real pet photo standing in the 3D scene: a cut-out on a plane that always turns to face the camera,
 * with an idle loop (breathing, a soft bob and sway, a little hop now and then). It casts a
 * silhouette shadow because the material uses alphaTest.
 */
export function PhotoPet({ species, height = 1.3, position = [0, 0, 0], forward = 0.32 }: Props) {
  const texture = useTexture(petPhotos[species]);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  const image = texture.image as { width: number; height: number };
  const width = height * (image.width / image.height);

  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const appear = useRef(0);

  useFrame(({ camera, clock }, dt) => {
    if (!root.current || !body.current) return;
    const t = clock.elapsedTime;
    // Face the camera around the vertical axis only, so the pet stays upright on its pedestal.
    const wp = root.current.getWorldPosition(new THREE.Vector3());
    const target = Math.atan2(camera.position.x - wp.x, camera.position.z - wp.z);
    root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, target, 8, dt);

    appear.current = THREE.MathUtils.damp(appear.current, 1, 5, dt);
    const hopPhase = (t % 6) / 6; // a small hop once every six seconds
    const hop = hopPhase > 0.9 ? Math.sin(((hopPhase - 0.9) / 0.1) * Math.PI) * 0.08 : 0;
    const breathe = 1 + Math.sin(t * 2.2) * 0.012;
    body.current.position.y = Math.sin(t * 1.3) * 0.015 + hop;
    body.current.rotation.z = Math.sin(t * 0.9) * 0.035;
    body.current.scale.set(appear.current / breathe, appear.current * breathe, 1);
  });

  return (
    <group ref={root} position={position}>
      <group ref={body}>
        {/* Nudged toward the camera so the pedestal's front rim never hides the paws. */}
        <mesh position={[0, height / 2 + 0.005, forward]} castShadow>
          <planeGeometry args={[width, height]} />
          <meshBasicMaterial map={texture} alphaTest={0.5} transparent side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

useTexture.preload(petPhotos.cat);
useTexture.preload(petPhotos.dog);
