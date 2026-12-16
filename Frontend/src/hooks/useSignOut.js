import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-toastify';
import { useLogout } from '../api/auth';
import { setUser } from '../features/auth/authSlice';
import { clearCart } from '../features/cart/cartSlice';

export function useSignOut() {
  const logout = useLogout();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const qc = useQueryClient();

  return async () => {
    await logout.mutateAsync().catch(() => {});
    dispatch(setUser(null));
    dispatch(clearCart());
    qc.clear();
    toast.success('Signed out');
    navigate('/');
  };
}
