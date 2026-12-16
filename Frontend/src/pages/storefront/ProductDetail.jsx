import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import AddRounded from '@mui/icons-material/AddRounded';
import RemoveRounded from '@mui/icons-material/RemoveRounded';
import FavoriteBorderRounded from '@mui/icons-material/FavoriteBorderRounded';
import FavoriteRounded from '@mui/icons-material/FavoriteRounded';
import Rating from '../../components/product/Rating';
import ProductImage from '../../components/product/ProductImage';
import { HttpState } from '../../components/ui/states';
import Spinner from '../../components/ui/Spinner';
import { useProduct, useRecommendations } from '../../api/products';
import { useTrackRecentlyViewed } from '../../api/account';
import { useCartActions } from '../../hooks/useCartActions';
import { useWishlistToggle } from '../../hooks/useWishlistToggle';
import { selectIsAuthenticated } from '../../features/auth/authSlice';
import { formatCurrency } from '../../utils/formatters';
import { productCompareAt, productImages } from '../../utils/product';

export default function ProductDetail() {
  const { id } = useParams();
  const product = useProduct(id);
  const recs = useRecommendations(id);
  const { addToCart } = useCartActions();
  const { isWishlisted, onToggle } = useWishlistToggle();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const track = useTrackRecentlyViewed();

  const [color, setColor] = useState('');
  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);
  const [activeImage, setActiveImage] = useState(0);

  const data = product.data;

  // Record a view for signed-in shoppers.
  useEffect(() => {
    if (id && isAuthenticated) track.mutate(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isAuthenticated]);

  const colors = data?.colors?.length
    ? data.colors
    : [...new Set((data?.variants || []).map((v) => v.color).filter(Boolean))];
  const sizes = data?.sizes?.length
    ? data.sizes
    : [...new Set((data?.variants || []).map((v) => v.size).filter(Boolean))];

  const selectedVariant = useMemo(() => {
    if (!data?.variants?.length) return null;
    return (
      data.variants.find(
        (v) => (!color || v.color === color) && (!size || v.size === size)
      ) || null
    );
  }, [data, color, size]);

  const images = productImages(data || {});
  const compareAt = productCompareAt(data || {});
  const stock = selectedVariant?.stock ?? data?.stock ?? 0;
  const price = (data?.price || 0) + (selectedVariant?.priceDelta || 0);

  if (product.isLoading)
    return (
      <div className="grid min-h-[50vh] place-items-center text-brand">
        <Spinner className="h-8 w-8" />
      </div>
    );
  if (product.isError)
    return <HttpState status={product.error?.response?.status} onRetry={product.refetch} />;

  const handleAdd = () => {
    addToCart(data, {
      quantity: qty,
      selectedColor: color,
      selectedSize: size,
      variant: selectedVariant,
    });
  };

  const wishlisted = isWishlisted(data);

  return (
    <div className="space-y-12">
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          <ProductImage
            src={images[activeImage]}
            alt={data.name}
            seed={data._id}
            className="aspect-square w-full"
          />
          {images.length > 1 ? (
            <div className="mt-3 flex gap-3">
              {images.slice(0, 5).map((src, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  className={`h-16 w-16 overflow-hidden rounded-[8px] border ${
                    activeImage === i ? 'border-brand' : 'border-line'
                  }`}
                >
                  <ProductImage src={src} alt="" seed={`${data._id}-${i}`} className="h-full w-full" rounded={8} />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        {/* Info */}
        <div>
          <p className="text-[12.5px] text-ink/50">
            {data.category}
            {data.subcategory ? ` / ${data.subcategory}` : ''}
          </p>
          <h1 className="mt-1 text-3xl">{data.name}</h1>
          <div className="mt-2 flex items-center gap-2">
            <Rating value={data.rating || 0} />
            <Link to={`/product/${id}/reviews`} className="text-[13px] text-brand hover:underline">
              {data.numOfReviews || 0} reviews
            </Link>
          </div>

          <div className="mt-4 flex items-center gap-3">
            <span className="font-display text-3xl font-bold text-brand">{formatCurrency(price)}</span>
            {compareAt ? (
              <span className="text-[14px] text-ink/40 line-through">{formatCurrency(compareAt)}</span>
            ) : null}
            {stock > 0 ? (
              <span className="pill-delivered">In stock: {stock}</span>
            ) : (
              <span className="pill-failed">Out of stock</span>
            )}
          </div>

          {data.description ? (
            <p className="mt-4 text-ink/70">{data.description}</p>
          ) : null}

          {colors.length ? (
            <div className="mt-6">
              <p className="field-label">Colour{color ? `: ${color}` : ''}</p>
              <div className="flex flex-wrap gap-2">
                {colors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(color === c ? '' : c)}
                    className={`rounded-[8px] border px-3 py-1.5 text-[13px] capitalize ${
                      color === c ? 'border-brand bg-brand-soft text-brand' : 'border-line'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {sizes.length ? (
            <div className="mt-5">
              <p className="field-label">Size</p>
              <div className="flex flex-wrap gap-2">
                {sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSize(size === s ? '' : s)}
                    className={`min-w-11 rounded-[8px] border px-3 py-2 text-[13px] font-semibold uppercase ${
                      size === s ? 'border-brand bg-brand text-white' : 'border-line'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-[8px] border border-line">
              <button
                type="button"
                className="grid h-11 w-11 place-items-center text-brand"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                <RemoveRounded style={{ fontSize: 18 }} />
              </button>
              <span className="w-8 text-center font-semibold">{qty}</span>
              <button
                type="button"
                className="grid h-11 w-11 place-items-center text-brand"
                onClick={() => setQty((q) => q + 1)}
                aria-label="Increase quantity"
              >
                <AddRounded style={{ fontSize: 18 }} />
              </button>
            </div>
            <button
              type="button"
              className="btn-buy flex-1"
              onClick={handleAdd}
              disabled={stock <= 0}
            >
              Add to cart
            </button>
            <button type="button" className="btn-secondary" onClick={() => onToggle(data)}>
              {wishlisted ? (
                <FavoriteRounded className="text-alert" style={{ fontSize: 18 }} />
              ) : (
                <FavoriteBorderRounded style={{ fontSize: 18 }} />
              )}
              Save
            </button>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      {recs.data?.length ? (
        <section>
          <h2 className="mb-4 text-xl">You may also like</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {recs.data.slice(0, 4).map((rec) => (
              <Link key={rec._id} to={`/product/${rec._id}`} className="card flex items-center gap-3 p-3">
                <ProductImage src={productImages(rec)[0]} alt={rec.name} seed={rec._id} className="h-14 w-14" rounded={8} />
                <div className="min-w-0">
                  <p className="truncate text-[13px] font-semibold text-ink">{rec.name}</p>
                  <p className="font-display text-[14px] font-bold text-brand">{formatCurrency(rec.price)}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
