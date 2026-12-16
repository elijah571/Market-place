import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import CheckoutSteps from '../../components/checkout/CheckoutSteps';
import Spinner from '../../components/ui/Spinner';
import { StateCard } from '../../components/ui/states';
import { useServerCart } from '../../api/cart';
import { useInitializePayment } from '../../api/payments';
import { stripePromise, stripeConfigured } from '../../lib/stripe';
import { formatCurrency } from '../../utils/formatters';

const METHODS = [
  { id: 'card', title: 'Card', hint: 'Visa, Mastercard, Verve', enabled: true },
  { id: 'bank', title: 'Bank transfer', hint: 'Pay into a one-time account number', enabled: false },
  { id: 'ussd', title: 'USSD', hint: 'Dial a code from your phone', enabled: false },
];

/** The embedded Stripe card form (uses the PaymentIntent client secret). */
function StripeCardForm({ reference, cartId, total, currency }) {
  const stripe = useStripe();
  const elements = useElements();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    if (!stripe || !elements) return;
    setSubmitting(true);
    setError('');

    const returnUrl = `${window.location.origin}/checkout/result?gateway=stripe&reference=${encodeURIComponent(
      reference
    )}&cartId=${cartId}`;

    const { error: confirmError, paymentIntent } = await stripe.confirmPayment({
      elements,
      confirmParams: { return_url: returnUrl },
      // Stay in-app for cards; Stripe only redirects when a method truly needs it.
      redirect: 'if_required',
    });

    if (confirmError) {
      setError(confirmError.message || 'Your payment could not be completed.');
      setSubmitting(false);
      return;
    }

    const ref = paymentIntent?.id || reference;
    navigate(
      `/checkout/result?gateway=stripe&reference=${encodeURIComponent(ref)}&cartId=${cartId}`
    );
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <PaymentElement />
      {error ? <p className="field-error-text">{error}</p> : null}
      <button type="submit" className="btn-buy w-full" disabled={!stripe || submitting}>
        {submitting ? 'Processing…' : `Pay ${formatCurrency(total, currency)}`}
      </button>
      <p className="text-center text-[12.5px] text-ink/55">
        Payments are processed securely by Stripe. Kasuwa never stores your card details.
      </p>
    </form>
  );
}

export default function CheckoutPayment() {
  const cart = useServerCart(true);
  const initialize = useInitializePayment();
  const navigate = useNavigate();
  const [method, setMethod] = useState('card');
  const [session, setSession] = useState(null); // { clientSecret, reference }
  const [initError, setInitError] = useState('');
  const started = useRef(false);

  const cartId = cart.data?._id;
  const total = cart.data?.summary?.totalPrice ?? 0;
  const currency = cart.data?.currency || 'USD';

  // Redirect empty carts back.
  useEffect(() => {
    if (!cart.isLoading && cart.data && !(cart.data.items || []).length) {
      navigate('/cart', { replace: true });
    }
  }, [cart.isLoading, cart.data, navigate]);

  // Initialise the Stripe PaymentIntent once the cart (with shipping) is ready.
  useEffect(() => {
    if (!cartId || started.current || !stripeConfigured) return;
    started.current = true;
    initialize.mutate(
      { gateway: 'stripe', cartId },
      {
        onSuccess: (data) => {
          const clientSecret = data?.payment?.nextAction?.clientSecret;
          const reference = data?.payment?.reference;
          if (!clientSecret) {
            setInitError('Card payments are not available right now.');
            return;
          }
          setSession({ clientSecret, reference });
        },
        onError: (err) => {
          const status = err.response?.status;
          if (status === 400) {
            setInitError('Add a delivery address before paying.');
          } else {
            setInitError(err.response?.data?.message || 'Could not start payment. Try again.');
          }
        },
      }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cartId]);

  return (
    <div>
      <CheckoutSteps current={1} />
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div>
          <h1 className="mb-4 text-2xl">How do you want to pay?</h1>

          <div className="space-y-3">
            {METHODS.map((m) => (
              <button
                key={m.id}
                type="button"
                disabled={!m.enabled}
                onClick={() => m.enabled && setMethod(m.id)}
                className={`card flex w-full items-center gap-3 p-4 text-left ${
                  method === m.id ? 'border-brand ring-2 ring-brand/30' : ''
                } ${!m.enabled ? 'cursor-not-allowed opacity-55' : ''}`}
              >
                <span
                  className={`grid h-5 w-5 place-items-center rounded-full border-2 ${
                    method === m.id ? 'border-brand' : 'border-line'
                  }`}
                >
                  {method === m.id ? <span className="h-2.5 w-2.5 rounded-full bg-brand" /> : null}
                </span>
                <span className="flex-1">
                  <span className="block font-semibold text-ink">{m.title}</span>
                  <span className="block text-[12.5px] text-ink/55">{m.hint}</span>
                </span>
                {!m.enabled ? <span className="pill-neutral">Unavailable</span> : null}
              </button>
            ))}
          </div>

          {/* Card form */}
          <div className="mt-6">
            {!stripeConfigured ? (
              <StateCard
                title="Card payments are not configured"
                description="Set VITE_STRIPE_PUBLISHABLE_KEY to enable checkout."
              />
            ) : initError ? (
              <StateCard
                title="Payment could not start"
                description={initError}
                action={
                  <Link to="/checkout" className="btn-primary">
                    Back to delivery
                  </Link>
                }
              />
            ) : !session ? (
              <div className="card grid place-items-center p-10 text-brand">
                <Spinner className="h-7 w-7" />
                <p className="mt-3 text-[12.5px] text-ink/55">Preparing secure payment…</p>
              </div>
            ) : (
              <div className="card p-5">
                <Elements
                  stripe={stripePromise}
                  options={{
                    clientSecret: session.clientSecret,
                    appearance: {
                      theme: 'stripe',
                      variables: { colorPrimary: '#232A68', borderRadius: '8px' },
                    },
                  }}
                >
                  <StripeCardForm
                    reference={session.reference}
                    cartId={cartId}
                    total={total}
                    currency={currency}
                  />
                </Elements>
              </div>
            )}
          </div>
        </div>

        {/* Summary */}
        <aside className="card h-fit p-5 lg:sticky lg:top-20">
          <h2 className="text-lg">Order summary</h2>
          {cart.isLoading ? (
            <div className="py-6">
              <Spinner className="h-6 w-6 text-brand" />
            </div>
          ) : (
            <>
              <dl className="mt-4 space-y-2 text-[14px]">
                <div className="flex justify-between">
                  <dt className="text-ink/60">Subtotal</dt>
                  <dd className="font-semibold">
                    {formatCurrency(cart.data?.summary?.itemPrice ?? 0, currency)}
                  </dd>
                </div>
                {cart.data?.summary?.discountPrice ? (
                  <div className="flex justify-between text-leaf">
                    <dt>Discount</dt>
                    <dd className="font-semibold">
                      −{formatCurrency(cart.data.summary.discountPrice, currency)}
                    </dd>
                  </div>
                ) : null}
                <div className="flex justify-between">
                  <dt className="text-ink/60">Delivery</dt>
                  <dd className="font-semibold">
                    {cart.data?.summary?.shippingPrice
                      ? formatCurrency(cart.data.summary.shippingPrice, currency)
                      : 'Free'}
                  </dd>
                </div>
              </dl>
              <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
                <span className="text-lg font-bold">Total</span>
                <span className="font-display text-xl font-bold text-brand">
                  {formatCurrency(total, currency)}
                </span>
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
