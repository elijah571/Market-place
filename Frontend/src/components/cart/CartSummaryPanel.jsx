import React from 'react';
import { formatCurrency } from '../../utils/formatters';

const CartSummaryPanel = ({
  itemCount,
  subtotal,
  shippingPrice,
  taxPrice,
  discountPrice,
  totalPrice,
  promoCode,
  onPromoCodeChange,
  applyingPromo,
  onApplyPromo,
  promo,
  onRemovePromo,
  availablePromos,
  onSelectPromo,
  syncing,
  hasBlockingIssues,
  onCheckout,
  onClearCart,
  lastSyncedAt,
  isAuthenticated,
}) => (
  <aside className="price-summary nova-summary" aria-label="Cart summary">
    <div className="cart-summary-hero">
      <h3>Order summary</h3>
      <span className="nova-chip nova-chip--muted">
        {syncing ? 'Syncing...' : `${itemCount} items`}
      </span>
    </div>

    <div className="nova-summary-row">
      <span>Subtotal</span>
      <strong>{formatCurrency(subtotal)}</strong>
    </div>
    <div className="nova-summary-row">
      <span>Delivery</span>
      <strong>{formatCurrency(shippingPrice)}</strong>
    </div>
    <div className="nova-summary-row">
      <span>Tax</span>
      <strong>{formatCurrency(taxPrice)}</strong>
    </div>
    {discountPrice > 0 && (
      <div className="nova-summary-row summary-row--discount">
        <span>Discount</span>
        <strong>-{formatCurrency(discountPrice)}</strong>
      </div>
    )}

    <div className="promo-box">
      <label htmlFor="promo-code">Promo code</label>
      <div className="promo-input-row">
        <input
          id="promo-code"
          value={promoCode}
          onChange={(event) => onPromoCodeChange(event.target.value.toUpperCase())}
          placeholder="Enter code"
        />
        <button type="button" className="nova-btn nova-btn--sm" onClick={onApplyPromo} disabled={applyingPromo || syncing}>
          {applyingPromo ? 'Applying...' : 'Apply'}
        </button>
      </div>
      {promo ? (
        <div className="promo-active-row">
          <span>
            {promo.code} applied: -{formatCurrency(promo.discountAmount)}
          </span>
          <button type="button" onClick={onRemovePromo} disabled={syncing}>
            Remove
          </button>
        </div>
      ) : null}
      {availablePromos.length > 0 ? (
        <div className="promo-suggestions">
          {availablePromos.map((item) => (
            <button
              type="button"
              key={item.code}
              onClick={() => onSelectPromo(item.code)}
              className="promo-suggestion-pill"
            >
              {item.code}
            </button>
          ))}
        </div>
      ) : null}
    </div>

    <div className="nova-summary-total">
      <span>Total</span>
      <strong>{formatCurrency(totalPrice)}</strong>
    </div>

    <div className="cart-summary-actions">
      <button
        className="checkout-btn nova-btn nova-btn--block"
        disabled={syncing || hasBlockingIssues}
        onClick={onCheckout}
      >
        {syncing
          ? 'Syncing cart...'
          : hasBlockingIssues
            ? 'Resolve cart issues'
            : isAuthenticated
              ? 'Continue to checkout'
              : 'Sign in to checkout'}
      </button>
      <button
        type="button"
        className="cart-secondary-btn nova-btn nova-btn--ghost nova-btn--block"
        onClick={onClearCart}
        disabled={syncing}
      >
        Clear cart
      </button>
    </div>

    {lastSyncedAt ? (
      <p className="cart-sync-note">
        Last synced: {new Date(lastSyncedAt).toLocaleTimeString()}
      </p>
    ) : null}
  </aside>
);

export default CartSummaryPanel;
