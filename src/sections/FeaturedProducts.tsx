import { products } from '../data/products';
import { ProductCard } from '../components/products/ProductCard';

export function FeaturedProducts() {
  const featured = products.filter((p) => p.featured).slice(0, 10);
  return (
    <section aria-labelledby="featured-title" className="pb-20">
      <div className="wrap">
        <div className="reveal mb-8 text-center">
          <p className="marker text-secondary">The MickieWorld collection</p>
          <h2 id="featured-title" className="display mt-3 text-[clamp(1.9rem,4.5vw,3rem)]">
            Their everyday favorites.
          </h2>
          <p className="editorial mt-2 text-xl">Little things. A lot of love.</p>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 md:gap-4">
          {featured.map((p, i) => (
            <ProductCard key={p.id} product={p} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
