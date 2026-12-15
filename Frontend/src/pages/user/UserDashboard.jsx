import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import '../../UserStyles/UserDashboard.css';

const quickLinks = [
  {
    to: '/orders/me',
    title: 'My orders',
    desc: 'Follow every purchase and its delivery status.',
  },
  {
    to: '/saved-products',
    title: 'Saved items',
    desc: 'Everything you bookmarked for later.',
  },
  {
    to: '/profile',
    title: 'Profile & addresses',
    desc: 'Update your details and delivery book.',
  },
  {
    to: '/change-password',
    title: 'Security',
    desc: 'Change your password and keep things safe.',
  },
];

const UserDashboard = () => {
  const [open, setOpen] = useState(false);
  const { user } = useSelector((state) => state.user);

  return (
    <div className="dashboard-container page-shell page-stack">
      <section className="nova-ink-panel dashboard-hero">
        <div className="dashboard-hero-copy">
          <p className="nova-eyebrow dashboard-hero-eyebrow">Account hub</p>
          <h1>Hi {user?.name || 'there'}, welcome back</h1>
          <p>Pick up where you left off across orders, saved items and account settings.</p>
        </div>
        <div
          className="dashboard-hero-user"
          onClick={() => setOpen((prev) => !prev)}
          role="button"
          tabIndex={0}
        >
          <img
            src={user?.avatar?.url || '/images/profile.jpeg'}
            alt="avatar"
            className="profile-avatar"
          />
          <span className="profile-name">{user?.name || 'My Account'}</span>
        </div>
      </section>

      {open && (
        <div className="menu-options">
          <Link to="/profile" className="menu-option-btn">
            Profile
          </Link>
          <Link to="/orders/me" className="menu-option-btn">
            My Orders
          </Link>
          <Link to="/change-password" className="menu-option-btn">
            Change Password
          </Link>
          <Link to="/logout" className="menu-option-btn">
            Logout
          </Link>
        </div>
      )}

      <section className="dashboard-tiles">
        {quickLinks.map((link) => (
          <Link key={link.to} to={link.to} className="nova-card nova-card--pad dashboard-tile">
            <h3>{link.title}</h3>
            <p>{link.desc}</p>
            <span className="nova-link">Open →</span>
          </Link>
        ))}
      </section>
    </div>
  );
};

export default UserDashboard;
