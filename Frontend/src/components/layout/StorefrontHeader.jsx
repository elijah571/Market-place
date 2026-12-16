import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import SearchRounded from '@mui/icons-material/SearchRounded';
import FavoriteBorderRounded from '@mui/icons-material/FavoriteBorderRounded';
import ReceiptLongRounded from '@mui/icons-material/ReceiptLongRounded';
import ShoppingBagRounded from '@mui/icons-material/ShoppingBagRounded';
import SpaceDashboardRounded from '@mui/icons-material/SpaceDashboardRounded';
import Logo from '../Logo';
import { selectCartCount } from '../../features/cart/cartSlice';
import { selectUser } from '../../features/auth/authSlice';
import { useWishlist } from '../../api/account';
import { selectIsAuthenticated, selectIsAdmin } from '../../features/auth/authSlice';

function CountBadge({ count }) {
  if (!count) return null;
  return (
    <span className="ml-1 inline-grid h-5 min-w-5 place-items-center rounded-full bg-marigold px-1 text-[11px] font-bold text-brand">
      {count}
    </span>
  );
}

export default function StorefrontHeader() {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const cartCount = useSelector(selectCartCount);
  const user = useSelector(selectUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isAdmin = useSelector(selectIsAdmin);
  const { data: wishlist = [] } = useWishlist({ enabled: isAuthenticated });

  const submit = (e) => {
    e.preventDefault();
    navigate(`/search?keyword=${encodeURIComponent(keyword.trim())}`);
  };

  const firstName = user?.name?.split(' ')[0];
  const shortName = user?.name
    ? `${firstName} ${user.name.split(' ')[1]?.[0] ? `${user.name.split(' ')[1][0]}.` : ''}`.trim()
    : null;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6">
        <Logo />
        <form onSubmit={submit} className="relative hidden flex-1 md:block">
          <SearchRounded
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink/40"
            style={{ fontSize: 20 }}
          />
          <input
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Search products, brands and categories"
            className="w-full rounded-full border border-transparent bg-mist py-2.5 pl-10 pr-4 text-[14px] focus:border-brand focus:bg-white focus:ring-2 focus:ring-brand/30"
          />
        </form>
        <nav className="ml-auto flex items-center gap-4 text-[14px] font-semibold text-ink">
          {isAdmin ? (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 rounded-[8px] bg-brand-soft px-3 py-1.5 text-brand hover:bg-brand hover:text-white"
            >
              <SpaceDashboardRounded style={{ fontSize: 18 }} />
              <span className="hidden sm:inline">Admin</span>
            </Link>
          ) : null}
          <Link to="/account/wishlist" className="hidden items-center hover:text-brand sm:inline-flex">
            <FavoriteBorderRounded style={{ fontSize: 20 }} className="mr-1" />
            Wishlist
            <CountBadge count={wishlist.length} />
          </Link>
          <Link to="/account/orders" className="hidden items-center hover:text-brand sm:inline-flex">
            <ReceiptLongRounded style={{ fontSize: 20 }} className="mr-1" />
            Orders
          </Link>
          <Link to="/cart" className="inline-flex items-center hover:text-brand">
            <ShoppingBagRounded style={{ fontSize: 20 }} className="mr-1" />
            Cart
            <CountBadge count={cartCount} />
          </Link>
          {shortName ? (
            <Link
              to="/account/profile"
              className="inline-flex items-center gap-2 hover:text-brand"
            >
              <span className="grid h-8 w-8 place-items-center rounded-full bg-brand text-[12px] font-bold text-white">
                {firstName?.[0]}
                {user?.name?.split(' ')[1]?.[0]}
              </span>
              <span className="hidden lg:inline">{shortName}</span>
            </Link>
          ) : (
            <Link to="/login" className="btn-primary btn-sm">
              Log in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
