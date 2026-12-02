import { create } from 'zustand';
import type { PetSlug } from '../types';

export type Overlay = 'cart' | 'wishlist' | 'search' | 'checkout' | 'menu' | null;

interface UiState {
  overlay: Overlay;
  productId: string | null;
  /** Open the product modal directly on its 3D tab. */
  productView3d: boolean;
  /** Pet category requested from outside the shop (3D hotspots, Shop by Pet). */
  shopPet: PetSlug | 'all';
  shopPetNonce: number;
  toast: { id: number; message: string } | null;
  open: (overlay: Exclude<Overlay, null>) => void;
  close: () => void;
  openProduct: (id: string, view3d?: boolean) => void;
  closeProduct: () => void;
  requestShopPet: (pet: PetSlug | 'all') => void;
  notify: (message: string) => void;
}

export const useUiStore = create<UiState>((set) => ({
  overlay: null,
  productId: null,
  productView3d: false,
  shopPet: 'all',
  shopPetNonce: 0,
  toast: null,
  open: (overlay) => set({ overlay }),
  close: () => set({ overlay: null }),
  openProduct: (productId, productView3d = false) => set({ productId, productView3d }),
  closeProduct: () => set({ productId: null, productView3d: false }),
  requestShopPet: (shopPet) => set((s) => ({ shopPet, shopPetNonce: s.shopPetNonce + 1 })),
  notify: (message) => set({ toast: { id: Date.now(), message } }),
}));
