import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useQueryClient } from '@tanstack/react-query';
import VisibilityRounded from '@mui/icons-material/VisibilityRounded';
import VisibilityOffRounded from '@mui/icons-material/VisibilityOffRounded';
import { useLogin } from '../../api/auth';
import { useMergeCart } from '../../api/cart';
import { setUser, selectIsAuthenticated, selectIsAdmin } from '../../features/auth/authSlice';
import {
  selectCartItems,
  selectPromoCode,
  replaceCart,
} from '../../features/cart/cartSlice';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const qc = useQueryClient();

  const login = useLogin();
  const mergeCart = useMergeCart();

  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isAdmin = useSelector(selectIsAdmin);
  const cartItems = useSelector(selectCartItems);
  const promoCode = useSelector(selectPromoCode);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const from = location.state?.from || '';

  // Send each role to the right place: admins manage the app, shoppers browse.
  const destinationFor = (user) => {
    if (user?.role === 'admin') return from && from.startsWith('/admin') ? from : '/admin';
    return from || '/';
  };

  useEffect(() => {
    if (isAuthenticated) navigate(isAdmin ? '/admin' : '/', { replace: true });
  }, [isAuthenticated, isAdmin, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = await login.mutateAsync({ email: email.trim(), password });
      dispatch(setUser(data.user));

      try {
        const merged = await mergeCart.mutateAsync({ items: cartItems, promoCode });
        if (merged) dispatch(replaceCart(merged));
      } catch {
        /* merge failures should not block sign-in */
      }

      qc.invalidateQueries();
      navigate(destinationFor(data.user), { replace: true });
    } catch {
      /* server error surfaced via login.error below */
    }
  };

  const serverError = login.isError
    ? login.error?.response?.data?.message || 'We could not log you in. Check your details.'
    : '';

  return (
    <div>
      <h1 className="font-display text-3xl font-extrabold text-brand">Log in</h1>
      <p className="mt-2 text-[14px] text-ink/60">Welcome back to Kasuwa.</p>

      {serverError && (
        <div className="mt-6 rounded-lg bg-alert-soft px-4 py-3 text-[14px] text-alert">
          {serverError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <div>
          <label className="field-label" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`field ${serverError ? 'field-error' : ''}`}
            placeholder="ada@example.com"
            autoComplete="email"
            required
          />
        </div>

        <div>
          <label className="field-label" htmlFor="password">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`field pr-11 ${serverError ? 'field-error' : ''}`}
              placeholder="••••••••"
              autoComplete="current-password"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute inset-y-0 right-0 grid w-11 place-items-center text-ink/50 hover:text-brand"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? (
                <VisibilityOffRounded fontSize="small" />
              ) : (
                <VisibilityRounded fontSize="small" />
              )}
            </button>
          </div>
          <div className="mt-2 text-right">
            <Link
              to="/forgot-password"
              className="text-[12.5px] font-semibold text-brand hover:underline"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        <button type="submit" className="btn-primary w-full" disabled={login.isPending}>
          {login.isPending ? 'Logging in…' : 'Log in'}
        </button>
      </form>

      <p className="mt-6 text-center text-[14px] text-ink/60">
        New to Kasuwa?{' '}
        <Link to="/signup" className="font-semibold text-brand hover:underline">
          Create account
        </Link>
      </p>
    </div>
  );
}
