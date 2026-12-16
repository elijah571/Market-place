import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import VisibilityRounded from '@mui/icons-material/VisibilityRounded';
import VisibilityOffRounded from '@mui/icons-material/VisibilityOffRounded';
import { useResetPassword } from '../../api/auth';

/** Returns 0 (none) .. 3 (strong). */
const scorePassword = (value) => {
  if (!value) return 0;
  let score = 0;
  if (value.length >= 8) score += 1;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
  if (/\d/.test(value) && /[^A-Za-z0-9]/.test(value)) score += 1;
  if (value.length >= 12 && score >= 2) score = 3;
  return Math.min(score, 3);
};

const METER = {
  0: { label: '', width: 'w-0', color: 'bg-line' },
  1: { label: 'Weak password', width: 'w-1/3', color: 'bg-alert' },
  2: { label: 'Medium password', width: 'w-2/3', color: 'bg-marigold' },
  3: { label: 'Strong password', width: 'w-full', color: 'bg-leaf' },
};

export default function SetNewPassword() {
  const navigate = useNavigate();
  const { userId } = useParams();
  const [searchParams] = useSearchParams();
  const resetToken = searchParams.get('token') || searchParams.get('resetToken') || '';

  const resetPassword = useResetPassword();

  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const strength = useMemo(() => scorePassword(newPassword), [newPassword]);
  const meter = METER[strength];

  const mismatch = confirm.length > 0 && newPassword !== confirm;
  const valid =
    newPassword.length >= 8 && newPassword === confirm && Boolean(userId) && Boolean(resetToken);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!valid) return;
    try {
      await resetPassword.mutateAsync({ userId, resetToken, newPassword });
      toast.success('Password saved. Log in with your new password.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not save your new password.');
    }
  };

  return (
    <div>
      <h1 className="font-display text-3xl font-extrabold text-brand">Choose a new password</h1>
      <p className="mt-2 text-[14px] text-ink/60">Make it something only you would guess.</p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <div>
          <label className="field-label" htmlFor="newPassword">
            New password
          </label>
          <div className="relative">
            <input
              id="newPassword"
              type={showPassword ? 'text' : 'password'}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="field pr-11"
              placeholder="••••••••"
              autoComplete="new-password"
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
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-mist">
            <div
              className={`h-full rounded-full transition-all ${meter.width} ${meter.color}`}
            />
          </div>
          {newPassword && (
            <p
              className={`mt-1 text-[12.5px] ${
                strength === 3 ? 'text-leaf' : 'text-ink/60'
              }`}
            >
              {meter.label}
            </p>
          )}
        </div>

        <div>
          <label className="field-label" htmlFor="confirm">
            Confirm password
          </label>
          <input
            id="confirm"
            type={showPassword ? 'text' : 'password'}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className={`field ${mismatch ? 'field-error' : ''}`}
            placeholder="••••••••"
            autoComplete="new-password"
          />
          {mismatch && <p className="field-error-text">The two passwords do not match yet.</p>}
        </div>

        <button
          type="submit"
          className="btn-primary w-full"
          disabled={!valid || resetPassword.isPending}
        >
          {resetPassword.isPending ? 'Saving…' : 'Save password'}
        </button>
      </form>

      <p className="mt-6 text-center text-[12.5px] text-ink/50">
        Link expired? Request a new one from{' '}
        <Link to="/forgot-password" className="font-semibold text-brand hover:underline">
          Forgot password
        </Link>
        .
      </p>
    </div>
  );
}
