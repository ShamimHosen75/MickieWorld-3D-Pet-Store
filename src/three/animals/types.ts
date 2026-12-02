import type { ThreeElements } from '@react-three/fiber';

export type AnimalProps = Omit<ThreeElements['group'], 'ref'> & {
  /** Follow the pointer with the head (hero only). */
  lookAtPointer?: boolean;
  /** Phase offset so several animals never move in sync. */
  seed?: number;
};
