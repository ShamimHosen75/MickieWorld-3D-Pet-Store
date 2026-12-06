import { ArrowUpRight } from 'lucide-react';
import { petCategories } from '../data/categories';
import { products } from '../data/products';
import { useUiStore } from '../stores/uiStore';
import { scrollToId } from '../utils/scroll';
import type { PetSlug } from '../types';

export function ShopByPet() {
  const requestShopPet = useUiStore((s) => s.requestShopPet);
  const go = (pet: PetSlug | 'all') => {
    requestShopPet(pet);
    scrollToId('collection-grid');
  };
  const count = (slug: PetSlug) => products.filter((p) => p.pet === slug).length;
  return (
    <section id="shop" aria-labelledby="shop-title" className="scroll-mt-20 pb-20 pt-24 md:pt-32">
      <div className="wrap">
        <div className="mb-10 flex flex-col justify-between gap-6 md:mb-14 md:flex-row md:items-end">
          <div className="reveal">
            <p className="marker mb-4 text-secondary">The MickieWorld shop</p>
            <h2 id="shop-title" className="display text-[clamp(2.3rem,6vw,4.6rem)]">
              Everything for
              <br />
              <span className="editorial text-[1.1em]">their little world.</span>
            </h2>
          </div>
          <p className="reveal max-w-sm text-sm leading-relaxed text-ink-soft" data-delay="120">
            Food, treats, grooming and the little everyday things — organised by who you’re shopping for.
          </p>
        </div>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4 md:grid-rows-2 md:gap-4">
          {petCategories.map((pet, i) => (
            <li key={pet.slug} className={`reveal ${i === 0 ? 'col-span-2 md:row-span-2' : ''}`} data-delay={i * 80}>
              <button
                type="button"
                onClick={() => go(pet.slug)}
                className="group relative flex h-full min-h-[190px] w-full flex-col justify-between overflow-hidden rounded-2xl p-5 text-left transition-transform duration-500 hover:-translate-y-1 md:p-6"
                style={{ background: pet.accentColor }}
                aria-label={`${pet.shopLabel} — ${count(pet.slug)} products`}
              >
                <div className="relative z-10">
                  <p className="marker text-ink-soft">{count(pet.slug)} products</p>
                  <p className={`display mt-2 ${i === 0 ? 'text-[clamp(2rem,4vw,3.4rem)]' : 'text-2xl'}`}>{pet.name}</p>
                  <p className={`mt-2 max-w-[16rem] text-xs leading-relaxed text-ink-soft ${i === 0 ? 'md:text-sm' : 'hidden sm:block'}`}>{pet.description}</p>
                </div>
                <img
                  src={pet.image}
                  alt=""
                  loading="lazy"
                  width={512}
                  height={512}
                  className={`pointer-events-none absolute inset-y-0 right-0 h-full object-cover [mask-image:linear-gradient(to_right,transparent,#000_38%)] transition-transform duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-105 ${
                    i === 0 ? 'w-[68%] md:w-[72%]' : 'w-[62%]'
                  }`}
                />
                <span className="relative z-10 mt-6 inline-flex items-center gap-1.5 text-sm font-semibold">
                  Shop now <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </button>
            </li>
          ))}
          <li className="reveal" data-delay={400}>
            <button
              type="button"
              onClick={() => go('all')}
              className="flex h-full min-h-[190px] w-full flex-col justify-between rounded-2xl border border-line bg-white/50 p-5 text-left transition-colors hover:bg-white md:p-6"
            >
              <p className="marker text-ink-soft">{products.length} products</p>
              <p className="display text-2xl">
                Shop all <span className="editorial">pets</span>
              </p>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold">
                Browse everything <ArrowUpRight className="size-4" />
              </span>
            </button>
          </li>
        </ul>
      </div>
    </section>
  );
}
