import { useEffect, useState } from 'react';
import { Box, Heart, ImageIcon, ShoppingBag, Truck, X } from 'lucide-react';
import { productById } from '../../data/products';
import { petBySlug, productCategories } from '../../data/categories';
import { useUiStore } from '../../stores/uiStore';
import { useCartStore } from '../../stores/cartStore';
import { useWishlistStore } from '../../stores/wishlistStore';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { getVariant, lineTotal } from '../../utils/pricing';
import { formatPrice } from '../../utils/format';
import { buildOrderMessage, whatsappUrl } from '../../utils/whatsapp';
import { track } from '../../utils/analytics';
import { storeConfig } from '../../config/store';
import { QuantityStepper } from '../ui/QuantityStepper';
import { WhatsAppIcon } from '../ui/Icons';
import { ProductImage } from './ProductImage';
import { ProductViewer } from './ProductViewer';
import type { CartItem } from '../../types';

export function ProductModal() {
  const productId = useUiStore((s) => s.productId);
  const view3d = useUiStore((s) => s.productView3d);
  const close = useUiStore((s) => s.closeProduct);
  const openOverlay = useUiStore((s) => s.open);
  const notify = useUiStore((s) => s.notify);
  const add = useCartStore((s) => s.add);
  const wished = useWishlistStore((s) => (productId ? s.ids.includes(productId) : false));
  const toggleWish = useWishlistStore((s) => s.toggle);
  const product = productId ? productById[productId] : undefined;
  const [variantId, setVariantId] = useState<string>();
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState<'image' | '3d'>('image');
  const open = Boolean(product);
  const ref = useFocusTrap<HTMLDivElement>(open, close);

  useEffect(() => {
    if (!product) return;
    setVariantId(getVariant(product).id);
    setQty(1);
    setTab(view3d && product.viewer3d ? '3d' : 'image');
    track('view_item', { item_id: product.id });
  }, [product, view3d]);

  if (!product) return null;
  const variant = getVariant(product, variantId);
  const category = productCategories.find((c) => c.slug === product.category)?.name;
  const total = lineTotal(variant.price, qty);
  const variantKind = variant.weight ? 'Weight' : variant.color ? 'Colour' : 'Size';

  const line: CartItem = {
    id: 'preview',
    productId: product.id,
    variantId: variant.id,
    productName: product.name,
    variantLabel: variant.label,
    pet: product.pet,
    quantity: qty,
    unitPrice: variant.price,
    image: product.images[0],
  };

  const addToCart = (thenCheckout = false) => {
    if (!add(product.id, variant.id, qty)) return;
    notify(`${qty} × ${product.name.split(' — ')[0]} added to your bag`);
    close();
    if (thenCheckout) openOverlay('checkout');
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6" data-testid="product-modal">
      <div className="absolute inset-0 bg-[#173e2f]/35 backdrop-blur-[2px]" onClick={close} />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="product-title"
        className="relative grid max-h-[94dvh] w-full max-w-5xl overflow-y-auto rounded-t-2xl bg-cream shadow-2xl sm:rounded-2xl md:grid-cols-[1.1fr_1fr] md:overflow-hidden"
      >
        <button type="button" onClick={close} className="absolute right-3 top-3 z-10 grid size-10 place-items-center rounded-full bg-cream/90 shadow" aria-label="Close product details">
          <X className="size-5" />
        </button>
        <div className="relative bg-white p-3 md:p-5">
          {tab === '3d' && product.viewer3d ? (
            <ProductViewer productId={product.id} label={product.name} className="aspect-square w-full md:h-full md:aspect-auto md:min-h-[460px]" />
          ) : (
            <ProductImage src={product.images[0]} alt={product.name} eager className="aspect-square w-full rounded-xl object-cover md:h-full" />
          )}
          {product.viewer3d && (
            <div className="absolute left-5 top-5 flex gap-1 rounded-full border border-line bg-cream/95 p-1 text-xs font-semibold shadow-sm md:left-7 md:top-7" role="tablist" aria-label="Product media">
              <button type="button" role="tab" aria-selected={tab === 'image'} onClick={() => setTab('image')} className={`flex items-center gap-1 rounded-full px-3 py-1.5 ${tab === 'image' ? 'bg-primary text-cream' : ''}`}>
                <ImageIcon className="size-3.5" /> Photo
              </button>
              <button type="button" role="tab" aria-selected={tab === '3d'} onClick={() => setTab('3d')} className={`flex items-center gap-1 rounded-full px-3 py-1.5 ${tab === '3d' ? 'bg-primary text-cream' : ''}`} data-testid="view-3d">
                <Box className="size-3.5" /> 3D View
              </button>
            </div>
          )}
        </div>
        <div className="flex flex-col p-5 md:max-h-[94dvh] md:overflow-y-auto md:p-8">
          <p className="marker text-secondary">
            {petBySlug[product.pet].name} · {category}
          </p>
          <h2 id="product-title" className="display mt-2 pr-10 text-[1.75rem] md:text-[2.1rem]">
            {product.name}
          </h2>
          <p className="mt-1 text-xs text-ink-soft">
            {product.brand} · {product.type}
          </p>
          <p className="mt-4 text-2xl font-bold tabular-nums" data-testid="modal-unit-price">
            {formatPrice(variant.price)}
          </p>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">{product.description}</p>

          {product.variants.length > 1 && (
            <fieldset className="mt-5">
              <legend className="marker mb-2 text-ink-soft">{variantKind}</legend>
              <div className="flex flex-wrap gap-2" role="radiogroup">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    role="radio"
                    aria-checked={v.id === variant.id}
                    disabled={!v.available}
                    onClick={() => setVariantId(v.id)}
                    className="chip disabled:line-through disabled:opacity-40"
                  >
                    {v.label}
                    <span className="font-normal opacity-80">{formatPrice(v.price)}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          )}
          <p className={`mt-3 text-xs font-semibold ${variant.available ? 'text-[#3f6b3a]' : 'text-secondary'}`}>
            {variant.available ? '● In stock' : '● Currently unavailable'}
            {variant.stockQuantity !== undefined && variant.available ? ` · ${variant.stockQuantity} left` : ''}
          </p>

          <div className="mt-5 flex items-center justify-between gap-4">
            <QuantityStepper value={qty} onChange={setQty} label={product.name} />
            <p className="text-right text-sm">
              <span className="block text-xs text-ink-soft">Total</span>
              <span className="text-lg font-bold tabular-nums" data-testid="modal-total">
                {formatPrice(total)}
              </span>
            </p>
          </div>

          <div className="sticky bottom-0 -mx-5 mt-5 grid gap-2 bg-cream px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 md:static md:mx-0 md:p-0">
            <div className="grid grid-cols-[1fr_auto] gap-2">
              <button type="button" className="btn btn-primary" onClick={() => addToCart()} disabled={!variant.available} data-testid="modal-add">
                <ShoppingBag className="size-4" /> Add to Cart
              </button>
              <button
                type="button"
                className={`btn btn-outline px-3 ${wished ? 'text-secondary' : ''}`}
                aria-pressed={wished}
                aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
                onClick={() => notify(toggleWish(product.id) ? 'Saved to your wishlist' : 'Removed from your wishlist')}
              >
                <Heart className={`size-4 ${wished ? 'fill-current' : ''}`} />
              </button>
            </div>
            <button type="button" className="btn btn-outline" onClick={() => addToCart(true)} disabled={!variant.available}>
              Buy Now · Cash on Delivery
            </button>
            <a
              className={`btn btn-outline ${variant.available ? '' : 'pointer-events-none opacity-50'}`}
              href={whatsappUrl(buildOrderMessage({ items: [line], mode: 'quick' }))}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('whatsapp_order_click', { source: 'product', item_id: product.id })}
            >
              <WhatsAppIcon className="size-4" /> Order on WhatsApp
            </a>
          </div>

          <dl className="mt-6 grid gap-3 border-t border-line pt-5 text-xs text-ink-soft">
            <div>
              <dt className="font-semibold text-ink">Ingredients & feeding guidance</dt>
              <dd>{product.ingredients ?? 'Will be shown from the manufacturer’s verified product information.'}</dd>
            </div>
            {product.allergens && (
              <div>
                <dt className="font-semibold text-ink">Allergens</dt>
                <dd>{product.allergens}</dd>
              </div>
            )}
            <div className="flex gap-2">
              <Truck className="size-4 shrink-0" />
              <dd>{storeConfig.orderingNote}</dd>
            </div>
            {product.demo && <p className="rounded bg-sand/70 px-2 py-1 text-[0.68rem]">Demonstration product — names and prices are placeholders.</p>}
          </dl>
        </div>
      </div>
    </div>
  );
}
