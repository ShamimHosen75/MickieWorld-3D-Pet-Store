import { lazy, Suspense } from 'react';
import { RotateCcw, ShoppingBag, Trash2 } from 'lucide-react';
import { bundleLinesArray, bundlePets, bundleSlots, optionsFor, useBundleStore } from '../stores/bundleStore';
import { useCartStore } from '../stores/cartStore';
import { useUiStore } from '../stores/uiStore';
import { petBySlug } from '../data/categories';
import { formatPrice } from '../utils/format';
import { lineTotal, subtotal } from '../utils/pricing';
import { track } from '../utils/analytics';
import { QuantityStepper } from '../components/ui/QuantityStepper';
import { useInView } from '../hooks/useInView';
import { useSceneStore } from '../stores/sceneStore';
import { ProductImage } from '../components/products/ProductImage';
import type { BundleSlot } from '../types';

const PetBundleScene = lazy(() => import('../three/PetBundleScene'));

export function PetEssentialsBuilder() {
  const { pet, lines, setPet, choose, setVariant, setQuantity, reset } = useBundleStore();
  const addMany = useCartStore((s) => s.addMany);
  const notify = useUiStore((s) => s.notify);
  const open = useUiStore((s) => s.open);
  const viewMode = useSceneStore((s) => s.viewMode);
  const [ref, inView] = useInView<HTMLDivElement>('200px');
  const rows = bundleLinesArray(lines);
  const total = subtotal(rows.map((r) => ({ unitPrice: r.unitPrice, quantity: r.line.quantity })));
  const itemCount = rows.reduce((n, r) => n + r.line.quantity, 0);
  const selection = Object.fromEntries(rows.map((r) => [r.slot, r.product.id])) as Partial<Record<BundleSlot, string>>;

  const addBundle = () => {
    if (!rows.length) return;
    const bundleId = `bundle-${Date.now().toString(36)}`;
    addMany(
      rows.map((r) => ({ productId: r.product.id, variantId: r.variant.id, quantity: r.line.quantity })),
      { bundleId, pet, name: `${petBySlug[pet].name.replace(/s$/, '')} care box` },
    );
    track('bundle_created', { pet, items: itemCount, value: total / 100, currency: 'BDT' });
    notify(`Care box with ${rows.length} item${rows.length > 1 ? 's' : ''} added to your bag`);
    reset();
    open('cart');
  };

  return (
    <section id="builder" aria-labelledby="builder-title" className="scroll-mt-20 border-y border-line bg-sand/40 py-20">
      <div className="wrap">
        <div className="reveal mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="marker text-secondary">Create your pet care box</p>
            <h2 id="builder-title" className="display mt-3 text-[clamp(1.9rem,4.5vw,3.2rem)]">
              Build their <span className="editorial">little world.</span>
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-ink-soft">Pick a companion, choose the essentials, and watch their box come together. Only products made for that pet are suggested.</p>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_1.05fr] [&>*]:min-w-0">
          {/* visualisation */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <div ref={ref} className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-line bg-muted">
              {inView && viewMode === 'immersive' ? (
                <Suspense fallback={null}>
                  <PetBundleScene pet={pet} selection={selection} />
                </Suspense>
              ) : (
                <LayeredBundle petImage={petBySlug[pet].image} rows={rows.map((r) => ({ id: r.product.id, image: r.product.images[0], name: r.product.name }))} />
              )}
              <div className="pointer-events-none absolute left-4 top-4 rounded-full bg-cream/90 px-3 py-1 text-xs font-semibold shadow-sm">
                {petBySlug[pet].name} · {itemCount} item{itemCount === 1 ? '' : 's'}
              </div>
            </div>
          </div>

          {/* steps */}
          <div className="space-y-8">
            <div>
              <p className="marker mb-3 text-ink-soft">Step 01 — Select your pet</p>
              <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Pet">
                {bundlePets.map((p) => (
                  <button key={p} type="button" role="radio" aria-checked={pet === p} className="chip" onClick={() => setPet(p)}>
                    {petBySlug[p].name}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="marker mb-3 text-ink-soft">Step 02 — Select essentials</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {bundleSlots.map(({ slot, label }) => {
                  const options = optionsFor(pet, slot);
                  const current = lines[slot];
                  return (
                    <label key={slot} className="grid gap-1.5 text-sm font-semibold">
                      {label}
                      <select
                        className="field"
                        value={current?.productId ?? ''}
                        onChange={(e) => choose(slot, e.target.value || null)}
                        disabled={!options.length}
                        data-testid={`builder-${slot}`}
                      >
                        <option value="">{options.length ? 'None' : `Not available for ${petBySlug[pet].name.toLowerCase()}`}</option>
                        {options.map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="mb-3 flex items-center justify-between">
                <p className="marker text-ink-soft">Step 03 — Review your box</p>
                {rows.length > 0 && (
                  <button type="button" onClick={reset} className="inline-flex items-center gap-1 text-xs font-semibold text-ink-soft hover:text-secondary">
                    <RotateCcw className="size-3.5" /> Reset
                  </button>
                )}
              </div>
              {rows.length === 0 ? (
                <p className="rounded-xl border border-dashed border-line bg-cream/60 p-6 text-center text-sm text-ink-soft">Nothing in the box yet — choose a few essentials above.</p>
              ) : (
                <ul className="divide-y divide-line rounded-xl border border-line bg-cream/70 px-4">
                  {rows.map(({ slot, line, product, variant, unitPrice }) => (
                    <li key={slot} className="flex flex-wrap items-center gap-3 py-3">
                      <ProductImage src={product.images[0]} alt="" className="size-12 rounded-md border border-line bg-white object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-bold">{product.name}</p>
                        {product.variants.length > 1 ? (
                          <select aria-label={`${product.name} variant`} className="mt-1 rounded border border-line bg-white px-1.5 py-0.5 text-xs" value={variant.id} onChange={(e) => setVariant(slot, e.target.value)}>
                            {product.variants.map((v) => (
                              <option key={v.id} value={v.id} disabled={!v.available}>
                                {v.label} — {formatPrice(v.price)}
                                {v.available ? '' : ' (unavailable)'}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <p className="text-xs text-ink-soft">
                            {variant.label} · {formatPrice(unitPrice)}
                          </p>
                        )}
                      </div>
                      <QuantityStepper size="sm" value={line.quantity} onChange={(n) => setQuantity(slot, n)} label={product.name} />
                      <span className="w-20 text-right text-sm font-bold tabular-nums">{formatPrice(lineTotal(unitPrice, line.quantity))}</span>
                      <button type="button" onClick={() => choose(slot, null)} className="grid size-8 place-items-center rounded-full text-ink-soft hover:bg-sand hover:text-secondary" aria-label={`Remove ${product.name} from box`}>
                        <Trash2 className="size-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex flex-col gap-3 rounded-xl bg-primary p-5 text-cream sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-cream/70">Box total · {itemCount} items</p>
                <p className="text-2xl font-bold tabular-nums" data-testid="bundle-total">
                  {formatPrice(total)}
                </p>
                <p className="text-[0.7rem] text-cream/70">Sum of individual prices — no bundle discount applied.</p>
              </div>
              <button type="button" onClick={addBundle} disabled={!rows.length} className="btn bg-cream text-primary hover:bg-white disabled:opacity-50" data-testid="bundle-add">
                <ShoppingBag className="size-4" /> Add box to cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Layered 2D fallback used in Simpler View (no WebGL). */
function LayeredBundle({ petImage, rows }: { petImage: string; rows: { id: string; image: string; name: string }[] }) {
  const spots = ['left-[6%] bottom-[14%]', 'right-[6%] bottom-[12%]', 'left-[22%] bottom-[4%]', 'right-[22%] bottom-[2%]', 'left-[14%] top-[18%]', 'right-[14%] top-[18%]'];
  return (
    <div className="absolute inset-0">
      <div className="absolute left-1/2 top-1/2 w-[42%] -translate-x-1/2 -translate-y-1/2">
        <img key={petImage} src={petImage} alt="" className="aspect-square w-full animate-[paw-pop_.6s_ease,pet-float_4.5s_ease-in-out_.6s_infinite] rounded-2xl object-cover shadow-lg ring-4 ring-white" />
      </div>
      {rows.map((r, i) => (
        <img key={r.id} src={r.image} alt={r.name} className={`absolute w-[24%] animate-[paw-pop_.5s_ease] ${spots[i % spots.length]}`} />
      ))}
    </div>
  );
}
