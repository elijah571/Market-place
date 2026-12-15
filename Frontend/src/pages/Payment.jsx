import React, { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { toast } from 'react-toastify';
import PageTitle from '../components/PageTitle';
import CheckoutPath from '../components/CheckoutPath';
import '../CartStyles/Payment.css';

const stripePublishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '';
const stripePromise = stripePublishableKey ? loadStripe(stripePublishableKey) : null;

const StripePaymentForm = ({ reference, cartId }) => {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setSubmitting(true);

    const { error, paymentIntent } = await stripe.confirmPayment({
      elements,
      redirect: 'if_required',
      confirmParams: {
        return_url: `${window.location.origin}/payment-success?gateway=stripe&reference=${reference}&cartId=${cartId}`,
      },
    });

    setSubmitting(false);

    if (error) {
      toast.error(error.message || 'Unable to confirm payment');
      return;
    }

    if (paymentIntent?.status === 'succeeded') {
      navigate(`/payment-success?gateway=stripe&reference=${reference}&cartId=${cartId}`);
      return;
    }

    toast.info('Complete the remaining payment steps to finish checkout.');
  };

  return (
    <div className="payment-shell page-shell page-stack">
      <div className="nova-page-head">
        <p className="nova-eyebrow">Secure payment</p>
        <h1>Complete your payment</h1>
        <p>Your order is staged on the server. We verify the result with Stripe before it moves forward.</p>
      </div>
      <div className="payment-layout nova-split">
        <div className="payment-panel payment-panel--primary nova-card nova-card--pad">
          <form className="payment-form-card" onSubmit={handleSubmit}>
            <div className="payment-form-toolbar">
              <Link to="/checkout" className="nova-link">
                Back to checkout
              </Link>
              <span className="nova-chip">Reference {reference}</span>
            </div>
            <div className="payment-element-shell">
              <PaymentElement />
            </div>
            <button className="payment-btn nova-btn nova-btn--block" type="submit" disabled={!stripe || submitting}>
              {submitting ? 'Processing...' : 'Pay now'}
            </button>
          </form>
          <div className="payment-note-card">
            <strong>Automatic verification</strong>
            <p>
              If Stripe needs extra time, the success page retries verification automatically until
              the backend gets a final result.
            </p>
          </div>
        </div>
        <aside className="payment-panel payment-panel--aside nova-summary">
          <div className="checkout-summary-head">
            <h3>Payment details</h3>
            <span className="nova-chip nova-chip--success">Ready</span>
          </div>
          <div className="payment-info-list">
            <div>
              <span>Gateway</span>
              <strong>Stripe</strong>
            </div>
            <div>
              <span>Cart</span>
              <strong>{cartId}</strong>
            </div>
            <div>
              <span>Validation</span>
              <strong>Server-side after confirmation</strong>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

const Payment = () => {
  const [searchParams] = useSearchParams();
  const paymentData = useSelector((state) => state.payment.paymentData);
  const paymentTransaction = useSelector((state) => state.payment.transaction);

  const clientSecret =
    searchParams.get('clientSecret') || paymentData?.nextAction?.clientSecret || '';
  const gateway = searchParams.get('gateway') || paymentData?.gateway || '';
  const reference = searchParams.get('reference') || paymentData?.reference || '';
  const cartId =
    searchParams.get('cartId') ||
    paymentData?.cartId ||
    paymentTransaction?.cart ||
    '';

  const options = useMemo(
    () => ({
      clientSecret,
      appearance: {
        theme: 'stripe',
      },
    }),
    [clientSecret]
  );

  const isStripeFlow = gateway === 'stripe' && clientSecret && stripePromise;

  return (
    <>
      <PageTitle title="Payment" />
      <CheckoutPath activeStep={2} />
      {!isStripeFlow ? (
        <div className="payment-shell page-shell page-shell--narrow">
          <div className="payment-panel payment-panel--empty nova-card nova-card--pad">
            <Link to="/checkout" className="nova-link">
              Back to checkout
            </Link>
            <p className="nova-eyebrow">Stripe session unavailable</p>
            <h1>We couldn&apos;t load the payment form.</h1>
            <p className="payment-empty-copy">
              {!stripePromise
                ? 'Stripe is not configured on the client yet. Add `VITE_STRIPE_PUBLISHABLE_KEY` and restart the frontend to render the embedded payment form.'
                : 'This payment session is missing the Stripe client secret. Restart checkout to create a fresh payment session.'}
            </p>
          </div>
        </div>
      ) : (
        <Elements stripe={stripePromise} options={options}>
          <StripePaymentForm reference={reference} cartId={cartId} />
        </Elements>
      )}
    </>
  );
};

export default Payment;
