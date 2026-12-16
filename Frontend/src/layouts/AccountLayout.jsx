import { NavLink, Outlet, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import SpaceDashboardRounded from '@mui/icons-material/SpaceDashboardRounded';
import StorefrontHeader from '../components/layout/StorefrontHeader';
import MobileTabBar from '../components/layout/MobileTabBar';
import { selectIsAdmin } from '../features/auth/authSlice';
import { useSignOut } from '../hooks/useSignOut';

const links = [
  { to: '/account/profile', label: 'Profile' },
  { to: '/account/security', label: 'Security' },
  { to: '/account/addresses', label: 'Addresses' },
  { to: '/account/wishlist', label: 'Wishlist' },
  { to: '/account/recently-viewed', label: 'Recently viewed' },
  { to: '/account/orders', label: 'Orders' },
  { to: '/account/transactions', label: 'Transactions' },
];

export default function AccountLayout() {
  const signOut = useSignOut();
  const isAdmin = useSelector(selectIsAdmin);

  return (
    <div className="flex min-h-screen flex-col">
      <StorefrontHeader />
      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-8 px-4 pb-24 pt-6 sm:px-6 md:pb-10">
        <aside className="hidden w-52 shrink-0 md:block">
          <nav className="sticky top-20 space-y-1">
            {isAdmin ? (
              <Link
                to="/admin"
                className="mb-2 flex items-center gap-2 rounded-[8px] bg-brand px-3 py-2 text-[14px] font-semibold text-white hover:bg-brand/90"
              >
                <SpaceDashboardRounded style={{ fontSize: 18 }} />
                Admin dashboard
              </Link>
            ) : null}
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `block rounded-[8px] px-3 py-2 text-[14px] font-semibold ${
                    isActive ? 'bg-brand-soft text-brand' : 'text-ink/70 hover:bg-mist'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
            <button
              type="button"
              onClick={signOut}
              className="mt-2 block w-full rounded-[8px] px-3 py-2 text-left text-[14px] font-semibold text-alert hover:bg-alert-soft"
            >
              Log out
            </button>
          </nav>
        </aside>
        <main className="min-w-0 flex-1">
          {/* Mobile section switcher */}
          <div className="mb-4 flex gap-2 overflow-x-auto md:hidden">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-full px-3 py-1.5 text-[12.5px] font-semibold ${
                    isActive ? 'bg-brand text-white' : 'bg-white text-ink/70'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>
          <Outlet />
        </main>
      </div>
      <MobileTabBar />
    </div>
  );
}
