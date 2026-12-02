import { Suspense, useEffect } from 'react';
import { useAnimations, useGLTF } from '@react-three/drei';
import type { Species } from '../../data/animals';
import { CatModel, greyCat } from './CatModel';
import { BirdModel, DogModel, FishModel, RabbitModel } from './CompanionModels';
import type { AnimalProps } from './types';

interface Props extends AnimalProps {
  species: Species;
  variant?: string;
  /** Optional licensed, rigged GLB. When set it replaces the sculpted fallback. */
  modelPath?: string;
  idleClip?: string;
}

/** Loads a rigged GLB and plays its idle clip through AnimationMixer (via drei useAnimations). */
function GltfAnimal({ modelPath, idleClip, ...props }: { modelPath: string; idleClip?: string } & AnimalProps) {
  const { scene, animations } = useGLTF(modelPath);
  const { actions, names } = useAnimations(animations, scene);
  useEffect(() => {
    const clip = (idleClip && actions[idleClip]) || (names[0] ? actions[names[0]] : undefined);
    clip?.reset().fadeIn(0.4).play();
    return () => {
      clip?.fadeOut(0.3);
    };
  }, [actions, names, idleClip]);
  useEffect(() => {
    scene.traverse((o) => {
      o.castShadow = true;
      o.receiveShadow = true;
    });
  }, [scene]);
  return <primitive object={scene} {...props} />;
}

function Sculpted({ species, variant, ...props }: Omit<Props, 'modelPath' | 'idleClip'>) {
  switch (species) {
    case 'cat':
      return <CatModel colors={variant === 'grey' ? greyCat : undefined} {...props} />;
    case 'dog':
      return <DogModel {...props} />;
    case 'rabbit':
      return <RabbitModel {...props} />;
    case 'bird':
      return <BirdModel {...props} />;
    case 'fish':
      return <FishModel {...props} />;
  }
}

/** Animal dispatcher: GLB when configured, otherwise the procedural sculpted model. */
export function AnimalModel({ modelPath, idleClip, ...props }: Props) {
  if (modelPath) {
    const { species: _species, variant: _variant, lookAtPointer: _look, ...groupProps } = props;
    void _species;
    void _variant;
    void _look;
    return (
      <Suspense fallback={<Sculpted {...props} />}>
        <GltfAnimal modelPath={modelPath} idleClip={idleClip} {...groupProps} />
      </Suspense>
    );
  }
  return <Sculpted {...props} />;
}
