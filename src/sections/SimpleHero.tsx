import { ArrowRight } from 'lucide-react';
import { chapters, philosophyThemes } from '../config/chapters';
import { companionAnimals } from '../data/animals';
import { petBySlug } from '../data/categories';
import { useUiStore } from '../stores/uiStore';
import { scrollToId } from '../utils/scroll';
import { ViewToggle } from '../components/layout/ViewToggle';

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Simpler View: the same five chapters as regular, accessible sections illustrated with static
 * renders captured from the 3D world (public/images/world). No WebGL, no scroll-jacking.
 */
export function SimpleHero() {
  const requestShopPet = useUiStore((s) => s.requestShopPet);
  return (
    <section aria-label="The MickieWorld story" className="pt-[78px]">
      {chapters.map((c, i) => (
        <article key={c.id} id={c.id} className="wrap grid items-center gap-8 border-b border-line py-12 md:grid-cols-[1fr_1.25fr] md:py-16">
          <div className={i % 2 ? 'md:order-2' : ''}>
            <p className="marker mb-4 text-ink-soft">
              <span className="text-secondary">
                {pad(c.index)} / {pad(chapters.length)}
              </span>{' '}
              — {c.marker}
            </p>
            {i === 0 ? (
              <h1 className="display text-[clamp(2.4rem,7vw,4.8rem)]">
                {c.headline[0]}
                <br />
                <span className="editorial text-[1.1em]">{c.headline[1]}</span>
              </h1>
            ) : (
              <h2 className="display text-[clamp(2rem,6vw,3.8rem)]">
                {c.headline[0]}
                <br />
                <span className="editorial text-[1.1em]">{c.headline[1]}</span>
              </h2>
            )}
            <p className="mt-5 max-w-md leading-relaxed text-ink-soft">{c.body}</p>
            {c.id === 'companions' && (
              <div className="mt-6 flex flex-wrap gap-2">
                {companionAnimals.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    className="chip"
                    onClick={() => {
                      requestShopPet(a.petCategory);
                      scrollToId('collection-grid');
                    }}
                  >
                    {petBySlug[a.petCategory].shopLabel}
                  </button>
                ))}
              </div>
            )}
            {c.id === 'philosophy' && (
              <ul className="mt-6 grid gap-2 sm:grid-cols-2">
                {philosophyThemes.map((t) => (
                  <li key={t.title} className="rounded-lg border border-line bg-white/50 p-3">
                    <p className="text-sm font-semibold">{t.title}</p>
                    <p className="text-xs text-ink-soft">{t.text}</p>
                  </li>
                ))}
              </ul>
            )}
            {(c.id === 'arrival' || c.id === 'world') && (
              <button type="button" className="btn btn-primary mt-6" onClick={() => scrollToId('shop')}>
                {c.id === 'arrival' ? 'Explore the Shop' : 'Find Their Favorites'} <ArrowRight className="size-4" />
              </button>
            )}
            {i === 0 && <ViewToggle className="mt-6" />}
          </div>
          <img
            src={`/images/world/chapter-${i + 1}.webp`}
            alt={`${c.marker}: ${c.headline.join(' ')}`}
            width={1280}
            height={800}
            loading={i === 0 ? 'eager' : 'lazy'}
            className="aspect-[16/10] w-full rounded-2xl border border-line bg-sand object-cover"
          />
        </article>
      ))}
    </section>
  );
}
