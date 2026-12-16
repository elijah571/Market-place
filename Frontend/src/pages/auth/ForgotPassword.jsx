import { useState } from 'react';
import { Link } from 'react-router-dom';
import CheckCircleRounded from '@mui/icons-material/CheckCircleRounded';
import { useResetTokenRequest } from '../../api/auth';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPassword() {
  const resetRequest = useResetTokenRequest();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!EMAIL_RE.test(email)) {
      setError('Enter a full email address, like ada@example.com.');
      return;
    }
    setError('');
    try {
      await resetRequest.mutateAsync({ email: email.trim() });
    } catch {
      /* confirmation reads the same whether or not the email exists */
    } finally {
      setSent(true);
    }
  };

  return (
    <div>
      <h1 className="font-display text-3xl font-extrabold text-brand">Reset your password</h1>
      <p className="mt-2 text-[14px] text-ink/60">We will email you a reset link.</p>

      {sent && (
        <div className="mt-6 flex items-start gap-3 rounded-xl bg-leaf-soft px-4 py-3 text-[14px] text-leaf">
          <CheckCircleRounded fontSize="small" className="mt-0.5 shrink-0" />
          <span>Check your inbox — If an account uses that email, a link is on its way.</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-8 space-y-4" noValidate>
        <div>
          <label className="field-label" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`field ${error ? 'field-error' : ''}`}
            placeholder="ada@example.com"
            autoComplete="email"
          />
          {error && <p className="field-error-text">{error}</p>}
        </div>

        <button type="submit" className="btn-primary w-full" disabled={resetRequest.isPending}>
          {resetRequest.isPending ? 'Sending…' : 'Send reset link'}
        </button>
      </form>

      <p className="mt-6 text-center text-[14px] text-ink/60">
        <Link to="/login" className="font-semibold text-brand hover:underline">
          Back to log in
        </Link>
      </p>
    </div>
  );
}
