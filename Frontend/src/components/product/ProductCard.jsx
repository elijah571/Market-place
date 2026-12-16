import { Link } from 'react-router-dom';
import FavoriteRounded from '@mui/icons-material/FavoriteRounded';
import FavoriteBorderRounded from '@mui/icons-material/FavoriteBorderRounded';
import Rating from './Rating';
import ProductImage from './ProductImage';
import { productCompareAt, productId, productImageUrl } from '../../utils/product';
import { formatCurrency } from '../../utils/formatters';

export default function ProductCard({ product, wishlisted = false, onToggleWishlist, footer }) {
  const id = productId(product);
  const compareAt = productCompareAt(product);

  return (
    <div className="group flex flex-col">
      <div className="relative">
        <Link to={`/product/${id}`} aria-label={product.name}>
          <ProductImage
            src={productImageUrl(product)}
            alt={product.name}
            seed={id}
            className="aspect-square w-full"
          />
        </Link>
        {onToggleWishlist ? (
          <button
            type="button"
            onClick={() => onToggleWishlist(product)}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            className="absolute right-2.5 top-2.5 grid h-8 w-8 place-items-center rounded-full bg-white/90 text-brand shadow-sm transition hover:bg-white"
          >
            {wishlisted ? (
              <FavoriteRounded className="text-alert" style={{ fontSize: 18 }} />
            ) : (
              <FavoriteBorderRounded style={{ fontSize: 18 }} />
            )}
          </button>
        ) : null}
      </div>

      <div className="mt-2.5 flex flex-1 flex-col">
        <Link
          to={`/product/${id}`}
          className="line-clamp-2 text-[14px] font-semibold text-ink hover:text-brand"
        >
          {product.name}
        </Link>
        <div className="mt-1">
          <Rating value={product.rating || 0} size={15} />
        </div>
        <div className="mt-1 flex items-baseline gap-2">
          <span className="font-display text-[15px] font-bold text-brand">
            {formatCurrency(product.price)}
          </span>
          {compareAt ? (
            <span className="text-[12.5px] text-ink/40 line-through">
              {formatCurrency(compareAt)}
            </span>
          ) : null}
        </div>
        {footer ? <div className="mt-2.5">{footer}</div> : null}
      </div>
    </div>
  );
}
