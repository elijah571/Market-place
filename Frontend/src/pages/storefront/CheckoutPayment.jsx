import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import CheckoutSteps from '../../components/checkout/CheckoutSteps';
import Spinner from '../../components/ui/Spinner';
import { useServerCart } from '../../api/cart';
import { useOrder } from '../../api/orders';
import { useInitializePayment } from '../../api/payments';
import { formatCurrency } from '../../utils/formatters';

const METHODS = [
  { id: 'card', gateway: 'stripe', title: 'Card', hint: 'Visa, Mastercard, Verve' },
  { id: 'bank', gateway: 'paystack', title: 'Bank transfer', hint: 'Pay into a one-time account number' },
  { id: 'ussd', gateway: 'flutterwave', title: 'USSD', hint: 'Dial a code from your phone' },
];

export default function CheckoutPayment() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const orderId = params.get('orderId');

  const cart = useServerCart(true);
  const order = useOrder(orderId, { enabled: Boolean(orderId) });
  const initialize = useInitializePayment();
  const [method, setMethod] = useState('card');

  const total = order.data?.totalPrice ?? cart.data?.summary?.totalPrice ?? 0;
  const cartId = cart.data?._id;

  const pay = () => {
    const chosen = METHODS.find((m) => m.id === method);
    if (!cartId) {
      toast.error('Your cart could not be found. Try again.');
      return;
    }
    initialize.mutate(
      { gateway: chosen.gateway, cartId },
      {
        onSuccess: (data) => {
          const next = data?.payment?.nextAction;
          const reference = data?.payment?.reference || data?.transaction?.reference;
          if (next?.type === 'redirect' && next.url) {
            window.location.href = next.url;
            return;
          }
          navigate(
            `/checkout/result?gateway=${chosen.gateway}&reference=${encodeURIComponent(
              reference
            )}&cartId=${cartId}${orderId ? `&orderId=${orderId}` : ''}`
          );
        },
        onError: (err) =>
          toast.error(err.response?.data?.message || 'Could not start payment. Try again.'),
      }
    );
  };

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
                onClick={() => setMethod(m.id)}
                className={`card flex w-full items-center gap-3 p-4 text-left ${
                  method === m.id ? 'border-brand ring-2 ring-brand/30' : ''
                }`}
              >
                <span
                  className={`grid h-5 w-5 place-items-center rounded-full border-2 ${
                    method === m.id ? 'border-brand' : 'border-line'
                  }`}
                >
                  {method === m.id ? <span className="h-2.5 w-2.5 rounded-full bg-brand" /> : null}
                </span>
                <span>
                  <span className="block font-semibold text-ink">{m.title}</span>
                  <span className="block text-[12.5px] text-ink/55">{m.hint}</span>
                </span>
              </button>
            ))}
          </div>
          <p className="mt-4 text-[12.5px] text-ink/55">
            You finish payment on the gateway’s secure page. Kasuwa never stores your card details.
          </p>
        </div>

        <aside className="card h-fit p-5 lg:sticky lg:top-20">
          <h2 className="text-lg">Order summary</h2>
          {order.isLoading || cart.isLoading ? (
            <div className="py-6">
              <Spinner className="h-6 w-6 text-brand" />
            </div>
          ) : (
            <>
              <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                <span className="text-lg font-bold">Total</span>
                <span className="font-display text-xl font-bold text-brand">
                  {formatCurrency(total)}
                </span>
              </div>
              <button
                type="button"
                className="btn-buy mt-4 w-full"
                onClick={pay}
                disabled={initialize.isPending}
              >
                {initialize.isPending ? 'Starting…' : `Pay ${formatCurrency(total)}`}
              </button>
              {orderId ? (
                <p className="mt-2 text-center text-[12.5px] text-ink/55">
                  Order {orderId.slice(-6).toUpperCase()} is held while you pay.
                </p>
              ) : null}
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
