import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import CheckRounded from '@mui/icons-material/CheckRounded';
import CloseRounded from '@mui/icons-material/CloseRounded';
import MoreHorizRounded from '@mui/icons-material/MoreHorizRounded';
import CheckoutSteps from '../../components/checkout/CheckoutSteps';
import Spinner from '../../components/ui/Spinner';
import { useVerifyPayment } from '../../api/payments';
import { clearCart } from '../../features/cart/cartSlice';
import { formatCurrency } from '../../utils/formatters';

export default function PaymentResult() {
  const [params] = useSearchParams();
  const dispatch = useDispatch();
  const gateway = params.get('gateway');
  const reference = params.get('reference');
  const cartId = params.get('cartId');
  const orderIdParam = params.get('orderId');

  const verify = useVerifyPayment();
  const [result, setResult] = useState(null);
  const [checking, setChecking] = useState(true);
  const timer = useRef(null);

  const runVerify = useCallback(() => {
    setChecking(true);
    verify.mutate(
      { gateway, reference, cartId: cartId || undefined },
      {
        onSuccess: (data) => {
          setResult(data);
          setChecking(false);
          if (data?.status === 'successful') dispatch(clearCart());
          if (data?.status === 'pending' && data?.polling?.shouldPoll && data?.polling?.attemptsRemaining > 0) {
            timer.current = window.setTimeout(runVerify, data.polling.intervalMs || 4000);
          }
        },
        onError: () => setChecking(false),
      }
    );
  }, [gateway, reference, cartId, dispatch, verify]);

  useEffect(() => {
    if (gateway && reference) runVerify();
    return () => timer.current && window.clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gateway, reference]);

  const status = result?.status;
  const orderId = result?.order?._id || orderIdParam;
  const amount = result?.amount;

  let view = 'pending';
  if (status === 'successful') view = 'success';
  else if (status === 'failed' || status === 'refunded') view = 'failed';
  else if (verify.isError) view = 'failed';

  return (
    <div className="mx-auto max-w-md">
      <CheckoutSteps current={2} />
      <div className="card p-8 text-center">
        {view === 'pending' ? (
          <>
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-marigold text-brand">
              {checking ? <Spinner className="h-6 w-6" /> : <MoreHorizRounded style={{ fontSize: 32 }} />}
            </div>
            <h1 className="mt-5 text-2xl">Confirming payment</h1>
            <p className="mt-1 text-ink/60">
              Your bank has not confirmed yet. This page updates on its own, so you do not need to pay again.
            </p>
            <div className="mt-6 space-y-2">
              <button type="button" className="btn-primary w-full" onClick={runVerify} disabled={checking}>
                Check again
              </button>
              {orderId ? (
                <Link to={`/account/orders/${orderId}`} className="btn-secondary w-full">
                  View order
                </Link>
              ) : null}
            </div>
          </>
        ) : view === 'success' ? (
          <>
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-leaf text-white">
              <CheckRounded style={{ fontSize: 34 }} />
            </div>
            <h1 className="mt-5 text-2xl">Payment received</h1>
            <p className="mt-1 text-ink/60">
              {amount ? `${formatCurrency(amount)} paid` : 'Payment confirmed'}
              {orderId ? ` for order ${orderId.slice(-6).toUpperCase()}` : ''}. A receipt is in your transactions.
            </p>
            <div className="mt-6 space-y-2">
              {orderId ? (
                <Link to={`/account/orders/${orderId}`} className="btn-primary w-full">
                  View order
                </Link>
              ) : null}
              <Link to="/" className="btn-secondary w-full">
                Keep shopping
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-alert text-white">
              <CloseRounded style={{ fontSize: 34 }} />
            </div>
            <h1 className="mt-5 text-2xl">Payment failed</h1>
            <p className="mt-1 text-ink/60">
              Your bank declined the payment. You were not charged, and your order is still saved.
            </p>
            <div className="mt-6 space-y-2">
              <Link
                to={`/checkout/payment${orderId ? `?orderId=${orderId}` : ''}`}
                className="btn-primary w-full"
              >
                Try another method
              </Link>
              <Link to="/cart" className="btn-secondary w-full">
                Back to cart
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
