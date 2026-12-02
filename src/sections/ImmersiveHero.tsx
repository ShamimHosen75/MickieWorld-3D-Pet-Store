import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowRight, ArrowUpRight } from 'lucide-react';
import { chapters, philosophyThemes } from '../config/chapters';
import { desktopKeyframes } from '../config/camera';
import { companionAnimals } from '../data/animals';
import { productDisplays } from '../config/scene';
import { productById } from '../data/products';
import { petBySlug } from '../data/categories';
import { scrollState, useSceneStore } from '../stores/sceneStore';
import { useUiStore } from '../stores/uiStore';
import { useMediaQuery } from '../hooks/useMediaQuery';
import { chapterIndexForProgress } from '../utils/cameraPath';
import { scrollToChapter, scrollToId } from '../utils/scroll';
import { formatPrice } from '../utils/format';
import { fromPrice } from '../utils/pricing';
import { ViewToggle } from '../components/layout/ViewToggle';
import type { PetSlug } from '../types';

gsap.registerPlugin(ScrollTrigger);

const ImmersiveWorld = lazy(() => import('../three/ImmersiveWorld'));

const pad = (n: number) => String(n).padStart(2, '0');

export function ImmersiveHero({ onWorldReady, onWorldFailure }: { onWorldReady: () => void; onWorldFailure: () => void }) {
  const section = useRef<HTMLElement>(null);
  const progressBar = useRef<HTMLDivElement>(null);
  const chapterIndex = useSceneStore((s) => s.chapterIndex);
  const setChapter = useSceneStore((s) => s.setChapter);
  const hovered = useSceneStore((s) => s.hoveredAnimal);
  const setHovered = useSceneStore((s) => s.setHoveredAnimal);
  const setViewMode = useSceneStore((s) => s.setViewMode);
  const openProduct = useUiStore((s) => s.openProduct);
  const requestShopPet = useUiStore((s) => s.requestShopPet);
  const mobile = useMediaQuery('(max-width: 767px)');
  const [struggling, setStruggling] = useState(false);

  // ScrollTrigger is the only writer of scroll progress.
  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        scrollState.progress = self.progress;
        if (progressBar.current) progressBar.current.style.transform = `scaleX(${self.progress})`;
        const idx = chapterIndexForProgress(self.progress, desktopKeyframes);
        if (useSceneStore.getState().chapterIndex !== idx) setChapter(idx, chapters[idx].id);
      },
    });
    const vis = ScrollTrigger.create({
      trigger: el,
      start: 'top bottom',
      end: 'bottom top',
      onToggle: (self) => {
        scrollState.inView = self.isActive;
      },
    });
    scrollState.progress = st.progress;
    return () => {
      st.kill();
      vis.kill();
    };
  }, [setChapter]);

  const travelVh = 520;
  const hoveredAnimal = companionAnimals.find((a) => a.id === hovered);

  const shopFor = (pet: PetSlug) => {
    requestShopPet(pet);
    scrollToId('collection-grid');
  };

  return (
    <section id="world" ref={section} aria-label="The MickieWorld immersive gallery" className="relative" style={{ height: `${travelVh}vh` }}>
      {/* anchor targets for navigation & no-JS deep links */}
      {chapters.map((c, i) => (
        <span key={c.id} id={c.id} className="absolute left-0 h-px w-px" style={{ top: `calc(${desktopKeyframes[i].at} * (100% - 100vh))` }} aria-hidden="true" />
      ))}

      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_40%,#f7f2e6,#efe7d4)]" aria-hidden="true" />
        <Suspense fallback={null}>
          <ImmersiveWorld
            mobile={mobile}
            onReady={onWorldReady}
            onFailure={onWorldFailure}
            onStruggle={() => setStruggling(true)}
          />
        </Suspense>
        {/* readability wash behind the editorial column */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-cream/85 via-cream/35 to-transparent md:via-cream/10" aria-hidden="true" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-cream/80 to-transparent md:hidden" aria-hidden="true" />

        {/* chapter copy */}
        <div className="wrap pointer-events-none relative h-full">
          {chapters.map((c, i) => {
            const state = i === chapterIndex ? 'active' : i < chapterIndex ? 'after' : 'before';
            return (
              <article
                key={c.id}
                className="chapter-panel absolute left-[clamp(1rem,4vw,3.25rem)] right-[clamp(1rem,4vw,3.25rem)] top-[88px] md:right-auto md:top-[19vh] md:max-w-[34rem]"
                data-state={state}
                aria-hidden={state !== 'active'}
                inert={state !== 'active'}
              >
                <p className="marker mb-4 flex items-center gap-3 text-ink-soft md:mb-6">
                  <span className="text-secondary">
                    {pad(c.index)} / {pad(chapters.length)}
                  </span>
                  <span className="h-px w-6 bg-line" aria-hidden="true" />
                  {c.marker}
                </p>
                {i === 0 ? (
                  <h1 className="display text-[clamp(2.5rem,9.5vw,5.6rem)]">
                    {c.headline[0]}
                    <br />
                    <span className="editorial text-[1.12em] leading-[0.9]">{c.headline[1]}</span>
                  </h1>
                ) : (
                  <h2 className="display text-[clamp(2.1rem,6.6vw,4.1rem)]">
                    {c.headline[0]}
                    <br />
                    <span className="editorial text-[1.1em] leading-[0.95]">{c.headline[1]}</span>
                  </h2>
                )}
                <p className="mt-4 max-w-[24rem] text-[0.92rem] leading-relaxed text-ink-soft md:mt-6">{c.body}</p>

                <div className="pointer-events-auto mt-6 hidden md:block">
                  {c.id === 'arrival' && (
                    <>
                      <button type="button" className="btn btn-primary" onClick={() => scrollToChapter(1)}>
                        Explore Our World <ArrowRight className="size-4" />
                      </button>
                      <p className="editorial mt-5 text-lg">Come closer. Stay curious.</p>
                    </>
                  )}
                  {c.id === 'companions' && (
                    <ul className="grid max-w-[26rem] grid-cols-2 gap-x-6 border-t border-line" aria-label="Meet the companions">
                      {companionAnimals.map((a) => (
                        <li key={a.id} className="border-b border-line">
                          <button
                            type="button"
                            className={`flex w-full items-center justify-between py-2.5 text-left text-sm font-semibold transition-colors ${hovered === a.id ? 'text-secondary' : ''}`}
                            onMouseEnter={() => setHovered(a.id)}
                            onMouseLeave={() => setHovered(null)}
                            onFocus={() => setHovered(a.id)}
                            onBlur={() => setHovered(null)}
                            onClick={() => shopFor(a.petCategory)}
                          >
                            {petBySlug[a.petCategory].name}
                            <ArrowUpRight className="size-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  {c.id === 'collection' && (
                    <ul className="max-w-[24rem] border-t border-line" aria-label="Featured in the collection">
                      {productDisplays.slice(0, 3).map((d) => {
                        const p = productById[d.productId];
                        return (
                          <li key={d.productId} className="border-b border-line">
                            <button type="button" className="group flex w-full items-center justify-between gap-4 py-2.5 text-left" onClick={() => openProduct(d.productId)}>
                              <span>
                                <span className="block text-sm font-semibold group-hover:text-secondary">{p.name.split(' — ')[0]}</span>
                                <span className="block text-xs text-ink-soft">{p.type}</span>
                              </span>
                              <span className="text-sm font-semibold tabular-nums">from {formatPrice(fromPrice(p))}</span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  {c.id === 'philosophy' && (
                    <ul className="grid max-w-[26rem] gap-0 border-t border-line">
                      {philosophyThemes.map((t, k) => (
                        <li key={t.title} className="flex gap-4 border-b border-line py-2" title={t.text}>
                          <span className="marker pt-0.5 text-secondary">{pad(k + 1)}</span>
                          <span className="text-sm font-semibold">{t.title}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                  {c.id === 'world' && (
                    <>
                      <button type="button" className="btn btn-primary" onClick={() => scrollToId('shop')}>
                        Explore the Shop <ArrowRight className="size-4" />
                      </button>
                      <button type="button" className="link-underline mt-5 block text-sm font-semibold" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
                        Wander again ↺
                      </button>
                    </>
                  )}
                </div>
                {/* compact mobile CTA */}
                <div className="pointer-events-auto mt-5 md:hidden">
                  {c.id === 'world' ? (
                    <button type="button" className="btn btn-primary" onClick={() => scrollToId('shop')}>
                      Explore the Shop <ArrowRight className="size-4" />
                    </button>
                  ) : c.id === 'companions' ? (
                    <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
                      {companionAnimals.map((a) => (
                        <button key={a.id} type="button" className="chip shrink-0 bg-cream/80" onClick={() => shopFor(a.petCategory)}>
                          {petBySlug[a.petCategory].name} <ArrowUpRight className="size-3" />
                        </button>
                      ))}
                    </div>
                  ) : c.id === 'collection' ? (
                    <button type="button" className="btn btn-outline bg-cream/80" onClick={() => openProduct(productDisplays[0].productId)}>
                      View featured product
                    </button>
                  ) : null}
                </div>
              </article>
            );
          })}

          {/* companion hotspot card */}
          <div
            className={`pointer-events-auto absolute right-[clamp(1rem,4vw,3.25rem)] top-[30vh] hidden w-72 rounded-xl border border-line bg-cream/95 p-5 shadow-xl backdrop-blur transition-all duration-500 md:block ${
              hoveredAnimal && chapterIndex === 1 ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
            }`}
            aria-live="polite"
          >
            {hoveredAnimal && (
              <>
                <p className="marker text-secondary">{petBySlug[hoveredAnimal.petCategory].name}</p>
                <p className="display mt-2 text-2xl">{hoveredAnimal.name}</p>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{hoveredAnimal.blurb}</p>
                <button type="button" className="btn btn-primary mt-4 w-full" onClick={() => shopFor(hoveredAnimal.petCategory)}>
                  {petBySlug[hoveredAnimal.petCategory].shopLabel} <ArrowRight className="size-4" />
                </button>
              </>
            )}
          </div>

          {/* bottom bar */}
          <div className="pointer-events-auto absolute inset-x-[clamp(1rem,4vw,3.25rem)] bottom-[max(1rem,env(safe-area-inset-bottom))] flex items-end justify-between gap-4">
            <div className="flex flex-col gap-3">
              <p className={`marker hidden text-ink-soft transition-opacity duration-500 md:block ${chapterIndex === 0 ? 'opacity-100' : 'opacity-0'}`}>Good days start with good company</p>
              <ViewToggle />
            </div>
            <div className="flex flex-col items-end gap-3">
              <div className="hidden text-right md:block">
                {chapters.map((c, i) => (
                  <div key={c.id} className={`transition-all duration-700 ${i === chapterIndex ? 'opacity-100' : 'absolute opacity-0'}`} aria-hidden={i !== chapterIndex}>
                    <p className="marker text-ink-soft">{c.aside?.kicker}</p>
                    <p className="editorial text-xl">{c.aside?.line}</p>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => scrollToChapter(Math.min(chapterIndex + 1, chapters.length - 1))}
                className={`hidden items-center gap-2 text-xs font-semibold md:flex ${chapterIndex === chapters.length - 1 ? 'invisible' : ''}`}
              >
                Scroll to wander <ArrowDown className="size-3.5 animate-[scroll-cue_1.8s_ease-in-out_infinite]" />
              </button>
              <nav aria-label="Chapters" className="flex items-center gap-3">
                <span className="marker tabular-nums text-ink">
                  {pad(chapterIndex + 1)} <span className="text-ink-soft">/ {pad(chapters.length)}</span>
                </span>
                <ol className="flex items-center gap-1.5">
                  {chapters.map((c, i) => (
                    <li key={c.id}>
                      <button
                        type="button"
                        onClick={() => scrollToChapter(i)}
                        className="group grid h-6 place-items-center"
                        aria-label={`Chapter ${i + 1}: ${c.marker}`}
                        aria-current={i === chapterIndex ? 'step' : undefined}
                      >
                        <span className={`block h-[2px] rounded-full transition-all duration-500 ${i === chapterIndex ? 'w-9 bg-secondary' : i < chapterIndex ? 'w-5 bg-ink/60' : 'w-5 bg-line group-hover:bg-ink/40'}`} />
                      </button>
                    </li>
                  ))}
                </ol>
                <span className="marker hidden text-ink-soft sm:inline">{chapters[chapterIndex].short}</span>
              </nav>
            </div>
          </div>
        </div>

        <div className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-secondary/70" ref={progressBar} style={{ transform: 'scaleX(0)' }} aria-hidden="true" />

        {struggling && (
          <div role="status" className="pointer-events-auto absolute bottom-16 left-1/2 z-10 flex w-[min(92vw,30rem)] -translate-x-1/2 flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-2xl border border-line bg-cream/95 px-4 py-2 text-center text-xs shadow-lg">
            Things look a little slow on this device.
            <button type="button" className="font-semibold text-secondary underline" onClick={() => setViewMode('simple')}>
              Switch to Simpler View
            </button>
            <button type="button" aria-label="Dismiss" onClick={() => setStruggling(false)}>
              ×
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
