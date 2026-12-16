import { Link } from 'react-router-dom';

/** The Kasuwa mark (matches /public/favicon.svg) + wordmark. */
export function LogoMark({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" aria-hidden>
      <rect width="26" height="26" rx="7" fill="#F4AC0C" />
      <circle cx="13" cy="13" r="7" fill="none" stroke="#232A68" strokeWidth="3" />
      <circle cx="13" cy="13" r="2" fill="#232A68" />
    </svg>
  );
}

export default function Logo({ to = '/', light = false, size = 30, className = '' }) {
  return (
    <Link to={to} className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark size={size} />
      <span
        className={`font-display text-xl font-extrabold ${light ? 'text-white' : 'text-brand'}`}
      >
        Kasuwa
      </span>
    </Link>
  );
}
