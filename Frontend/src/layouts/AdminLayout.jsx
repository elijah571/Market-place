import { useState } from 'react';
import { NavLink, Outlet, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import MenuRounded from '@mui/icons-material/MenuRounded';
import StorefrontRounded from '@mui/icons-material/StorefrontRounded';
import { LogoMark } from '../components/Logo';
import { selectUser } from '../features/auth/authSlice';
import { useSignOut } from '../hooks/useSignOut';

const links = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/products', label: 'Products' },
  { to: '/admin/orders', label: 'Orders' },
  { to: '/admin/abandoned-carts', label: 'Abandoned carts' },
  { to: '/admin/users', label: 'Users' },
  { to: '/admin/system-status', label: 'System status' },
];

function SidebarContent({ user, onSignOut }) {
  return (
    <div className="flex h-full flex-col bg-brand text-white">
      <div className="flex items-center gap-2 px-5 py-5">
        <LogoMark size={28} />
        <span className="font-display text-xl font-extrabold">Kasuwa</span>
      </div>
      <nav className="flex-1 space-y-1 px-3">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            className={({ isActive }) =>
              `block rounded-[8px] px-3 py-2 text-[14px] font-semibold transition-colors ${
                isActive ? 'bg-white text-brand' : 'text-white/75 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            {link.label}
          </NavLink>
        ))}
      </nav>
      <div className="px-3 pb-2">
        <Link
          to="/"
          className="flex items-center gap-2 rounded-[8px] px-3 py-2 text-[14px] font-semibold text-white/75 hover:bg-white/10 hover:text-white"
        >
          <StorefrontRounded style={{ fontSize: 18 }} />
          Back to store
        </Link>
      </div>
      <div className="border-t border-white/10 px-5 py-4 text-[12.5px]">
        <p className="font-semibold">{user?.name || 'Admin'} · Admin</p>
        <button type="button" onClick={onSignOut} className="mt-1 text-white/60 hover:text-white">
          Log out
        </button>
      </div>
    </div>
  );
}

export default function AdminLayout() {
  const user = useSelector(selectUser);
  const signOut = useSignOut();
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-mist">
      <aside className="hidden w-60 shrink-0 md:block">
        <div className="fixed h-screen w-60">
          <SidebarContent user={user} onSignOut={signOut} />
        </div>
      </aside>

      {/* Mobile drawer */}
      {open ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-60" onClick={() => setOpen(false)}>
            <SidebarContent user={user} onSignOut={signOut} />
          </div>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-3 border-b border-line bg-white px-4 py-3 md:hidden">
          <button type="button" onClick={() => setOpen(true)} aria-label="Open menu">
            <MenuRounded />
          </button>
          <span className="font-display text-lg font-bold text-brand">Kasuwa Admin</span>
        </div>
        <main className="flex-1 px-4 py-6 sm:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
