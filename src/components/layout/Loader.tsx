import { useEffect, useState } from 'react';
import { brandCopy } from '../../config/brand';
import { PawIcon } from '../ui/Icons';

/**
 * Cinematic loading screen. Progress reflects real steps: fonts, 3D engine chunk, first rendered
 * frame. No artificial delay — it fades as soon as the world has drawn.
 */
export function Loader({ steps, done, onSimple }: { steps: number; done: boolean; onSimple: () => void }) {
  const total = 3;
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => setGone(true), 900);
    return () => clearTimeout(t);
  }, [done]);
  if (gone) return null;
  const pct = Math.round((Math.min(steps, total) / total) * 100);
  return (
    <div
      className={`fixed inset-0 z-[100] grid place-items-center bg-cream transition-opacity duration-700 ${done ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
      role="status"
      aria-live="polite"
      aria-label={`Loading MickieWorld, ${pct}%`}
    >
      <div className="flex flex-col items-center px-6 text-center">
        <img src="/branding/logo-full.webp" alt="MickieWorld" width={300} height={225} className="w-[min(300px,70vw)] mix-blend-multiply" />
        <div className="mt-6 flex gap-3 text-accent" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="opacity-0"
              style={{ animation: `paw-pop .6s ${i * 0.22}s cubic-bezier(.22,1,.36,1) forwards`, transform: `rotate(${i % 2 ? 14 : -14}deg) translateY(${i % 2 ? -6 : 0}px)` }}
            >
              <PawIcon className="size-5" />
            </span>
          ))}
        </div>
        <p className="mt-5 text-sm text-ink-soft">{brandCopy.loading}</p>
        <div className="mt-4 h-px w-44 overflow-hidden bg-line">
          <div className="h-full bg-primary transition-[width] duration-500" style={{ width: `${pct}%` }} />
        </div>
        <button type="button" onClick={onSimple} className="link-underline mt-6 text-xs font-semibold text-ink">
          Continue with the simpler view
        </button>
      </div>
    </div>
  );
}
