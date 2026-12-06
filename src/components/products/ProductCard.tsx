import { useState } from 'react';
import { Box, Check, Eye, Heart, ShoppingBag } from 'lucide-react';
import type { Product } from '../../types';
import { petBySlug, productCategories } from '../../data/categories';
import { getVariant, isInStock } from '../../utils/pricing';
import { formatPrice } from '../../utils/format';
import { useCartStore } from '../../stores/cartStore';
import { useWishlistStore } from '../../stores/wishlistStore';
import { useUiStore } from '../../stores/uiStore';
import { ProductImage } from './ProductImage';

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const add = useCartStore((s) => s.add);
  const wished = useWishlistStore((s) => s.ids.includes(product.id));
  const toggleWish = useWishlistStore((s) => s.toggle);
  const openProduct = useUiStore((s) => s.openProduct);
  const notify = useUiStore((s) => s.notify);
  const [added, setAdded] = useState(false);
  const inStock = isInStock(product);
  const variant = getVariant(product);
  const multi = product.variants.length > 1;
  const category = productCategories.find((c) => c.slug === product.category)?.name;

  const onAdd = () => {
    if (!add(product.id, variant.id, 1)) return;
    setAdded(true);
    notify(`${product.name.split(' — ')[0]} (${variant.label}) added to your bag`);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <article className="reveal group flex flex-col rounded-xl border border-line bg-[#fbf8f1] p-2.5 transition-shadow duration-300 hover:shadow-[0_18px_40px_-24px_rgba(23,62,47,0.45)] sm:p-3" data-delay={(index % 5) * 70} data-testid="product-card">
      <div className="relative overflow-hidden rounded-lg border border-line/70 bg-white">
        <button type="button" onClick={() => openProduct(product.id)} className="block w-full" aria-label={`View details for ${product.name}`}>
          <ProductImage src={product.images[0]} alt={product.name} className="aspect-square w-full object-contain p-3 transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.06] group-hover:rotate-[1.5deg]" />
        </button>
        <button
          type="button"
          onClick={() => {
            const now = toggleWish(product.id);
            notify(now ? 'Saved to your wishlist' : 'Removed from your wishlist');
          }}
          className={`absolute right-2 top-2 grid size-9 place-items-center rounded-full bg-cream/90 shadow-sm transition-colors ${wished ? 'text-secondary' : 'text-ink'}`}
          aria-pressed={wished}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        >
          <Heart className={`size-4 transition-transform duration-300 ${wished ? 'scale-110 fill-current' : ''}`} />
        </button>
        <div className="absolute left-2 top-2 flex flex-col gap-1">
          {product.viewer3d && (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/90 px-2 py-0.5 text-[10px] font-semibold text-cream">
              <Box className="size-3" /> 3D
            </span>
          )}
          {!inStock && <span className="rounded-full bg-ink-soft px-2 py-0.5 text-[10px] font-semibold text-cream">Out of stock</span>}
        </div>
        <button
          type="button"
          onClick={() => openProduct(product.id)}
          className="absolute inset-x-2 bottom-2 hidden translate-y-2 items-center justify-center gap-1.5 rounded-md bg-cream/95 py-2 text-xs font-semibold opacity-0 shadow transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 sm:flex"
          tabIndex={-1}
          aria-hidden="true"
        >
          <Eye className="size-3.5" /> Quick view
        </button>
      </div>
      <div className="flex flex-1 flex-col px-1 pt-3">
        <p className="text-[0.66rem] font-semibold uppercase tracking-[0.08em] text-ink-soft">
          {petBySlug[product.pet].name} · {category}
          {` · ${variant.label}`}
        </p>
        <h3 className="mt-1 text-[0.95rem] font-bold leading-snug text-ink">
          <button type="button" onClick={() => openProduct(product.id)} className="text-left hover:text-secondary">
            {product.name}
          </button>
        </h3>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-soft">{product.shortDescription}</p>
        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <p className="text-[1.05rem] font-bold tabular-nums text-ink">{formatPrice(variant.price)}</p>
          {multi && (
            <button type="button" onClick={() => openProduct(product.id)} className="text-[0.68rem] font-semibold text-secondary underline-offset-2 hover:underline">
              {product.variants.length} options
            </button>
          )}
        </div>
        <button type="button" onClick={onAdd} disabled={!inStock} className="btn btn-primary mt-3 min-h-10 w-full text-[0.82rem] disabled:opacity-50" aria-label={`Add ${product.name} (${variant.label}) to cart`}>
          {added ? <Check className="size-4" /> : <ShoppingBag className="size-4" />}
          {added ? 'Added' : inStock ? 'Add to Cart' : 'Out of stock'}
        </button>
      </div>
    </article>
  );
}
