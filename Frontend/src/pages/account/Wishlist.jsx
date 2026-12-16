import { Link } from 'react-router-dom';
import { useWishlist } from '../../api/account';
import { useWishlistToggle } from '../../hooks/useWishlistToggle';
import { useCartActions } from '../../hooks/useCartActions';
import ProductCard from '../../components/product/ProductCard';
import { productId } from '../../utils/product';
import {
  EmptyState,
  HttpState,
  ProductSkeletonGrid,
} from '../../components/ui/states';

export default function Wishlist() {
  const wishlistQuery = useWishlist();
  const { isWishlisted, onToggle } = useWishlistToggle();
  const { addToCart } = useCartActions();

  const items = wishlistQuery.data || [];

  const title = (
    <h1 className="font-display text-2xl font-extrabold text-brand">
      Wishlist{' '}
      {!wishlistQuery.isLoading ? (
        <span className="text-[14px] font-semibold text-ink/50">{items.length} items</span>
      ) : null}
    </h1>
  );

  if (wishlistQuery.isLoading) {
    return (
      <div>
        {title}
        <div className="mt-6">
          <ProductSkeletonGrid />
        </div>
      </div>
    );
  }

  if (wishlistQuery.isError) {
    return (
      <div>
        {title}
        <div className="mt-6">
          <HttpState
            status={wishlistQuery.error?.response?.status}
            onRetry={wishlistQuery.refetch}
          />
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div>
        {title}
        <div className="mt-6">
          <EmptyState
            title="Your wishlist is empty"
            description="Items you save will show up here."
            action={
              <Link to="/search" className="btn-primary">
                Browse products
              </Link>
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div>
      {title}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {items.map((product) => (
          <ProductCard
            key={productId(product)}
            product={product}
            wishlisted={isWishlisted(product)}
            onToggleWishlist={onToggle}
            footer={
              <button
                type="button"
                className="btn-secondary btn-sm w-full"
                onClick={() => addToCart(product)}
              >
                Add to cart
              </button>
            }
          />
        ))}
      </div>
    </div>
  );
}
