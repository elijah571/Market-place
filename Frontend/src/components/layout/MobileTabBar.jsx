import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import HomeRounded from '@mui/icons-material/HomeRounded';
import SearchRounded from '@mui/icons-material/SearchRounded';
import ShoppingBagRounded from '@mui/icons-material/ShoppingBagRounded';
import PersonRounded from '@mui/icons-material/PersonRounded';
import { selectCartCount } from '../../features/cart/cartSlice';

const tabs = [
  { to: '/', label: 'Home', icon: HomeRounded, end: true },
  { to: '/search', label: 'Search', icon: SearchRounded },
  { to: '/cart', label: 'Cart', icon: ShoppingBagRounded, badge: true },
  { to: '/account/profile', label: 'Account', icon: PersonRounded },
];

export default function MobileTabBar() {
  const cartCount = useSelector(selectCartCount);
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white md:hidden">
      <ul className="mx-auto flex max-w-lg">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const { to, label, end, badge } = tab;
          return (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 py-2 text-[11px] font-semibold ${
                  isActive ? 'text-brand' : 'text-ink/50'
                }`
              }
            >
              <span className="relative">
                <Icon style={{ fontSize: 22 }} />
                {badge && cartCount ? (
                  <span className="absolute -right-2 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-marigold px-1 text-[10px] font-bold text-brand">
                    {cartCount}
                  </span>
                ) : null}
              </span>
              {label}
            </NavLink>
          </li>
          );
        })}
      </ul>
    </nav>
  );
}
