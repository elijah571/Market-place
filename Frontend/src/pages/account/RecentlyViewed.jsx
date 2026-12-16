import { useRecentlyViewed } from '../../api/account';
import { useWishlistToggle } from '../../hooks/useWishlistToggle';
import ProductCard from '../../components/product/ProductCard';
import { productId } from '../../utils/product';
import { formatDate } from '../../utils/formatters';
import {
  EmptyState,
  HttpState,
  ProductSkeletonGrid,
} from '../../components/ui/states';

const startOfDay = (d) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x.getTime();
};

const groupLabel = (viewedAt) => {
  if (!viewedAt) return 'Earlier';
  const today = startOfDay(new Date());
  const day = startOfDay(viewedAt);
  if (day === today) return 'Today';
  if (day === today - 86400000) return 'Yesterday';
  return formatDate(viewedAt);
};

export default function RecentlyViewed() {
  const query = useRecentlyViewed();
  const { isWishlisted, onToggle } = useWishlistToggle();

  const items = query.data || [];

  const groups = [];
  const index = new Map();
  items.forEach((product) => {
    const label = groupLabel(product.viewedAt);
    if (!index.has(label)) {
      index.set(label, { label, items: [] });
      groups.push(index.get(label));
    }
    index.get(label).items.push(product);
  });

  return (
    <div>
      <h1 className="font-display text-2xl font-extrabold text-brand">Recently viewed</h1>

      <div className="mt-6">
        {query.isLoading ? (
          <ProductSkeletonGrid />
        ) : query.isError ? (
          <HttpState status={query.error?.response?.status} onRetry={query.refetch} />
        ) : items.length === 0 ? (
          <EmptyState
            title="Nothing here yet"
            description="Products you view will appear here for quick access."
          />
        ) : (
          <div className="space-y-8">
            {groups.map((group) => (
              <section key={group.label}>
                <h2 className="mb-4 font-display text-base font-bold text-ink">{group.label}</h2>
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
                  {group.items.map((product) => (
                    <ProductCard
                      key={productId(product)}
                      product={product}
                      wishlisted={isWishlisted(product)}
                      onToggleWishlist={onToggle}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
