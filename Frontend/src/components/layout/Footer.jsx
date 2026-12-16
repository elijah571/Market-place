import { Link } from 'react-router-dom';
import Logo from '../Logo';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-line bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-[12.5px] text-ink/55">
            Fabric, home goods and everyday gear from sellers we have checked.
          </p>
        </div>
        <div>
          <h4 className="mb-2 text-[13px] font-bold text-ink">Shop</h4>
          <ul className="space-y-1.5 text-[12.5px] text-ink/60">
            <li><Link to="/search" className="hover:text-brand">All products</Link></li>
            <li><Link to="/search?sort=popular" className="hover:text-brand">Popular</Link></li>
            <li><Link to="/account/wishlist" className="hover:text-brand">Wishlist</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-2 text-[13px] font-bold text-ink">Account</h4>
          <ul className="space-y-1.5 text-[12.5px] text-ink/60">
            <li><Link to="/account/profile" className="hover:text-brand">Profile</Link></li>
            <li><Link to="/account/orders" className="hover:text-brand">My orders</Link></li>
            <li><Link to="/account/transactions" className="hover:text-brand">Transactions</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-2 text-[13px] font-bold text-ink">Help</h4>
          <ul className="space-y-1.5 text-[12.5px] text-ink/60">
            <li><Link to="/system-status" className="hover:text-brand">System status</Link></li>
            <li><Link to="/ui-states" className="hover:text-brand">UI states</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line py-4 text-center text-[12.5px] text-ink/45">
        © {new Date().getFullYear()} Kasuwa. Sample marketplace.
      </div>
    </footer>
  );
}
