import { useDispatch } from 'react-redux';
import { toast } from 'react-toastify';
import { addItem, updateQuantity, removeItem, setPromoCode } from '../features/cart/cartSlice';
import { productId, productImageUrl } from '../utils/product';

/** Dispatch helpers for cart mutations (works for guest and signed-in users). */
export function useCartActions() {
  const dispatch = useDispatch();

  const addToCart = (product, opts = {}) => {
    const variant = opts.variant || null;
    dispatch(
      addItem({
        product: productId(product),
        name: product.name,
        price: (product.price || 0) + (variant?.priceDelta || 0),
        image: productImageUrl(product),
        quantity: opts.quantity || 1,
        selectedColor: opts.selectedColor || variant?.color || '',
        selectedSize: opts.selectedSize || variant?.size || '',
        variantId: variant?._id || opts.variantId || null,
        availableStock: variant?.stock ?? product.stock,
      })
    );
    toast.success('Added to cart');
  };

  const setQuantity = (key, quantity) => dispatch(updateQuantity({ key, quantity }));
  const remove = (key) => dispatch(removeItem(key));
  const applyPromo = (code) => dispatch(setPromoCode(code));

  return { addToCart, setQuantity, remove, applyPromo };
}
