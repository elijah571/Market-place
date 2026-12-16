import { Link, Outlet } from 'react-router-dom';
import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded';
import { LogoMark } from '../components/Logo';

/** Split-screen wrapper for every sign-in flow (pages 13–17). */
export default function AuthShell() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel */}
      <div className="relative hidden flex-col justify-between bg-brand p-10 text-white lg:flex">
        <Link to="/" className="flex items-center gap-2">
          <LogoMark size={30} />
          <span className="font-display text-xl font-extrabold">Kasuwa</span>
        </Link>
        <div className="mx-auto w-full max-w-md">
          <div className="mb-10 grid aspect-square w-full max-w-sm place-items-center rounded-[20px] bg-marigold">
            <div className="grid grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <span
                  key={i}
                  className="grid h-14 w-14 place-items-center rounded-full border-4 border-brand"
                >
                  <span className="h-3 w-3 rounded-full bg-brand" />
                </span>
              ))}
            </div>
          </div>
          <h1 className="font-display text-4xl font-extrabold leading-tight text-white">
            Your market, saved for you
          </h1>
          <p className="mt-3 text-white/70">
            Keep your cart, wishlist and orders on any device.
          </p>
        </div>
        <p className="text-[12.5px] text-white/50">
          Secure sign-in with protected session cookies
        </p>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center bg-white px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-6 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2 lg:hidden">
              <LogoMark size={28} />
              <span className="font-display text-lg font-extrabold text-brand">Kasuwa</span>
            </Link>
            <Link
              to="/"
              className="ml-auto inline-flex items-center gap-1 text-[13px] font-semibold text-ink/60 hover:text-brand"
            >
              <ArrowBackRounded style={{ fontSize: 16 }} />
              Back to home
            </Link>
          </div>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
