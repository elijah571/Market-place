import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useVerifyAccount } from '../../api/auth';

const LENGTH = 6;

export default function VerifyAccount() {
  const navigate = useNavigate();
  const verify = useVerifyAccount();
  const inputsRef = useRef([]);
  const [digits, setDigits] = useState(Array(LENGTH).fill(''));

  const code = digits.join('');

  const focusAt = (index) => {
    const el = inputsRef.current[index];
    if (el) el.focus();
  };

  const handleChange = (index, value) => {
    const char = value.replace(/\D/g, '').slice(-1);
    setDigits((prev) => {
      const next = [...prev];
      next[index] = char;
      return next;
    });
    if (char && index < LENGTH - 1) focusAt(index + 1);
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      focusAt(index - 1);
    }
  };

  const handlePaste = (e) => {
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, LENGTH);
    if (!text) return;
    e.preventDefault();
    const next = Array(LENGTH).fill('');
    text.split('').forEach((c, i) => {
      next[i] = c;
    });
    setDigits(next);
    focusAt(Math.min(text.length, LENGTH - 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (code.length !== LENGTH) {
      toast.error('Enter all six digits.');
      return;
    }
    try {
      await verify.mutateAsync({ verificationToken: code });
      toast.success('Email verified. You can log in now.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'That code did not work.');
    }
  };

  return (
    <div>
      <h1 className="font-display text-3xl font-extrabold text-brand">Check your email</h1>
      <p className="mt-2 text-[14px] text-ink/60">
        Enter the six-digit code we sent to your email.
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-6">
        <div className="flex justify-between gap-2" onPaste={handlePaste}>
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(el) => (inputsRef.current[index] = el)}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              className="field h-14 w-full text-center text-2xl font-semibold"
              aria-label={`Digit ${index + 1}`}
            />
          ))}
        </div>

        <button
          type="submit"
          className="btn-primary w-full"
          disabled={verify.isPending || code.length !== LENGTH}
        >
          {verify.isPending ? 'Verifying…' : 'Verify account'}
        </button>
      </form>

      <p className="mt-6 text-center text-[14px] text-ink/60">
        Wrong email?{' '}
        <Link to="/signup" className="font-semibold text-brand hover:underline">
          Start again
        </Link>
      </p>
    </div>
  );
}
