import React from 'react';
import { Link } from 'react-router-dom';

const CartEmptyState = ({ isAuthenticated }) => (
  <div className="empty-cart-container page-shell page-shell--narrow nova-card nova-card--pad">
    <div className="empty-cart-illustration" aria-hidden="true">
      <span />
      <span />
      <span />
    </div>
    <p className="nova-eyebrow">Your bag</p>
    <h2 className="empty-cart-title">Your bag is empty right now</h2>
    <p className="empty-cart-message">
      {isAuthenticated
        ? 'Add products and we’ll keep them synced as you move through the store.'
        : 'Add products as a guest and they’ll stay with you on refresh. Sign in later to merge them into your account.'}
    </p>
    <div className="empty-cart-actions">
      <Link to="/products" className="viewProducts nova-btn">
        Browse products
      </Link>
      {!isAuthenticated ? (
        <Link to="/login" className="cart-secondary-link nova-btn nova-btn--ghost">
          Sign in to save your cart
        </Link>
      ) : null}
    </div>
  </div>
);

export default CartEmptyState;
