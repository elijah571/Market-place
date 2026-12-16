import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useQueryClient } from '@tanstack/react-query';
import {
  selectIsAuthenticated,
  setAuthLoading,
  setSessionExpired,
  setUser,
} from '../../features/auth/authSlice';
import { replaceCart, selectCartItems, selectPromoCode } from '../../features/cart/cartSlice';
import { useSession } from '../../api/auth';
import { useServerCart, useSyncCart } from '../../api/cart';
import { useDebouncedValue } from '../../utils/useDebouncedValue';

/**
 * Restores the session on load, hydrates the server cart, keeps the
 * signed-in cart synced, and listens for silent-refresh failures.
 */
export default function AppBootstrap({ children }) {
  const dispatch = useDispatch();
  const qc = useQueryClient();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const items = useSelector(selectCartItems);
  const promoCode = useSelector(selectPromoCode);

  const session = useSession();
  const serverCart = useServerCart(isAuthenticated);
  const syncCart = useSyncCart();
  const hydrated = useRef(false);

  // Reflect the session result into redux.
  useEffect(() => {
    if (session.isLoading) {
      dispatch(setAuthLoading());
      return;
    }
    if (session.data) dispatch(setUser(session.data.user || null));
  }, [dispatch, session.isLoading, session.data]);

  // Hydrate the cart from the server once we know the user is signed in.
  useEffect(() => {
    if (isAuthenticated && serverCart.data && !hydrated.current) {
      dispatch(replaceCart(serverCart.data));
      hydrated.current = true;
    }
    if (!isAuthenticated) hydrated.current = false;
  }, [dispatch, isAuthenticated, serverCart.data]);

  // Debounced push of local cart changes to the server.
  const debouncedItems = useDebouncedValue(items, 700);
  useEffect(() => {
    if (!isAuthenticated || !hydrated.current) return;
    syncCart.mutate({ items: debouncedItems, promoCode });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedItems, promoCode, isAuthenticated]);

  // Surface the session-expired dialog on silent-refresh failure.
  useEffect(() => {
    const onExpired = () => {
      dispatch(setSessionExpired(true));
      dispatch(setUser(null));
      qc.clear();
    };
    window.addEventListener('kasuwa:session-expired', onExpired);
    return () => window.removeEventListener('kasuwa:session-expired', onExpired);
  }, [dispatch, qc]);

  return children;
}
