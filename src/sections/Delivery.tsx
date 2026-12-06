import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { storeConfig } from '../config/store';
import { formatPrice } from '../utils/format';
import { prefersReducedMotion } from '../utils/webgl';

gsap.registerPlugin(ScrollTrigger);

/** Promotional illustration (not delivery tracking): a MickieWorld van drives to a little home. */
export function Delivery() {
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) {
        gsap.set('.dv-van', { x: 560 });
        gsap.set('.dv-cat-tail', { rotate: 0 });
        return;
      }
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: 'top 75%', end: 'bottom 60%', scrub: 0.8 },
      });
      tl.fromTo('.dv-van', { x: -40 }, { x: 560, ease: 'power1.inOut' }, 0)
        .to('.dv-wheel', { rotate: 720, transformOrigin: '50% 50%', ease: 'none' }, 0)
        .fromTo('.dv-far', { x: 0 }, { x: -60, ease: 'none' }, 0)
        .fromTo('.dv-near', { x: 0 }, { x: -120, ease: 'none' }, 0)
        .fromTo('.dv-heart', { opacity: 0, y: 10, scale: 0.6 }, { opacity: 1, y: -6, scale: 1, transformOrigin: '50% 50%' }, 0.85);
      gsap.to('.dv-cat-tail', { rotate: 18, transformOrigin: '0% 100%', duration: 0.8, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      gsap.to('.dv-van-body', { y: -1.5, duration: 0.25, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section id="delivery" ref={root} aria-labelledby="delivery-title" className="scroll-mt-20 overflow-hidden bg-muted/60 py-20">
      <div className="wrap">
        <div className="reveal mb-10 max-w-2xl">
          <p className="marker text-secondary">Delivery & ordering</p>
          <h2 id="delivery-title" className="display mt-3 text-[clamp(1.9rem,4.5vw,3.2rem)]">
            From our little world
            <br />
            <span className="editorial">to your doorstep.</span>
          </h2>
        </div>
        <div className="grid gap-10 lg:grid-cols-[1.5fr_1fr] lg:items-center">
          <svg viewBox="0 0 800 300" className="w-full rounded-2xl border border-line bg-[#f6f1e4]" role="img" aria-label="Illustration: a MickieWorld delivery van drives along a road towards a little house where a cat is waiting.">
            <defs>
              <linearGradient id="dv-sky" x1="0" x2="0" y1="0" y2="1">
                <stop offset="0" stopColor="#F3EFE3" />
                <stop offset="1" stopColor="#EDE6D6" />
              </linearGradient>
            </defs>
            <rect width="800" height="300" fill="url(#dv-sky)" />
            <circle cx="690" cy="62" r="30" fill="#F2D3A8" opacity=".7" />
            {/* far arches */}
            <g className="dv-far" fill="#E8E0C9">
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <path key={i} d={`M${40 + i * 150} 215 V140 a45 45 0 0 1 90 0 V215 h-16 V142 a29 29 0 0 0 -58 0 V215Z`} />
              ))}
            </g>
            {/* road */}
            <rect y="215" width="800" height="85" fill="#E2D8BF" />
            <path d="M0 252 H800" stroke="#F3EFE3" strokeWidth="4" strokeDasharray="26 22" />
            {/* house */}
            <g transform="translate(640 120)">
              <rect x="0" y="40" width="130" height="95" rx="4" fill="#F3EFE3" stroke="#D5CEBC" />
              <path d="M-12 46 L65 -6 L142 46Z" fill="#B74B2B" />
              <path d="M44 135 V92 a21 21 0 0 1 42 0 V135Z" fill="#173E2F" />
              <rect x="14" y="62" width="22" height="22" rx="3" fill="#CECEAE" />
              <rect x="96" y="62" width="22" height="22" rx="3" fill="#CECEAE" />
              {/* cat waiting */}
              <g transform="translate(92 106)">
                <path className="dv-cat-tail" d="M22 26 q12 -4 10 -20" stroke="#D18757" strokeWidth="5" fill="none" strokeLinecap="round" />
                <ellipse cx="12" cy="20" rx="13" ry="10" fill="#D18757" />
                <ellipse cx="12" cy="22" rx="7" ry="7" fill="#FBF4E8" />
                <circle cx="12" cy="4" r="9" fill="#D18757" />
                <path d="M5 -2 L4 -11 L10 -5Z M19 -2 L20 -11 L14 -5Z" fill="#D18757" />
                <ellipse cx="12" cy="7" rx="5" ry="3.5" fill="#FBF4E8" />
                <circle cx="9" cy="3" r="1.2" fill="#173E2F" />
                <circle cx="15" cy="3" r="1.2" fill="#173E2F" />
              </g>
              <path className="dv-heart" d="M108 70 c-4 -6 -14 -3 -10 5 l10 9 l10 -9 c4 -8 -6 -11 -10 -5Z" fill="#B74B2B" opacity="0" />
            </g>
            {/* van */}
            <g className="dv-van" transform="translate(0 0)">
              <g className="dv-van-body">
                <path d="M30 178 h110 v-46 h-110Z" fill="#173E2F" />
                <path d="M140 178 h46 v-22 l-14 -24 h-32Z" fill="#1F4D3B" />
                <path d="M146 152 v-16 h22 l10 16Z" fill="#CECEAE" />
                <text x="85" y="158" textAnchor="middle" fontFamily="DM Sans, Arial" fontWeight="700" fontSize="15" fill="#F3EFE3">
                  Mickie<tspan fill="#D18757">World</tspan>.
                </text>
                <rect x="36" y="114" width="34" height="18" rx="3" fill="#D18757" />
                <rect x="72" y="118" width="24" height="14" rx="3" fill="#E8E0C9" />
              </g>
              {[62, 160].map((cx) => (
                <g key={cx} className="dv-wheel" style={{ transformBox: 'fill-box' }}>
                  <circle cx={cx} cy="182" r="15" fill="#1E1A17" />
                  <circle cx={cx} cy="182" r="6" fill="#CECEAE" />
                  <rect x={cx - 1.5} y="170" width="3" height="24" fill="#CECEAE" />
                </g>
              ))}
            </g>
            {/* near plants */}
            <g className="dv-near">
              {[60, 330, 520, 860].map((x, i) => (
                <g key={x} transform={`translate(${x} 270)`}>
                  <path d="M0 0 q-4 -28 -18 -40 M0 0 q2 -34 10 -46 M0 0 q8 -22 22 -30" stroke={i % 2 ? '#6E8A4E' : '#4F6B3A'} strokeWidth="6" fill="none" strokeLinecap="round" />
                  <path d="M-14 0 h28 l-4 22 h-20Z" fill="#C9774A" />
                </g>
              ))}
            </g>
          </svg>

          <div>
            <p className="text-sm leading-relaxed text-ink-soft">
              Orders are prepared on WhatsApp and paid by Cash on Delivery. Delivery charges by zone (demonstration rates — confirmed by the shop):
            </p>
            <ul className="mt-5 divide-y divide-line border-y border-line text-sm">
              {storeConfig.deliveryZones.map((z) => (
                <li key={z.id} className="flex justify-between gap-4 py-3">
                  <span>{z.name}</span>
                  <span className="font-semibold tabular-nums">{z.charge === null ? 'To be confirmed' : formatPrice(z.charge)}</span>
                </li>
              ))}
            </ul>
            <ol className="mt-6 space-y-2 text-sm">
              {['Add products or build a care box', 'Fill in your delivery details', 'Send the prepared WhatsApp message', 'MickieWorld confirms availability & delivery', 'Pay cash when it arrives'].map((s, i) => (
                <li key={s} className="flex gap-3">
                  <span className="marker pt-0.5 text-secondary">0{i + 1}</span>
                  {s}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
