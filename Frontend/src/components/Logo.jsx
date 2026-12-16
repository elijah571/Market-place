import { Link } from 'react-router-dom';

/** The Kasuwa mark — the actual /public/favicon.svg file. */
export function LogoMark({ size = 30, className = '' }) {
  return (
    <img
      src="/favicon.svg"
      width={size}
      height={size}
      alt="Kasuwa"
      className={className}
      style={{ width: size, height: size }}
    />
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
