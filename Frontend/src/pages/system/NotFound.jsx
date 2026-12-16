import { Link } from 'react-router-dom';
import Logo from '../../components/Logo';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-mist px-4 text-center">
      <Logo />
      <div>
        <p className="font-display text-6xl font-extrabold text-brand">404</p>
        <h1 className="mt-2 text-xl">Page not found</h1>
        <p className="mt-1 text-ink/60">The page you are looking for may have been moved or removed.</p>
      </div>
      <Link to="/" className="btn-primary">
        Go to shop
      </Link>
    </div>
  );
}
