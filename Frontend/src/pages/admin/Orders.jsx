import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAdminOrders, useDashboard } from '../../api/admin';
import { formatCurrency, formatDate } from '../../utils/formatters';
import StatusPill from '../../components/ui/StatusPill';
import Pagination from '../../components/ui/Pagination';
import { HttpState, EmptyState } from '../../components/ui/states';

const FILTERS = [
  { label: 'All', value: '' },
  { label: 'Processing', value: 'Processing' },
  { label: 'Shipped', value: 'Shipped' },
  { label: 'Delivered', value: 'Delivered' },
  { label: 'Cancelled', value: 'Cancelled' },
];

export default function Orders() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const query = useAdminOrders({ status: status || undefined, page });
  const dashboard = useDashboard();
  const items = query.data?.items || [];
  const meta = query.data?.meta || {};

  // Per-status counts for the filter chips (matches the deck's "Processing 18").
  const statusCounts = {};
  (dashboard.data?.breakdowns?.orderStatus || []).forEach((s) => {
    statusCounts[String(s.label).toLowerCase()] = s.value;
  });
  const countFor = (value) =>
    value === '' ? dashboard.data?.overview?.orders : statusCounts[value.toLowerCase()];

  return (
    <div>
      <h1 className="font-display text-2xl font-extrabold text-brand">Orders</h1>

      <div className="mt-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const active = status === f.value;
          const count = countFor(f.value);
          return (
            <button
              key={f.value || 'all'}
              type="button"
              className={active ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}
              onClick={() => {
                setStatus(f.value);
                setPage(1);
              }}
            >
              {f.label}
              {count != null ? (
                <span className={active ? 'text-white/70' : 'text-ink/45'}>{count}</span>
              ) : null}
            </button>
          );
        })}
      </div>

      {query.isError ? (
        <div className="mt-6">
          <HttpState status={query.error?.response?.status} onRetry={query.refetch} />
        </div>
      ) : query.isLoading ? (
        <div className="card mt-4 h-72 animate-pulse" />
      ) : items.length === 0 ? (
        <div className="mt-6">
          <EmptyState title="No orders found" description="Nothing matches this filter yet." />
        </div>
      ) : (
        <>
          <div className="card mt-4 p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left">
                <thead>
                  <tr className="border-b border-line text-[12.5px] font-semibold text-ink/50">
                    <th className="px-5 py-3 font-semibold">Order</th>
                    <th className="px-5 py-3 font-semibold">Customer</th>
                    <th className="px-5 py-3 font-semibold">Placed</th>
                    <th className="px-5 py-3 font-semibold">Total</th>
                    <th className="px-5 py-3 font-semibold">Payment</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 text-right font-semibold">Manage</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((o) => (
                    <tr key={o._id} className="border-b border-line last:border-0">
                      <td className="px-5 py-3 text-brand">#{String(o._id).slice(-6)}</td>
                      <td className="px-5 py-3 text-ink/80">{o.user?.name || '—'}</td>
                      <td className="px-5 py-3 text-ink/70">{formatDate(o.createdAt)}</td>
                      <td className="px-5 py-3 text-ink">{formatCurrency(o.totalPrice)}</td>
                      <td className="px-5 py-3">
                        <StatusPill status={o.paymentInfo?.status} />
                      </td>
                      <td className="px-5 py-3">
                        <StatusPill status={o.orderStatus} />
                      </td>
                      <td className="px-5 py-3">
                        <div className="flex justify-end">
                          <Link to={`/admin/orders/${o._id}`} className="btn-secondary btn-sm">
                            Manage
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-4">
            <Pagination
              page={meta.page || page}
              totalPages={meta.totalPage || 1}
              onChange={setPage}
            />
          </div>
        </>
      )}
    </div>
  );
}
