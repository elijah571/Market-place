import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMyOrders } from '../../api/orders';
import StatusPill from '../../components/ui/StatusPill';
import { EmptyState, HttpState } from '../../components/ui/states';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { productImageUrl } from '../../utils/product';

const FILTERS = ['All', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

const shortId = (id = '') => (id.length > 10 ? `${id.slice(0, 6)}…${id.slice(-4)}` : id);

function Thumbs({ items = [] }) {
  const shown = items.slice(0, 3);
  const extra = items.length - shown.length;
  return (
    <div className="flex items-center -space-x-2">
      {shown.map((item, i) => (
        <img
          key={i}
          src={productImageUrl({ image: item.image })}
          alt={item.name}
          className="h-9 w-9 rounded-md border border-line bg-mist object-cover"
        />
      ))}
      {extra > 0 ? (
        <span className="grid h-9 w-9 place-items-center rounded-md border border-line bg-mist text-[11px] font-semibold text-ink/60">
          +{extra}
        </span>
      ) : null}
    </div>
  );
}

export default function MyOrders() {
  const [filter, setFilter] = useState('All');
  const params = filter === 'All' ? {} : { status: filter };
  const query = useMyOrders(params);

  const orders = query.data?.items || [];

  return (
    <div>
      <h1 className="font-display text-2xl font-extrabold text-brand">My orders</h1>

      <div className="mt-5 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-full px-4 py-1.5 text-[13px] font-semibold transition ${
              filter === f
                ? 'bg-brand text-white'
                : 'border border-line bg-white text-ink/70 hover:border-brand/40'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {query.isLoading ? (
          <div className="card h-64 animate-pulse" />
        ) : query.isError ? (
          <HttpState status={query.error?.response?.status} onRetry={query.refetch} />
        ) : orders.length === 0 ? (
          <EmptyState
            title="No orders yet"
            description={
              filter === 'All'
                ? 'When you place an order it will show up here.'
                : `You have no ${filter.toLowerCase()} orders.`
            }
            action={
              <Link to="/search" className="btn-primary">
                Start shopping
              </Link>
            }
          />
        ) : (
          <>
            {/* Desktop table */}
            <div className="card hidden overflow-hidden p-0 md:block">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-line text-[12.5px] uppercase tracking-wide text-ink/50">
                    <th className="px-5 py-3 font-semibold">Order</th>
                    <th className="px-5 py-3 font-semibold">Items</th>
                    <th className="px-5 py-3 font-semibold">Placed</th>
                    <th className="px-5 py-3 font-semibold">Total</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3" />
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order._id} className="border-b border-line last:border-0">
                      <td className="px-5 py-4 font-mono text-[12.5px] text-ink/70">
                        {shortId(order._id)}
                      </td>
                      <td className="px-5 py-4">
                        <Thumbs items={order.orderItems} />
                      </td>
                      <td className="px-5 py-4 text-[13px] text-ink/70">
                        {formatDate(order.createdAt)}
                      </td>
                      <td className="px-5 py-4 font-display font-bold text-brand">
                        {formatCurrency(order.totalPrice)}
                      </td>
                      <td className="px-5 py-4">
                        <StatusPill status={order.orderStatus} />
                      </td>
                      <td className="px-5 py-4 text-right">
                        <Link
                          to={`/account/orders/${order._id}`}
                          className="text-[13px] font-semibold text-brand hover:underline"
                        >
                          View
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="space-y-4 md:hidden">
              {orders.map((order) => (
                <div key={order._id} className="card p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[12.5px] text-ink/60">
                      {shortId(order._id)}
                    </span>
                    <StatusPill status={order.orderStatus} />
                  </div>
                  <div className="mt-3">
                    <Thumbs items={order.orderItems} />
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <div>
                      <p className="text-[12.5px] text-ink/50">{formatDate(order.createdAt)}</p>
                      <p className="font-display font-bold text-brand">
                        {formatCurrency(order.totalPrice)}
                      </p>
                    </div>
                    <Link
                      to={`/account/orders/${order._id}`}
                      className="btn-secondary btn-sm"
                    >
                      View
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
