import { create } from 'zustand';
import type { ChapterId } from '../types';
import { readJSON, writeJSON } from '../utils/storage';

export type ViewMode = 'immersive' | 'simple';

/**
 * Mutable scroll state — the single source of truth for the camera. Written only by the
 * ScrollTrigger in ImmersiveHero, read every frame by CameraRig. Kept outside React so scroll
 * never triggers re-renders.
 */
export const scrollState = { progress: 0, inView: true };

interface SceneState {
  activeChapter: ChapterId;
  chapterIndex: number;
  viewMode: ViewMode;
  /** True once the user explicitly chose a mode (persisted). */
  viewModeChosen: boolean;
  worldReady: boolean;
  hoveredAnimal: string | null;
  setChapter: (index: number, id: ChapterId) => void;
  setViewMode: (mode: ViewMode, persist?: boolean) => void;
  setWorldReady: (ready: boolean) => void;
  setHoveredAnimal: (id: string | null) => void;
}

const VIEW_KEY = 'mw:view-mode';
const saved = readJSON<ViewMode | null>(VIEW_KEY, null, (v): v is ViewMode | null => v === 'immersive' || v === 'simple' || v === null);

export const useSceneStore = create<SceneState>((set) => ({
  activeChapter: 'arrival',
  chapterIndex: 0,
  viewMode: saved ?? 'immersive',
  viewModeChosen: saved !== null,
  worldReady: false,
  hoveredAnimal: null,
  setChapter: (chapterIndex, activeChapter) => set({ chapterIndex, activeChapter }),
  setViewMode: (viewMode, persist = true) => {
    if (persist) writeJSON(VIEW_KEY, viewMode);
    set({ viewMode, viewModeChosen: persist });
  },
  setWorldReady: (worldReady) => set({ worldReady }),
  setHoveredAnimal: (hoveredAnimal) => set({ hoveredAnimal }),
}));
