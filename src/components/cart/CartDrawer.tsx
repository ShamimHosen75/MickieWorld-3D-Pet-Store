import { ShoppingBag, Trash2 } from 'lucide-react';
import { useCartStore } from '../../stores/cartStore';
import { useUiStore } from '../../stores/uiStore';
import { navigate } from '../../utils/route';
import { Sheet } from '../ui/Sheet';
import { QuantityStepper } from '../ui/QuantityStepper';
import { WhatsAppIcon } from '../ui/Icons';
import { computeTotals, lineTotal } from '../../utils/pricing';
import { formatPrice } from '../../utils/format';
import { buildOrderMessage, whatsappUrl } from '../../utils/whatsapp';
import { track } from '../../utils/analytics';
import { storeConfig } from '../../config/store';
import { ProductImage } from '../products/ProductImage';

export function CartDrawer() {
  const overlay = useUiStore((s) => s.overlay);
  const close = useUiStore((s) => s.close);
  const open = useUiStore((s) => s.open);
  const openProduct = useUiStore((s) => s.openProduct);
  const { items, setQuantity, remove, clear } = useCartStore();
  const totals = computeTotals(items, null);
  const isOpen = overlay === 'cart';

  return (
    <Sheet
      open={isOpen}
      onClose={close}
      labelId="cart-title"
      title={
        <span className="flex items-center gap-2">
          <img src="/branding/mickie-icon-96.webp" alt="" className="size-7" /> Your bag{' '}
          <span className="text-sm font-semibold text-ink-soft">({totals.itemCount})</span>
        </span>
      }
      footer={
        items.length > 0 && (
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <strong className="tabular-nums" data-testid="cart-subtotal">
                {formatPrice(totals.subtotal)}
              </strong>
            </div>
            <div className="flex justify-between text-ink-soft">
              <span>Delivery</span>
              <span>Calculated at checkout</span>
            </div>
            <button
              type="button"
              className="btn btn-primary w-full"
              onClick={() => {
                track('begin_checkout', { value: totals.subtotal / 100, currency: 'BDT' });
                open('checkout');
              }}
              data-testid="cart-checkout"
            >
              Checkout · Cash on Delivery
            </button>
            <a
              className="btn btn-outline w-full"
              href={whatsappUrl(buildOrderMessage({ items, mode: 'quick' }))}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track('whatsapp_order_click', { source: 'cart' })}
            >
              <WhatsAppIcon className="size-4" /> Order on WhatsApp
            </a>
            <p className="text-[0.7rem] leading-relaxed text-ink-soft">{storeConfig.orderingNote}</p>
          </div>
        )
      }
    >
      {items.length === 0 ? (
        <div className="grid place-items-center py-16 text-center">
          <ShoppingBag className="size-10 text-sage" />
          <p className="display mt-4 text-xl">Your bag is empty.</p>
          <p className="mt-2 text-sm text-ink-soft">Little things for their little world are waiting.</p>
          <a
            href="/shop"
            onClick={(e) => {
              e.preventDefault();
              close();
              navigate('/shop');
            }}
            className="btn btn-primary mt-6"
          >
            Explore the shop
          </a>
        </div>
      ) : (
        <>
          <ul className="divide-y divide-line" data-testid="cart-lines">
            {items.map((item) => (
              <li key={item.id} className="flex gap-3 py-4">
                <button type="button" onClick={() => openProduct(item.productId)} className="shrink-0" aria-label={`View ${item.productName}`}>
                  <ProductImage src={item.image} alt="" className="size-20 rounded-lg border border-line bg-white object-cover" />
                </button>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold leading-snug">{item.productName}</p>
                  <p className="mt-0.5 text-xs text-ink-soft">
                    {item.variantLabel} · {formatPrice(item.unitPrice)} each
                  </p>
                  {item.bundle && <p className="mt-1 inline-block rounded-full bg-sage/60 px-2 py-0.5 text-[0.65rem] font-semibold">{item.bundle.name}</p>}
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <QuantityStepper size="sm" value={item.quantity} onChange={(n) => setQuantity(item.id, n)} label={item.productName} />
                    <span className="text-sm font-bold tabular-nums">{formatPrice(lineTotal(item.unitPrice, item.quantity))}</span>
                  </div>
                </div>
                <button type="button" onClick={() => remove(item.id)} className="grid size-8 shrink-0 place-items-center rounded-full text-ink-soft hover:bg-sand hover:text-secondary" aria-label={`Remove ${item.productName} (${item.variantLabel})`}>
                  <Trash2 className="size-4" />
                </button>
              </li>
            ))}
          </ul>
          <button type="button" onClick={clear} className="mt-2 text-xs font-semibold text-ink-soft underline-offset-2 hover:text-secondary hover:underline">
            Clear bag
          </button>
        </>
      )}
    </Sheet>
  );
}
