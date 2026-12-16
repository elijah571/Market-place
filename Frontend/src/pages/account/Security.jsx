import { useState } from 'react';
import { toast } from 'react-toastify';
import { useChangePassword } from '../../api/account';
import { useSignOut } from '../../hooks/useSignOut';

export default function Security() {
  const changePassword = useChangePassword();
  const signOut = useSignOut();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 8 || !/\d/.test(newPassword)) {
      setError('New password must be at least 8 characters and include a number.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    try {
      await changePassword.mutateAsync({ currentPassword, newPassword, confirmPassword });
      toast.success('Password changed');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      const msg = err?.response?.data?.message || 'Could not change your password.';
      setError(msg);
    }
  };

  return (
    <div>
      <h1 className="font-display text-2xl font-extrabold text-brand">Security</h1>

      <form onSubmit={handleSubmit} className="card mt-6 max-w-lg p-6">
        <h2 className="font-display text-lg font-bold text-ink">Change password</h2>

        {error ? (
          <div className="mt-4 rounded-lg bg-alert-soft px-4 py-3 text-[13px] text-alert">
            {error}
          </div>
        ) : null}

        <div className="mt-4 space-y-4">
          <div>
            <label className="field-label" htmlFor="currentPassword">
              Current password
            </label>
            <input
              id="currentPassword"
              type="password"
              className="field"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </div>
          <div>
            <label className="field-label" htmlFor="newPassword">
              New password
            </label>
            <input
              id="newPassword"
              type="password"
              className="field"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              autoComplete="new-password"
              required
            />
            <p className="field-hint mt-1.5">At least 8 characters with a number.</p>
          </div>
          <div>
            <label className="field-label" htmlFor="confirmPassword">
              Confirm new password
            </label>
            <input
              id="confirmPassword"
              type="password"
              className="field"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
              required
            />
          </div>
        </div>

        <button type="submit" className="btn-primary mt-6" disabled={changePassword.isPending}>
          {changePassword.isPending ? 'Changing…' : 'Change password'}
        </button>
      </form>

      <div className="card mt-6 flex max-w-lg items-center justify-between gap-4 p-6">
        <div>
          <h2 className="font-display text-lg font-bold text-ink">Log out</h2>
          <p className="mt-1 text-[12.5px] text-ink/60">Ends your session on this device.</p>
        </div>
        <button type="button" className="btn-destructive" onClick={() => signOut()}>
          Log out
        </button>
      </div>
    </div>
  );
}
