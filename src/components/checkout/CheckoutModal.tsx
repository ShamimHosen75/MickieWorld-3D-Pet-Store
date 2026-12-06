import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Copy, X } from 'lucide-react';
import { useUiStore } from '../../stores/uiStore';
import { useCartStore } from '../../stores/cartStore';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { storeConfig } from '../../config/store';
import { computeTotals, lineTotal } from '../../utils/pricing';
import { formatPrice } from '../../utils/format';
import { BD_PHONE, buildOrderMessage, isWhatsappConfigured, normalisePhone, whatsappUrl } from '../../utils/whatsapp';
import { track } from '../../utils/analytics';
import { WhatsAppIcon } from '../ui/Icons';

export const checkoutSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your full name').max(80),
  phone: z
    .string()
    .trim()
    .transform(normalisePhone)
    .refine((v) => BD_PHONE.test(v), 'Enter a valid Bangladeshi mobile number, e.g. 01712345678'),
  district: z.string().trim().min(2, 'Please enter your district or city').max(60),
  zone: z.string().refine((v) => storeConfig.deliveryZones.some((zn) => zn.id === v), 'Please choose a delivery zone'),
  area: z.string().trim().min(2, 'Please enter your delivery area').max(80),
  address: z.string().trim().min(10, 'Please enter your full delivery address (house, road, landmark)').max(300),
  notes: z.string().trim().max(300).optional(),
});

export type CheckoutValues = z.input<typeof checkoutSchema>;

export function CheckoutModal() {
  const overlay = useUiStore((s) => s.overlay);
  const close = useUiStore((s) => s.close);
  const items = useCartStore((s) => s.items);
  const clear = useCartStore((s) => s.clear);
  const open = overlay === 'checkout';
  const ref = useFocusTrap<HTMLDivElement>(open, close);
  const [prepared, setPrepared] = useState<{ message: string; url: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CheckoutValues>({ resolver: zodResolver(checkoutSchema), defaultValues: { zone: '' }, mode: 'onTouched' });

  const zoneId = watch('zone');
  const zone = storeConfig.deliveryZones.find((z) => z.id === zoneId) ?? null;
  const totals = useMemo(() => computeTotals(items, zone), [items, zone]);

  if (!open) return null;

  const onClose = () => {
    close();
    setPrepared(null);
    setCopied(false);
  };

  const onSubmit = handleSubmit((raw) => {
    const values = checkoutSchema.parse(raw);
    if (!items.length) return;
    const message = buildOrderMessage({
      items,
      customer: { name: values.name, phone: values.phone, district: values.district, area: values.area, address: values.address, notes: values.notes },
      zone,
      mode: 'cod',
    });
    const url = whatsappUrl(message);
    setPrepared({ message, url });
    track('cod_request_prepared', { value: totals.total / 100, currency: 'BDT', items: totals.itemCount });
    // Customer details are only kept in memory for this message — never persisted.
    reset({ zone: values.zone });
  });

  const copy = async () => {
    if (!prepared) return;
    try {
      await navigator.clipboard.writeText(prepared.message);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[82] flex items-end justify-center sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-[#173e2f]/35 backdrop-blur-[2px]" onClick={onClose} />
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby="checkout-title" className="relative max-h-[96dvh] w-full max-w-4xl overflow-y-auto rounded-t-2xl bg-cream shadow-2xl sm:rounded-2xl" data-testid="checkout">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-cream/95 px-5 py-4 backdrop-blur md:px-8">
          <h2 id="checkout-title" className="display flex items-center gap-2 text-xl md:text-2xl">
            <img src="/branding/mickie-icon-96.webp" alt="" className="size-8" /> Cash on Delivery
          </h2>
          <button type="button" onClick={onClose} className="grid size-10 place-items-center rounded-full hover:bg-sand" aria-label="Close checkout">
            <X className="size-5" />
          </button>
        </div>

        {prepared ? (
          <div className="px-5 py-8 md:px-8" data-testid="order-ready">
            <CheckCircle2 className="size-10 text-primary" />
            <p className="display mt-4 text-2xl">Your order details are ready.</p>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-soft">
              Please send the WhatsApp message to request order confirmation. MickieWorld will reply to confirm stock, delivery charge and timing — your order is not placed until the shop confirms it.
            </p>
            {!isWhatsappConfigured() && (
              <p className="mt-3 rounded-md bg-sand/80 px-3 py-2 text-xs">
                The shop’s WhatsApp number has not been configured yet, so WhatsApp will ask you to choose the chat. You can also copy the details below.
              </p>
            )}
            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <a className="btn btn-primary" href={prepared.url} target="_blank" rel="noopener noreferrer" onClick={() => track('whatsapp_order_click', { source: 'checkout' })} data-testid="open-whatsapp">
                <WhatsAppIcon className="size-4" /> Send on WhatsApp
              </a>
              <button type="button" className="btn btn-outline" onClick={copy}>
                <Copy className="size-4" /> {copied ? 'Copied' : 'Copy order details'}
              </button>
            </div>
            <pre className="mt-6 max-h-72 overflow-auto whitespace-pre-wrap rounded-lg border border-line bg-white/70 p-4 text-xs leading-relaxed" data-testid="order-message">
              {prepared.message}
            </pre>
            <div className="mt-6 flex flex-wrap gap-4 text-sm">
              <button type="button" className="font-semibold underline" onClick={() => setPrepared(null)}>
                Edit details
              </button>
              <button
                type="button"
                className="font-semibold text-ink-soft underline"
                onClick={() => {
                  clear();
                  onClose();
                }}
              >
                I’ve sent it — clear my bag
              </button>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="px-8 py-16 text-center">
            <p className="display text-xl">Your bag is empty.</p>
            <p className="mt-2 text-sm text-ink-soft">Add a few things before preparing an order.</p>
          </div>
        ) : (
          <form onSubmit={onSubmit} noValidate className="grid gap-8 px-5 py-6 md:grid-cols-[1.2fr_1fr] md:px-8">
            <fieldset className="grid gap-4">
              <legend className="marker mb-1 text-ink-soft">Delivery details</legend>
              <Field label="Full name" error={errors.name?.message}>
                <input className="field" autoComplete="name" {...register('name')} aria-invalid={!!errors.name} />
              </Field>
              <Field label="Phone number" error={errors.phone?.message}>
                <input className="field" type="tel" inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" {...register('phone')} aria-invalid={!!errors.phone} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="District / city" error={errors.district?.message}>
                  <input className="field" autoComplete="address-level2" {...register('district')} aria-invalid={!!errors.district} />
                </Field>
                <Field label="Delivery area" error={errors.area?.message}>
                  <input className="field" autoComplete="address-level3" placeholder="e.g. Dhanmondi" {...register('area')} aria-invalid={!!errors.area} />
                </Field>
              </div>
              <Field label="Delivery zone" error={errors.zone?.message}>
                <select className="field" {...register('zone')} aria-invalid={!!errors.zone}>
                  <option value="">Choose a zone…</option>
                  {storeConfig.deliveryZones.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.name} — {z.charge === null ? 'charge to be confirmed' : formatPrice(z.charge)}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Full delivery address" error={errors.address?.message}>
                <textarea className="field min-h-24" autoComplete="street-address" placeholder="House, road, block, landmark" {...register('address')} aria-invalid={!!errors.address} />
              </Field>
              <Field label="Order notes (optional)" error={errors.notes?.message}>
                <textarea className="field min-h-16" {...register('notes')} />
              </Field>
            </fieldset>

            <div>
              <div className="rounded-xl border border-line bg-white/60 p-5">
                <p className="marker mb-3 text-ink-soft">Order summary</p>
                <ul className="divide-y divide-line text-sm">
                  {items.map((i) => (
                    <li key={i.id} className="flex justify-between gap-3 py-2">
                      <span>
                        <span className="font-semibold">{i.productName}</span>
                        <span className="block text-xs text-ink-soft">
                          {i.variantLabel} · {i.quantity} × {formatPrice(i.unitPrice)}
                        </span>
                      </span>
                      <span className="font-semibold tabular-nums">{formatPrice(lineTotal(i.unitPrice, i.quantity))}</span>
                    </li>
                  ))}
                </ul>
                <dl className="mt-3 space-y-1.5 border-t border-line pt-3 text-sm">
                  <div className="flex justify-between">
                    <dt>Subtotal</dt>
                    <dd className="tabular-nums">{formatPrice(totals.subtotal)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt>Delivery charge</dt>
                    <dd className="tabular-nums">{!zone ? 'Choose a zone' : totals.delivery === null ? 'To be confirmed' : formatPrice(totals.delivery)}</dd>
                  </div>
                  <div className="flex justify-between border-t border-line pt-2 text-base font-bold">
                    <dt>Estimated total</dt>
                    <dd className="tabular-nums" data-testid="checkout-total">
                      {formatPrice(totals.total)}
                      {zone && totals.delivery === null ? ' + delivery' : ''}
                    </dd>
                  </div>
                  <div className="flex justify-between text-xs text-ink-soft">
                    <dt>Payment method</dt>
                    <dd>Cash on Delivery</dd>
                  </div>
                </dl>
              </div>
              <button type="submit" className="btn btn-primary mt-4 w-full" disabled={isSubmitting} data-testid="prepare-order">
                <WhatsAppIcon className="size-4" /> Prepare order for WhatsApp
              </button>
              <p className="mt-3 text-[0.72rem] leading-relaxed text-ink-soft">{storeConfig.orderingNote} Your details are used only to write this message and are not stored on this device.</p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-1.5 text-sm font-semibold">
      {label}
      {children}
      {error && (
        <span className="text-xs font-semibold text-secondary" role="alert">
          {error}
        </span>
      )}
    </label>
  );
}
