import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import AddRounded from '@mui/icons-material/AddRounded';
import RemoveRounded from '@mui/icons-material/RemoveRounded';
import ProductImage from '../../components/product/ProductImage';
import { EmptyState } from '../../components/ui/states';
import { useCartActions } from '../../hooks/useCartActions';
import { useWishlistToggle } from '../../hooks/useWishlistToggle';
import {
  selectCartItems,
  selectPromoCode,
  selectCartSubtotal,
  cartLineKey,
} from '../../features/cart/cartSlice';
import { useValidatePromo } from '../../api/promotions';
import { formatCurrency } from '../../utils/formatters';

export default function Cart() {
  const navigate = useNavigate();
  const items = useSelector(selectCartItems);
  const subtotal = useSelector(selectCartSubtotal);
  const storedPromo = useSelector(selectPromoCode);
  const { setQuantity, remove, applyPromo } = useCartActions();
  const { onToggle } = useWishlistToggle();
  const validatePromo = useValidatePromo();

  const [code, setCode] = useState(storedPromo || '');
  const [discount, setDiscount] = useState(0);
  const [promoMsg, setPromoMsg] = useState('');

  const shipping = subtotal > 0 ? 0 : 0; // finalised server-side at checkout
  const total = Math.max(0, subtotal - discount) + shipping;

  // Re-validate a stored promo when the subtotal changes.
  useEffect(() => {
    if (!storedPromo || subtotal <= 0) return;
    validatePromo.mutate(
      { promoCode: storedPromo, subtotal, shippingPrice: shipping },
      {
        onSuccess: (data) => setDiscount(data?.discountAmount || 0),
        onError: () => setDiscount(0),
      }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotal, storedPromo]);

  if (!items.length) {
    return (
      <EmptyState
        title="Your cart is empty"
        description="Items you add will show up here."
        action={
          <Link to="/search" className="btn-primary">
            Browse products
          </Link>
        }
      />
    );
  }

  const apply = () => {
    if (!code.trim()) return;
    validatePromo.mutate(
      { promoCode: code.trim().toUpperCase(), subtotal, shippingPrice: shipping },
      {
        onSuccess: (data) => {
          setDiscount(data?.discountAmount || 0);
          applyPromo(code.trim().toUpperCase());
          setPromoMsg(`${data.code} applied. You save ${formatCurrency(data.discountAmount || 0)}.`);
          toast.success('Promo applied');
        },
        onError: (err) => {
          setDiscount(0);
          setPromoMsg(err.response?.data?.message || 'Promo code is invalid or inactive.');
        },
      }
    );
  };

  const moveToWishlist = (item) => {
    onToggle({ _id: item.product, name: item.name });
    remove(cartLineKey(item));
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl">Your cart</h1>
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        {/* Items */}
        <div className="space-y-4">
          {items.map((item) => {
            const key = cartLineKey(item);
            return (
              <div key={key} className="card flex gap-4 p-4">
                <ProductImage src={item.image} alt={item.name} seed={item.product} className="h-20 w-20 shrink-0" rounded={8} />
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-ink">{item.name}</p>
                      <p className="text-[12.5px] text-ink/50">
                        {[item.selectedColor, item.selectedSize].filter(Boolean).join(', ')}
                      </p>
                    </div>
                    <p className="font-display font-bold text-brand">
                      {formatCurrency(item.price * item.quantity)}
                    </p>
                  </div>
                  <div className="mt-auto flex items-center gap-4 pt-3">
                    <div className="flex items-center rounded-[8px] border border-line">
                      <button
                        type="button"
                        className="grid h-8 w-8 place-items-center text-brand"
                        onClick={() => setQuantity(key, item.quantity - 1)}
                        aria-label="Decrease"
                      >
                        <RemoveRounded style={{ fontSize: 16 }} />
                      </button>
                      <span className="w-7 text-center text-[13px] font-semibold">{item.quantity}</span>
                      <button
                        type="button"
                        className="grid h-8 w-8 place-items-center text-brand"
                        onClick={() => setQuantity(key, item.quantity + 1)}
                        aria-label="Increase"
                      >
                        <AddRounded style={{ fontSize: 16 }} />
                      </button>
                    </div>
                    <button
                      type="button"
                      className="text-[12.5px] font-semibold text-ink/60 hover:text-alert"
                      onClick={() => remove(key)}
                    >
                      Remove
                    </button>
                    <button
                      type="button"
                      className="text-[12.5px] font-semibold text-ink/60 hover:text-brand"
                      onClick={() => moveToWishlist(item)}
                    >
                      Move to wishlist
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <aside className="card h-fit p-5 lg:sticky lg:top-20">
          <h2 className="text-lg">Order summary</h2>
          <dl className="mt-4 space-y-2 text-[14px]">
            <div className="flex justify-between">
              <dt className="text-ink/60">Subtotal ({items.length} items)</dt>
              <dd className="font-semibold">{formatCurrency(subtotal)}</dd>
            </div>
            {discount > 0 ? (
              <div className="flex justify-between text-leaf">
                <dt>Discount</dt>
                <dd className="font-semibold">−{formatCurrency(discount)}</dd>
              </div>
            ) : null}
            <div className="flex justify-between">
              <dt className="text-ink/60">Delivery</dt>
              <dd className="font-semibold">{shipping ? formatCurrency(shipping) : 'Free'}</dd>
            </div>
          </dl>
          <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
            <span className="text-lg font-bold text-ink">Total</span>
            <span className="font-display text-xl font-bold text-brand">{formatCurrency(total)}</span>
          </div>

          <div className="mt-4 flex gap-2">
            <input
              className="field"
              placeholder="Promo code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            <button type="button" className="btn-secondary" onClick={apply} disabled={validatePromo.isPending}>
              Apply
            </button>
          </div>
          {promoMsg ? (
            <p className={`field-hint ${discount > 0 ? 'text-leaf' : 'text-alert'}`}>{promoMsg}</p>
          ) : null}

          <button type="button" className="btn-buy mt-4 w-full" onClick={() => navigate('/checkout')}>
            Go to checkout
          </button>
        </aside>
      </div>
    </div>
  );
}
