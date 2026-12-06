import { Heart, ShoppingBag, X } from 'lucide-react';
import { useWishlistStore } from '../../stores/wishlistStore';
import { useCartStore } from '../../stores/cartStore';
import { useUiStore } from '../../stores/uiStore';
import { productById } from '../../data/products';
import { Sheet } from '../ui/Sheet';
import { formatPrice } from '../../utils/format';
import { getVariant, isInStock } from '../../utils/pricing';
import { ProductImage } from '../products/ProductImage';

export function WishlistDrawer() {
  const overlay = useUiStore((s) => s.overlay);
  const close = useUiStore((s) => s.close);
  const openProduct = useUiStore((s) => s.openProduct);
  const notify = useUiStore((s) => s.notify);
  const ids = useWishlistStore((s) => s.ids);
  const remove = useWishlistStore((s) => s.remove);
  const add = useCartStore((s) => s.add);
  const list = ids.map((id) => productById[id]).filter(Boolean);
  return (
    <Sheet open={overlay === 'wishlist'} onClose={close} labelId="wishlist-title" title={`Saved for later (${list.length})`}>
      {list.length === 0 ? (
        <div className="grid place-items-center py-16 text-center">
          <Heart className="size-10 text-sage" />
          <p className="display mt-4 text-xl">No favourites yet.</p>
          <p className="mt-2 text-sm text-ink-soft">Tap the heart on any product to keep it here.</p>
        </div>
      ) : (
        <ul className="divide-y divide-line">
          {list.map((p) => {
            const v = getVariant(p);
            return (
              <li key={p.id} className="flex gap-3 py-4">
                <button type="button" onClick={() => openProduct(p.id)} className="shrink-0" aria-label={`View ${p.name}`}>
                  <ProductImage src={p.images[0]} alt="" className="size-20 rounded-lg border border-line bg-white object-contain p-1" />
                </button>
                <div className="min-w-0 flex-1">
                  <button type="button" className="text-left text-sm font-bold leading-snug hover:text-secondary" onClick={() => openProduct(p.id)}>
                    {p.name}
                  </button>
                  <p className="mt-0.5 text-xs text-ink-soft">
                    {v.label} · {formatPrice(v.price)}
                  </p>
                  <button
                    type="button"
                    disabled={!isInStock(p)}
                    onClick={() => add(p.id, v.id, 1) && notify(`${p.name.split(' — ')[0]} added to your bag`)}
                    className="btn btn-primary mt-2 min-h-8 px-3 text-xs disabled:opacity-50"
                  >
                    <ShoppingBag className="size-3.5" /> Add to Cart
                  </button>
                </div>
                <button type="button" onClick={() => remove(p.id)} className="grid size-8 shrink-0 place-items-center rounded-full hover:bg-sand" aria-label={`Remove ${p.name} from wishlist`}>
                  <X className="size-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Sheet>
  );
}
