import { useCallback, useEffect, useState } from 'react';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { Loader } from './components/layout/Loader';
import { MobileMenu } from './components/layout/MobileMenu';
import { SearchOverlay } from './components/layout/SearchOverlay';
import { CartDrawer } from './components/cart/CartDrawer';
import { WishlistDrawer } from './components/wishlist/WishlistDrawer';
import { CheckoutModal } from './components/checkout/CheckoutModal';
import { ProductModal } from './components/products/ProductModal';
import { Toast } from './components/ui/Toast';
import { ImmersiveHero } from './sections/ImmersiveHero';
import { SimpleHero } from './sections/SimpleHero';
import { ShopByPet } from './sections/ShopByPet';
import { FeaturedProducts } from './sections/FeaturedProducts';
import { CategoryRows } from './sections/CategoryRows';
import { ProductCollection } from './sections/ProductCollection';
import { ProductShowcase } from './sections/ProductShowcase';
import { PetEssentialsBuilder } from './sections/PetEssentialsBuilder';
import { BrandStory } from './sections/BrandStory';
import { Faqs } from './sections/Faqs';
import { Delivery } from './sections/Delivery';
import { WorldErrorBoundary } from './components/layout/WorldErrorBoundary';
import { useSceneStore } from './stores/sceneStore';
import { useRevealAll } from './hooks/useReveal';
import { isWebGLAvailable, prefersReducedMotion } from './utils/webgl';
import { products } from './data/products';
import { track } from './utils/analytics';
import { HOME_PRODUCT_LIMIT } from './sections/ProductCollection';
import { useRouteStore } from './utils/route';

export default function App() {
  const viewMode = useSceneStore((s) => s.viewMode);
  const viewModeChosen = useSceneStore((s) => s.viewModeChosen);
  const setViewMode = useSceneStore((s) => s.setViewMode);
  const route = useRouteStore((s) => s.route);
  const [steps, setSteps] = useState(0);
  const [worldDrawn, setWorldDrawn] = useState(false);

  // Automatic fallback: no WebGL, or reduced motion (unless the visitor explicitly chose immersive).
  useEffect(() => {
    if (!isWebGLAvailable()) setViewMode('simple', false);
    else if (!viewModeChosen && prefersReducedMotion()) setViewMode('simple', false);
    track('view_content', { content_type: useRouteStore.getState().route });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Loading steps: 1) fonts ready, 2) 3D engine chunk, 3) first world frame.
  useEffect(() => {
    let alive = true;
    const fontTimeout = new Promise((r) => setTimeout(r, 1500));
    Promise.race([document.fonts?.ready ?? Promise.resolve(), fontTimeout]).then(() => alive && setSteps((s) => s + 1));
    import('./three/ImmersiveWorld').then(() => alive && setSteps((s) => s + 1)).catch(() => alive && setSteps((s) => s + 1));
    return () => {
      alive = false;
    };
  }, []);

  const onWorldReady = useCallback(() => {
    setSteps((s) => s + 1);
    setWorldDrawn(true);
  }, []);
  const onWorldFailure = useCallback(() => setViewMode('simple', false), [setViewMode]);

  useRevealAll([viewMode, route]);

  useEffect(() => {
    document.title = route === 'shop' ? 'Shop all products | MickieWorld' : homeTitle;
  }, [route]);

  const loaderDone = viewMode === 'simple' ? steps >= 1 : worldDrawn;

  return (
    <>
      <a href={route === 'shop' ? '#collection-grid' : '#shop'} className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded focus:bg-primary focus:px-4 focus:py-2 focus:text-cream">
        Skip to shop
      </a>
      {route === 'home' && <Loader steps={viewMode === 'simple' ? 3 : steps} done={loaderDone} onSimple={() => setViewMode('simple')} />}
      <Header />
      {route === 'shop' ? (
        <main id="top">
          <ProductCollection page />
        </main>
      ) : (
        <HomePage viewMode={viewMode} onWorldReady={onWorldReady} onWorldFailure={onWorldFailure} />
      )}
      <Footer />
      <CartDrawer />
      <WishlistDrawer />
      <SearchOverlay />
      <CheckoutModal />
      <ProductModal />
      <MobileMenu />
      <Toast />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productLd()) }} />
    </>
  );
}

function HomePage({ viewMode, onWorldReady, onWorldFailure }: { viewMode: 'immersive' | 'simple'; onWorldReady: () => void; onWorldFailure: () => void }) {
  return (
    <main id="top">
      {viewMode === 'immersive' ? (
        <WorldErrorBoundary onError={onWorldFailure}>
          <ImmersiveHero onWorldReady={onWorldReady} onWorldFailure={onWorldFailure} />
        </WorldErrorBoundary>
      ) : (
        <SimpleHero />
      )}
      <ShopByPet />
      <FeaturedProducts />
      <ProductCollection limit={HOME_PRODUCT_LIMIT} />
      <CategoryRows />
      <ProductShowcase />
      <PetEssentialsBuilder />
      <BrandStory />
      <Delivery />
      <Faqs />
    </main>
  );
}

const homeTitle = typeof document === 'undefined' ? 'MickieWorld' : document.title;

function productLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    itemListElement: products.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Product',
        name: p.name,
        brand: { '@type': 'Brand', name: p.brand },
        image: `https://mickieworld.com${p.images[0]}`,
        description: p.shortDescription,
        sku: p.variants[0].sku,
        offers: {
          '@type': 'AggregateOffer',
          priceCurrency: 'BDT',
          lowPrice: Math.min(...p.variants.map((v) => v.price)) / 100,
          highPrice: Math.max(...p.variants.map((v) => v.price)) / 100,
          availability: p.variants.some((v) => v.available) ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        },
      },
    })),
  };
}
