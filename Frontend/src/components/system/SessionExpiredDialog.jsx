import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { useQueryClient } from '@tanstack/react-query';
import {
  selectSessionExpired,
  selectUser,
  setSessionExpired,
  setUser,
} from '../../features/auth/authSlice';
import { useLogin, useLogout } from '../../api/auth';

/** Appears only when a silent token refresh fails (page 18). */
export default function SessionExpiredDialog() {
  const open = useSelector(selectSessionExpired);
  const user = useSelector(selectUser);
  const dispatch = useDispatch();
  const qc = useQueryClient();
  const login = useLogin();
  const logout = useLogout();
  const [password, setPassword] = useState('');

  if (!open) return null;

  const email = user?.email || '';

  const submit = async (e) => {
    e.preventDefault();
    try {
      const data = await login.mutateAsync({ email, password });
      dispatch(setUser(data.user));
      dispatch(setSessionExpired(false));
      qc.invalidateQueries();
      setPassword('');
    } catch {
      toast.error('Could not log you back in. Check your password.');
    }
  };

  const signOut = async () => {
    await logout.mutateAsync();
    dispatch(setUser(null));
    dispatch(setSessionExpired(false));
    qc.clear();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-ink/40" aria-hidden />
      <div role="dialog" aria-modal="true" className="card relative w-full max-w-sm p-6 shadow-xl">
        <h3 className="text-lg">Please log in again</h3>
        <p className="mt-1 text-ink/60">Your session ended. Your cart is saved.</p>
        <form onSubmit={submit} className="mt-4 space-y-3">
          <div>
            <label className="field-label">Email</label>
            <input className="field" value={email} readOnly />
          </div>
          <div>
            <label className="field-label">Password</label>
            <input
              type="password"
              className="field"
              value={password}
              autoFocus
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button type="submit" className="btn-primary w-full" disabled={login.isPending}>
            Log in
          </button>
          <button type="button" className="btn-secondary w-full" onClick={signOut}>
            Log out
          </button>
        </form>
      </div>
    </div>
  );
}
