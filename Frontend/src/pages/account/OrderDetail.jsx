import { Link, useParams } from 'react-router-dom';
import CheckRounded from '@mui/icons-material/CheckRounded';
import ArrowBackRounded from '@mui/icons-material/ArrowBackRounded';
import { useOrder } from '../../api/orders';
import StatusPill from '../../components/ui/StatusPill';
import { HttpState } from '../../components/ui/states';
import { formatCurrency, formatDate, formatDateTime } from '../../utils/formatters';
import { productImageUrl } from '../../utils/product';

const shortId = (id = '') => (id.length > 10 ? id.slice(-8).toUpperCase() : id.toUpperCase());

function buildSteps(order) {
  const paid = Boolean(order.paidAt) || order.paymentInfo?.status === 'Paid';
  const status = order.orderStatus;
  const shipped = ['Shipped', 'Delivered'].includes(status);
  const delivered = status === 'Delivered' || Boolean(order.deliveredAt);

  return [
    { label: 'Order placed', at: order.createdAt, done: true },
    { label: 'Paid', at: order.paidAt, done: paid },
    { label: 'Shipped', at: shipped ? order.updatedAt : null, done: shipped },
    { label: 'Delivered', at: order.deliveredAt, done: delivered },
  ];
}

export default function OrderDetail() {
  const { id } = useParams();
  const query = useOrder(id);

  if (query.isLoading) {
    return (
      <div>
        <h1 className="font-display text-2xl font-extrabold text-brand">Order</h1>
        <div className="card mt-6 h-64 animate-pulse" />
      </div>
    );
  }

  if (query.isError) {
    return (
      <div>
        <h1 className="font-display text-2xl font-extrabold text-brand">Order</h1>
        <div className="mt-6">
          <HttpState status={query.error?.response?.status} onRetry={query.refetch} />
        </div>
      </div>
    );
  }

  const order = query.data;
  const steps = buildSteps(order);
  const ship = order.shippingInfo || {};

  return (
    <div>
      <Link
        to="/account/orders"
        className="mb-3 inline-flex items-center gap-1 text-[13px] font-semibold text-ink/60 hover:text-brand"
      >
        <ArrowBackRounded style={{ fontSize: 16 }} />
        Back to orders
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-extrabold text-brand">
          Order #{shortId(order._id)}
        </h1>
        <StatusPill status={order.orderStatus} />
      </div>
      <p className="mt-1 text-[12.5px] text-ink/50">Placed {formatDate(order.createdAt)}</p>

      {/* Timeline / stepper */}
      <div className="card mt-6 p-6">
        <ol className="flex flex-col gap-5 md:flex-row md:items-start md:gap-0">
          {steps.map((step, i) => (
            <li key={step.label} className="flex items-start gap-3 md:flex-1 md:flex-col md:items-center md:text-center">
              <div className="flex items-center md:w-full md:flex-col">
                <span
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-full ${
                    step.done ? 'bg-leaf text-white' : 'bg-mist text-ink/40'
                  }`}
                >
                  {step.done ? <CheckRounded style={{ fontSize: 18 }} /> : i + 1}
                </span>
                {i < steps.length - 1 ? (
                  <span
                    className={`hidden h-0.5 w-full md:block ${
                      steps[i + 1].done ? 'bg-leaf' : 'bg-line'
                    }`}
                  />
                ) : null}
              </div>
              <div className="md:mt-2">
                <p className="text-[13px] font-semibold text-ink">{step.label}</p>
                {step.at ? (
                  <p className="text-[12px] text-ink/50">{formatDate(step.at)}</p>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {/* Items table */}
        <div className="card overflow-hidden p-0 lg:col-span-2">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-line text-[12.5px] uppercase tracking-wide text-ink/50">
                <th className="px-5 py-3 font-semibold">Item</th>
                <th className="px-5 py-3 font-semibold">Qty</th>
                <th className="px-5 py-3 text-right font-semibold">Price</th>
              </tr>
            </thead>
            <tbody>
              {order.orderItems?.map((item, i) => (
                <tr key={i} className="border-b border-line last:border-0">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={productImageUrl({ image: item.image })}
                        alt={item.name}
                        className="h-12 w-12 rounded-md border border-line bg-mist object-cover"
                      />
                      <div className="min-w-0">
                        <p className="line-clamp-2 text-[13px] font-semibold text-ink">
                          {item.name}
                        </p>
                        {item.selectedColor || item.selectedSize ? (
                          <p className="text-[12px] text-ink/50">
                            {[item.selectedColor, item.selectedSize]
                              .filter(Boolean)
                              .join(' / ')}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-[13px] text-ink/70">{item.quantity}</td>
                  <td className="px-5 py-4 text-right font-semibold text-ink">
                    {formatCurrency(item.price * item.quantity)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Right column */}
        <div className="space-y-6">
          <div className="card p-5">
            <h2 className="font-display text-base font-bold text-ink">Delivery address</h2>
            <p className="mt-2 text-[13px] text-ink/70">
              {ship.address}
              <br />
              {[ship.city, ship.state].filter(Boolean).join(', ')}
              {ship.pinCode ? ` ${ship.pinCode}` : ''}
              <br />
              {ship.country}
            </p>
            {ship.phoneNo ? (
              <p className="mt-1 text-[12.5px] text-ink/50">{ship.phoneNo}</p>
            ) : null}
          </div>

          <div className="card p-5">
            <h2 className="font-display text-base font-bold text-ink">Payment</h2>
            <dl className="mt-3 space-y-2 text-[13px]">
              <div className="flex justify-between">
                <dt className="text-ink/60">Items subtotal</dt>
                <dd className="text-ink">{formatCurrency(order.itemPrice)}</dd>
              </div>
              {order.taxPrice ? (
                <div className="flex justify-between">
                  <dt className="text-ink/60">Tax</dt>
                  <dd className="text-ink">{formatCurrency(order.taxPrice)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between">
                <dt className="text-ink/60">Delivery</dt>
                <dd className="text-ink">{formatCurrency(order.shippingPrice)}</dd>
              </div>
              {order.discountPrice ? (
                <div className="flex justify-between">
                  <dt className="text-ink/60">Discount</dt>
                  <dd className="text-leaf">-{formatCurrency(order.discountPrice)}</dd>
                </div>
              ) : null}
              <div className="flex justify-between border-t border-line pt-2">
                <dt className="font-semibold text-ink">Total paid</dt>
                <dd className="font-display font-bold text-brand">
                  {formatCurrency(order.totalPrice)}
                </dd>
              </div>
            </dl>
            <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-[12.5px] text-ink/60">
              <span>
                {order.paymentInfo?.gateway || 'Payment'}
                {order.paidAt ? ` · ${formatDateTime(order.paidAt)}` : ''}
              </span>
              <StatusPill status={order.paymentInfo?.status} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
