import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import './AccountLayout.css';

const accountNav = [
  { to: '/profile', label: 'Profile' },
  { to: '/orders/me', label: 'Orders' },
  { to: '/saved-products', label: 'Saved' },
  { to: '/change-password', label: 'Security' },
];

const AccountLayout = () => {
  return (
    <div className="app-shell">
      <Navbar />
      <nav className="account-subnav">
        <div className="page-shell account-subnav-inner">
          {accountNav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end
              className={({ isActive }) =>
                `account-subnav-link${isActive ? ' is-active' : ''}`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      </nav>
      <main className="app-main app-main--account">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default AccountLayout;
