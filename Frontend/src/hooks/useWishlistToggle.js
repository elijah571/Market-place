import { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import { selectIsAuthenticated } from '../features/auth/authSlice';
import { useWishlist, useToggleWishlist } from '../api/account';
import { productId } from '../utils/product';

/** Shared wishlist state + toggle used by product cards and detail pages. */
export function useWishlistToggle() {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const navigate = useNavigate();
  const { data: wishlist = [] } = useWishlist({ enabled: isAuthenticated });
  const toggle = useToggleWishlist();

  const ids = useMemo(
    () => new Set(wishlist.map((p) => productId(p))),
    [wishlist]
  );

  const isWishlisted = (product) => ids.has(productId(product));

  const onToggle = (product) => {
    if (!isAuthenticated) {
      toast.info('Log in to save items to your wishlist.');
      navigate('/login');
      return;
    }
    const wasSaved = isWishlisted(product);
    toggle.mutate(productId(product), {
      onSuccess: () => toast.success(wasSaved ? 'Removed from wishlist' : 'Saved to wishlist'),
      onError: () => toast.error('Could not update your wishlist.'),
    });
  };

  return { isWishlisted, onToggle, isAuthenticated };
}
