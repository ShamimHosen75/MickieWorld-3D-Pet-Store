import { useEffect, useState } from 'react';
import { Heart, Menu, Search, ShoppingBag } from 'lucide-react';
import { BrandLockup } from './Wordmark';
import { brandCopy } from '../../config/brand';
import { useCartStore } from '../../stores/cartStore';
import { useWishlistStore } from '../../stores/wishlistStore';
import { useUiStore } from '../../stores/uiStore';
import { useSceneStore } from '../../stores/sceneStore';
import { scrollToChapter, scrollToId } from '../../utils/scroll';
import { navigate, useRouteStore } from '../../utils/route';

export const navLinks = [
  { label: 'The Companions', chapter: 1, id: 'companions' },
  { label: 'The Collection', chapter: 2, id: 'collection' },
  { label: 'Our Philosophy', chapter: 3, id: 'philosophy' },
  { label: 'Shop', id: 'shop' },
] as const;

export function Header() {
  const count = useCartStore((s) => s.items.reduce((n, i) => n + i.quantity, 0));
  const lastAdded = useCartStore((s) => s.lastAddedAt);
  const wish = useWishlistStore((s) => s.ids.length);
  const open = useUiStore((s) => s.open);
  const chapterIndex = useSceneStore((s) => s.chapterIndex);
  const viewMode = useSceneStore((s) => s.viewMode);
  const route = useRouteStore((s) => s.route);
  const [scrolledToShop, setScrolledToShop] = useState(false);
  const inShop = route === 'shop' || scrolledToShop;
  const [bump, setBump] = useState(false);

  useEffect(() => {
    if (!lastAdded) return;
    setBump(true);
    const t = setTimeout(() => setBump(false), 500);
    return () => clearTimeout(t);
  }, [lastAdded]);

  useEffect(() => {
    const shop = document.getElementById('shop');
    if (!shop) return;
    const onScroll = () => setScrolledToShop(shop.getBoundingClientRect().top < 120);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [route]);

  const go = (link: (typeof navLinks)[number]) => {
    if (link.id === 'shop') navigate('/shop');
    else if ('chapter' in link && viewMode === 'immersive') scrollToChapter(link.chapter);
    else scrollToId(link.id);
  };

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${inShop ? 'bg-cream/92 backdrop-blur-md' : ''}`}>
      <div className="wrap flex h-[68px] items-center gap-4 md:h-[78px]">
        <a href="/" onClick={(e) => (e.preventDefault(), route === 'home' ? window.scrollTo({ top: 0, behavior: 'smooth' }) : navigate('/'))} className="shrink-0" aria-label="MickieWorld home">
          <BrandLockup compact />
        </a>
        <span className="hidden h-8 w-px bg-line md:block" aria-hidden="true" />
        <p className="hidden text-[0.68rem] leading-tight text-ink-soft md:block">
          {brandCopy.headerSlogan[0]}
          <br />
          {brandCopy.headerSlogan[1]}
        </p>
        <nav aria-label="Main" className="ml-auto hidden lg:block">
          <ul className="flex items-center gap-7 text-[0.78rem] font-semibold">
            {navLinks.map((l) => {
              const active = !inShop && 'chapter' in l && chapterIndex === l.chapter;
              const shopActive = inShop && l.id === 'shop';
              return (
                <li key={l.id}>
                  <button type="button" onClick={() => go(l)} className={`link-underline py-1 ${active || shopActive ? 'text-secondary' : 'text-ink'}`} aria-current={active || shopActive ? 'true' : undefined}>
                    {l.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="ml-auto flex items-center gap-1 lg:ml-6">
          <button type="button" onClick={() => open('search')} className="grid size-10 place-items-center rounded-full hover:bg-sand/70" aria-label="Search products">
            <Search className="size-[18px]" />
          </button>
          <button type="button" onClick={() => open('wishlist')} className="relative grid size-10 place-items-center rounded-full hover:bg-sand/70" aria-label={`Wishlist, ${wish} saved`}>
            <Heart className="size-[18px]" />
            {wish > 0 && <Badge n={wish} />}
          </button>
          <button type="button" onClick={() => open('cart')} className={`relative grid size-10 place-items-center rounded-full hover:bg-sand/70 ${bump ? 'bump' : ''}`} aria-label={`Shopping bag, ${count} items`} data-testid="cart-button">
            <ShoppingBag className="size-[18px]" />
            {count > 0 && <Badge n={count} testId="cart-count" />}
          </button>
          <button type="button" onClick={() => open('menu')} className="grid size-10 place-items-center rounded-full hover:bg-sand/70 lg:hidden" aria-label="Open menu">
            <Menu className="size-5" />
          </button>
        </div>
      </div>
      <div className="wrap" aria-hidden="true">
        <div className="h-px bg-line/80" />
      </div>
    </header>
  );
}

function Badge({ n, testId }: { n: number; testId?: string }) {
  return (
    <span data-testid={testId} className="absolute -right-0.5 -top-0.5 grid min-w-[18px] place-items-center rounded-full bg-secondary px-1 text-[10px] font-bold leading-[18px] text-cream">
      {n > 99 ? '99+' : n}
    </span>
  );
}
