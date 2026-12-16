import { Link } from 'react-router-dom';
import { LogoMark } from '../../components/Logo';
import ProductCard from '../../components/product/ProductCard';
import { ProductSkeletonGrid, HttpState } from '../../components/ui/states';
import { useHomeProducts } from '../../api/products';
import { usePromotions } from '../../api/promotions';
import { useWishlistToggle } from '../../hooks/useWishlistToggle';

function Hero({ promo }) {
  return (
    <section className="overflow-hidden rounded-[16px] bg-brand text-white">
      <div className="grid items-center gap-6 p-7 md:grid-cols-2 md:p-10">
        <div>
          <h1 className="font-display text-4xl font-extrabold leading-tight text-white md:text-5xl">
            December market is open
          </h1>
          <p className="mt-3 max-w-md text-white/75">
            Fabric, home goods and everyday gear from sellers we have checked.
            {promo
              ? ` Use code ${promo.code} ${
                  promo.description ? `— ${promo.description}` : 'for a discount on qualifying orders.'
                }`
              : ''}
          </p>
          <Link to="/search" className="btn-buy mt-6">
            Shop the market
          </Link>
        </div>
        <div className="hidden justify-end gap-4 md:flex">
          <div className="grid h-44 w-44 place-items-center rounded-[16px] bg-marigold">
            <div className="grid grid-cols-3 gap-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <span
                  key={i}
                  className="grid h-10 w-10 place-items-center rounded-full border-[3px] border-brand"
                >
                  <span className="h-2.5 w-2.5 rounded-full bg-brand" />
                </span>
              ))}
            </div>
          </div>
          <div className="grid h-44 w-36 place-items-center rounded-[16px] bg-white/95">
            <LogoMark size={56} />
          </div>
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  const home = useHomeProducts();
  const promotions = usePromotions();
  const { isWishlisted, onToggle } = useWishlistToggle();

  const promo = promotions.data?.[0];
  const categories = home.data?.meta?.categories || [];
  const popular = home.data?.mostViewed || [];
  const topRated = home.data?.topRated || [];

  return (
    <div className="space-y-8">
      <Hero promo={promo} />

      {categories.length ? (
        <div className="flex flex-wrap gap-2">
          {categories.slice(0, 7).map((cat) => (
            <Link
              key={cat.label}
              to={`/search?category=${encodeURIComponent(cat.label)}`}
              className="btn-secondary btn-sm"
            >
              {cat.label}
            </Link>
          ))}
        </div>
      ) : null}

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl">Popular this week</h2>
          <Link to="/search" className="text-[13px] font-semibold text-brand hover:underline">
            See all products
          </Link>
        </div>
        {home.isLoading ? (
          <ProductSkeletonGrid count={5} />
        ) : home.isError ? (
          <HttpState status={home.error?.response?.status} onRetry={home.refetch} />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {popular.slice(0, 5).map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                wishlisted={isWishlisted(product)}
                onToggleWishlist={onToggle}
              />
            ))}
          </div>
        )}
      </section>

      {topRated.length ? (
        <section>
          <h2 className="mb-4 text-xl">Top rated</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {topRated.slice(0, 5).map((product) => (
              <ProductCard
                key={product._id}
                product={product}
                wishlisted={isWishlisted(product)}
                onToggleWishlist={onToggle}
              />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
