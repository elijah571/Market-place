import React, { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import PageTitle from '../components/PageTitle';
import '../CartStyles/Shipping.css';
import '../CartStyles/Payment.css';
import CheckoutPath from '../components/CheckoutPath';
import {
  cartSelectors,
  fetchCart,
  saveShippingInfo,
  syncCartWithServer,
} from '../features/cart/cartSlice';
import { initializePayment } from '../features/payments/paymentSlice';
import { addAddress } from '../features/users/userSlice';
import { formatCurrency } from '../utils/formatters';

const gatewayOptions = [
  {
    id: 'stripe',
    label: 'Stripe',
    mode: 'Embedded secure form',
    description: 'Best for card payments with an in-app checkout experience.',
    accent: 'Embedded',
  },
  {
    id: 'paystack',
    label: 'Paystack',
    mode: 'Redirect flow',
    description: 'A fast hosted checkout with strong support for local cards and transfers.',
    accent: 'Hosted',
  },
  {
    id: 'flutterwave',
    label: 'Flutterwave',
    mode: 'Redirect flow',
    description: 'Flexible regional payment options with a hosted confirmation flow.',
    accent: 'Flexible',
  },
];

const Checkout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const cartItems = useSelector((state) => state.cart.items);
  const cartId = useSelector((state) => state.cart.cartId);
  const cartIssues = useSelector((state) => state.cart.issues);
  const cartSyncing = useSelector((state) => state.cart.syncing);
  const { isAuthenticated, user } = useSelector((state) => state.user);
  const storedShippingInfo = useSelector((state) => state.cart.shippingInfo);
  const appliedPromo = useSelector((state) => state.cart.promo);
  const subtotal = useSelector(cartSelectors.getSubtotal);
  const shippingPrice = useSelector(cartSelectors.getShippingFee);
  const taxPrice = useSelector(cartSelectors.getTaxFee);
  const discountPrice = useSelector(cartSelectors.getDiscountFee);
  const totalPrice = useSelector(cartSelectors.getTotal);
  const hasBlockingIssues = useSelector(cartSelectors.hasBlockingIssues);

  const [gateway, setGateway] = useState('stripe');
  const [shippingInfo, setShippingInfo] = useState(storedShippingInfo);
  const [shippingErrors, setShippingErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [saveAddressForLater, setSaveAddressForLater] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchCart());
    }
  }, [dispatch, isAuthenticated]);

  useEffect(() => {
    setShippingInfo(storedShippingInfo);
  }, [storedShippingInfo]);

  const orderItems = useMemo(
    () =>
      cartItems.map((item) => ({
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image,
        product: item.productId,
        selectedColor: item.selectedColor || '',
        selectedSize: item.selectedSize || '',
        variantId: item.variantId || null,
      })),
    [cartItems]
  );

  const onInputChange = (event) => {
    const { name, value } = event.target;
    setShippingInfo((prev) => ({ ...prev, [name]: value }));
    setShippingErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const validateShipping = () => {
    const requiredKeys = ['country', 'state', 'city', 'address', 'pinCode', 'phoneNo'];
    const nextErrors = requiredKeys.reduce((acc, key) => {
      if (!String(shippingInfo[key] || '').trim()) {
        acc[key] = 'This field is required';
      }

      return acc;
    }, {});

    setShippingErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleUseSavedAddress = (address) => {
    setShippingInfo({
      country: address.country || '',
      state: address.state || '',
      city: address.city || '',
      address: address.address || '',
      pinCode: String(address.pinCode || ''),
      phoneNo: String(address.phoneNo || ''),
    });
  };

  const handleContinue = async () => {
    if (activeStep === 0 && !validateShipping()) {
      toast.error('Complete all shipping fields before continuing');
      return;
    }

    if (hasBlockingIssues) {
      toast.error('Resolve the cart issues before continuing to payment');
      return;
    }

    if (activeStep === 0 && isAuthenticated) {
      try {
        await dispatch(
          syncCartWithServer({
            shippingInfo: {
              ...shippingInfo,
              pinCode: String(shippingInfo.pinCode || ''),
              phoneNo: String(shippingInfo.phoneNo || ''),
            },
            promoCode: appliedPromo?.code || '',
          })
        ).unwrap();
      } catch (error) {
        toast.error(error || 'Unable to sync checkout details');
        return;
      }
    }

    setActiveStep((prev) => Math.min(prev + 1, 2));
  };

  const handleCheckout = async (event) => {
    event.preventDefault();

    if (!isAuthenticated) {
      toast.error('Please login to complete checkout');
      navigate('/login');
      return;
    }

    if (!cartItems.length) {
      toast.error('Your cart is empty');
      return;
    }

    if (!validateShipping()) {
      toast.error('Complete all shipping fields');
      return;
    }

    if (hasBlockingIssues) {
      toast.error('Resolve the cart issues before checking out');
      return;
    }

    setSubmitting(true);
    dispatch(saveShippingInfo(shippingInfo));

    try {
      const normalizedShippingInfo = {
        ...shippingInfo,
        pinCode: String(shippingInfo.pinCode || ''),
        phoneNo: String(shippingInfo.phoneNo || ''),
      };

      if (saveAddressForLater) {
        await dispatch(
          addAddress({
            label: `${shippingInfo.city} address`,
            ...normalizedShippingInfo,
          })
        ).unwrap();
      }

      const syncedCartResult = await dispatch(
        syncCartWithServer({
          shippingInfo: normalizedShippingInfo,
          promoCode: appliedPromo?.code || '',
        })
      ).unwrap();

      const syncedCart = syncedCartResult.cart;

      if (!syncedCart?._id) {
        throw new Error('Unable to prepare checkout cart');
      }

      const paymentResult = await dispatch(
        initializePayment({
          gateway,
          cartId: syncedCart._id || cartId,
        })
      ).unwrap();

      const payment = paymentResult.data?.payment;
      const nextAction = payment?.nextAction || {};
      const resolvedCartId = syncedCart._id || cartId;

      if (nextAction.type === 'embedded' && nextAction.clientSecret) {
        navigate(
          `/payment?gateway=${gateway}&reference=${payment.reference}&cartId=${resolvedCartId}&clientSecret=${encodeURIComponent(nextAction.clientSecret)}`
        );
        return;
      }

      if (nextAction.type === 'redirect' && nextAction.authorizationUrl) {
        window.location.assign(nextAction.authorizationUrl);
        return;
      }

      if (payment?.reference) {
        navigate(
          `/payment-success?gateway=${gateway}&reference=${payment.reference}&cartId=${resolvedCartId}`
        );
        return;
      }

      toast.info('Payment initialized. Complete the flow and verify the transaction status.');
    } catch (error) {
      toast.error(error?.message || error || 'Unable to complete checkout');
    } finally {
      setSubmitting(false);
    }
  };

  const orderSummaryAside = (
    <aside className="nova-summary checkout-summary" aria-label="Order summary">
      <div className="checkout-summary-head">
        <h3>Your order</h3>
        <span className="nova-chip nova-chip--muted">
          {cartSyncing ? 'Syncing...' : `${cartItems.length} items`}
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
          <span>Discount{appliedPromo?.code ? ` (${appliedPromo.code})` : ''}</span>
          <strong>-{formatCurrency(discountPrice)}</strong>
        </div>
      )}
      <div className="nova-summary-total">
        <span>Total</span>
        <strong>{formatCurrency(totalPrice)}</strong>
      </div>
      <div className="nova-summary-row">
        <span>Payment method</span>
        <strong>{gatewayOptions.find((item) => item.id === gateway)?.label || gateway}</strong>
      </div>
    </aside>
  );

  return (
    <>
      <PageTitle title="Checkout" />
      <CheckoutPath activeStep={activeStep} />
      <div className="shipping-form-container page-shell page-stack">
        <div className="nova-page-head">
          <p className="nova-eyebrow">Checkout</p>
          <h1>Delivery, payment, and review in three steps</h1>
          <p>We confirm shipping, pricing, and payment details before you leave the store.</p>
        </div>
        {cartIssues.length > 0 && (
          <div className="cart-alert-row checkout-alert-row">
            <span>{cartIssues.map((issue) => issue.message).join(' ')}</span>
          </div>
        )}
        <form className="shipping-form" onSubmit={handleCheckout}>
          {activeStep === 0 && (
            <div className="nova-split">
              <div className="shipping-section nova-card nova-card--pad">
                <div className="checkout-section-head">
                  <h3>Delivery details</h3>
                  <p>Choose a saved address or enter a new one.</p>
                </div>
                {(user?.addresses || []).length > 0 && (
                  <div className="saved-address-grid">
                    {(user.addresses || []).map((address) => (
                      <button
                        type="button"
                        key={address._id}
                        className="saved-address-card"
                        onClick={() => handleUseSavedAddress(address)}
                      >
                        <strong>{address.label || `${address.city}, ${address.state}`}</strong>
                        <span>{address.address}</span>
                        <small>
                          {address.city}, {address.state}, {address.country}
                        </small>
                      </button>
                    ))}
                  </div>
                )}
                <div className="nova-form-grid">
                  <div className="nova-field">
                    <label htmlFor="country">Country</label>
                    <input id="country" name="country" value={shippingInfo.country} onChange={onInputChange} />
                    {shippingErrors.country ? <small className="nova-field-error">{shippingErrors.country}</small> : null}
                  </div>
                  <div className="nova-field">
                    <label htmlFor="state">State</label>
                    <input id="state" name="state" value={shippingInfo.state} onChange={onInputChange} />
                    {shippingErrors.state ? <small className="nova-field-error">{shippingErrors.state}</small> : null}
                  </div>
                  <div className="nova-field">
                    <label htmlFor="city">City</label>
                    <input id="city" name="city" value={shippingInfo.city} onChange={onInputChange} />
                    {shippingErrors.city ? <small className="nova-field-error">{shippingErrors.city}</small> : null}
                  </div>
                  <div className="nova-field">
                    <label htmlFor="address">Address</label>
                    <input id="address" name="address" value={shippingInfo.address} onChange={onInputChange} />
                    {shippingErrors.address ? <small className="nova-field-error">{shippingErrors.address}</small> : null}
                  </div>
                  <div className="nova-field">
                    <label htmlFor="pinCode">Pin Code</label>
                    <input id="pinCode" name="pinCode" value={shippingInfo.pinCode} onChange={onInputChange} />
                    {shippingErrors.pinCode ? <small className="nova-field-error">{shippingErrors.pinCode}</small> : null}
                  </div>
                  <div className="nova-field">
                    <label htmlFor="phoneNo">Phone Number</label>
                    <input id="phoneNo" name="phoneNo" value={shippingInfo.phoneNo} onChange={onInputChange} />
                    {shippingErrors.phoneNo ? <small className="nova-field-error">{shippingErrors.phoneNo}</small> : null}
                  </div>
                </div>
                <label className="save-address-checkbox">
                  <input
                    type="checkbox"
                    checked={saveAddressForLater}
                    onChange={(event) => setSaveAddressForLater(event.target.checked)}
                  />
                  <span>Save this address for future orders</span>
                </label>
                <div className="checkout-action-row">
                  <button type="button" className="nova-btn nova-btn--block" onClick={handleContinue}>
                    Continue to payment
                  </button>
                </div>
              </div>
              {orderSummaryAside}
            </div>
          )}

          {activeStep === 1 && (
            <div className="nova-split">
              <div className="shipping-section nova-card nova-card--pad">
                <div className="checkout-section-head">
                  <h3>Payment method</h3>
                  <p>Select the gateway that fits your checkout preference.</p>
                </div>
                <div className="gateway-grid">
                  {gatewayOptions.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      className={`gateway-card ${gateway === item.id ? 'active' : ''}`}
                      onClick={() => setGateway(item.id)}
                    >
                      <div className="gateway-card-topline">
                        <span className="nova-chip">{item.accent}</span>
                        <span className="nova-chip nova-chip--muted">{item.mode}</span>
                      </div>
                      <strong>{item.label}</strong>
                      <span>{item.description}</span>
                    </button>
                  ))}
                </div>
                <div className="checkout-action-row">
                  <button type="button" className="nova-btn nova-btn--ghost" onClick={() => setActiveStep(0)}>
                    Back
                  </button>
                  <button type="button" className="nova-btn" onClick={() => setActiveStep(2)}>
                    Review order
                  </button>
                </div>
              </div>
              {orderSummaryAside}
            </div>
          )}

          {activeStep === 2 && (
            <div className="nova-split">
              <div className="shipping-section nova-card nova-card--pad">
                <div className="checkout-section-head">
                  <h3>Review your order</h3>
                  <p>Confirm items, totals, and delivery details before payment.</p>
                </div>
                <div className="review-summary-list">
                  {orderItems.map((item) => (
                    <div key={`${item.product}-${item.variantId || ''}`} className="review-summary-item">
                      <span>{item.name}</span>
                      <strong>
                        {item.quantity} x {formatCurrency(item.price)}
                      </strong>
                    </div>
                  ))}
                </div>
                <div className="review-delivery">
                  <span className="nova-chip nova-chip--muted">Delivering to</span>
                  <p>
                    {shippingInfo.address}, {shippingInfo.city}, {shippingInfo.state}, {shippingInfo.country}
                  </p>
                </div>
                <div className="checkout-action-row">
                  <button type="button" className="nova-btn nova-btn--ghost" onClick={() => setActiveStep(1)}>
                    Back
                  </button>
                  <button className="nova-btn" type="submit" disabled={submitting}>
                    {submitting ? 'Processing...' : 'Continue to payment'}
                  </button>
                </div>
              </div>
              {orderSummaryAside}
            </div>
          )}
        </form>
      </div>
    </>
  );
};

export default Checkout;
