import { ArrowUp } from 'lucide-react';
import { storeConfig } from '../../config/store';
import { brandCopy } from '../../config/brand';
import { useUiStore } from '../../stores/uiStore';
import { scrollToId } from '../../utils/scroll';
import { navigate, useRouteStore } from '../../utils/route';
import { WhatsAppIcon } from '../ui/Icons';
import { whatsappUrl } from '../../utils/whatsapp';
import type { PetSlug } from '../../types';

const TBC = 'To be announced';

export function Footer() {
  const requestShopPet = useUiStore((s) => s.requestShopPet);
  const shop = (pet: PetSlug | 'all') => {
    requestShopPet(pet);
    scrollToId('collection-grid');
  };
  const nav: { label: string; action: () => void }[] = [
    { label: 'Home', action: () => (useRouteStore.getState().route === 'home' ? window.scrollTo({ top: 0, behavior: 'smooth' }) : navigate('/')) },
    { label: 'The Companions', action: () => scrollToId('companions') },
    { label: 'Shop', action: () => navigate('/shop') },
    { label: 'Cat Essentials', action: () => shop('cats') },
    { label: 'Dog Essentials', action: () => shop('dogs') },
    { label: 'Bird Essentials', action: () => shop('birds') },
    { label: 'Our Philosophy', action: () => scrollToId('story') },
    { label: 'FAQs', action: () => scrollToId('faqs') },
    { label: 'Contact', action: () => scrollToId('contact') },
  ];
  const support = ['How to Order', 'Delivery Information', 'Returns Policy', 'Privacy Policy', 'Terms and Conditions'];
  return (
    <footer id="contact" className="relative overflow-hidden border-t border-line bg-cream pt-16">
      <div className="wrap">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-start">
          <p className="display text-xl leading-tight md:text-2xl">
            {brandCopy.closing.map((l, i) => (
              <span key={l} className={`block ${i === 2 ? 'editorial text-[1.15em]' : ''}`}>
                {l}
              </span>
            ))}
          </p>
          <a className="btn btn-outline self-start" href={whatsappUrl('Hello MickieWorld!')} target="_blank" rel="noopener noreferrer">
            <WhatsAppIcon className="size-4" /> Chat with us
          </a>
        </div>

        <div className="mt-14 grid gap-10 text-sm sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="marker mb-4 text-ink-soft">Explore</p>
            <ul className="space-y-2">
              {nav.map((n) => (
                <li key={n.label}>
                  <button type="button" onClick={n.action} className="link-underline">
                    {n.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="marker mb-4 text-ink-soft">Customer support</p>
            <ul className="space-y-2">
              {support.map((s) => (
                <li key={s}>
                  <button type="button" onClick={() => scrollToId(s === 'How to Order' || s === 'Delivery Information' ? 'delivery' : 'faqs')} className="link-underline text-left">
                    {s}
                  </button>
                  {(s.includes('Policy') || s.includes('Terms')) && <span className="ml-2 text-[0.65rem] text-ink-soft">(page coming soon)</span>}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="marker mb-4 text-ink-soft">Visit & contact</p>
            <dl className="space-y-2">
              <Info label="Phone" value={storeConfig.phone} />
              <Info label="WhatsApp" value={storeConfig.whatsapp ? `+${storeConfig.whatsapp}` : null} />
              <Info label="Email" value={storeConfig.email} />
              <Info label="Address" value={storeConfig.address} />
              <Info label="Hours" value={storeConfig.businessHours} />
            </dl>
          </div>
          <div>
            <p className="marker mb-4 text-ink-soft">Follow along</p>
            <ul className="space-y-2">
              {storeConfig.social.map((s) => (
                <li key={s.label}>{s.url ? <a className="link-underline" href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a> : <span className="text-ink-soft">{s.label} — {TBC.toLowerCase()}</span>}</li>
              ))}
            </ul>
            <p className="mt-6 text-xs leading-relaxed text-ink-soft">MickieWorld is a pet supplies store, not a veterinary service. For health questions, please consult a veterinarian.</p>
          </div>
        </div>
      </div>

      <div className="wrap relative mt-16">
        <p className="display select-none whitespace-nowrap text-[clamp(3.4rem,16.4vw,15.5rem)] leading-[0.78] tracking-[-0.06em] text-primary" aria-hidden="true">
          Mickie<span className="text-secondary">World</span><span className="text-accent">.</span>
        </p>
      </div>
      <div className="wrap flex flex-col items-start justify-between gap-3 border-t border-line py-6 text-xs text-ink-soft sm:flex-row sm:items-center">
        <p>
          © {new Date().getFullYear()} MickieWorld · {storeConfig.tagline}
        </p>
        <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="group inline-flex items-center gap-2 font-semibold text-ink">
          Back to top
          <span className="grid size-8 place-items-center rounded-full border border-line transition-transform duration-500 group-hover:-translate-y-1">
            <ArrowUp className="size-4" />
          </span>
        </button>
      </div>
    </footer>
  );
}

function Info({ label, value }: { label: string; value: string | null }) {
  return (
    <div className="flex gap-2">
      <dt className="w-20 shrink-0 text-ink-soft">{label}</dt>
      <dd>{value ?? <span className="text-ink-soft">{TBC}</span>}</dd>
    </div>
  );
}
