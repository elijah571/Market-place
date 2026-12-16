import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDashboard } from '../../api/admin';
import { formatCurrency } from '../../utils/formatters';
import { productId } from '../../utils/product';
import StatusPill from '../../components/ui/StatusPill';
import { HttpState } from '../../components/ui/states';

function StatCard({ label, value, sub }) {
  return (
    <div className="card p-5">
      <p className="text-[12.5px] text-ink/50">{label}</p>
      <p className="mt-1 font-display text-2xl text-ink">{value}</p>
      {sub ? <p className="mt-1 text-[12.5px] text-ink/50">{sub}</p> : null}
    </div>
  );
}

export default function Dashboard() {
  const query = useDashboard();
  const [range, setRange] = useState('12');

  if (query.isLoading) {
    return (
      <div>
        <h1 className="font-display text-2xl font-extrabold text-brand">Dashboard</h1>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card h-28 animate-pulse" />
          ))}
        </div>
        <div className="card mt-4 h-64 animate-pulse" />
      </div>
    );
  }

  if (query.isError) {
    return (
      <div>
        <h1 className="font-display text-2xl font-extrabold text-brand">Dashboard</h1>
        <div className="mt-6">
          <HttpState status={query.error?.response?.status} onRetry={query.refetch} />
        </div>
      </div>
    );
  }

  const data = query.data || {};
  const overview = data.overview || {};
  const breakdowns = data.breakdowns || {};
  const spotlight = data.spotlight || {};
  const salesTrend = data.charts?.salesTrend || [];

  const waitingToShip =
    (breakdowns.orderStatus || []).find((s) => String(s.label).toLowerCase() === 'processing')
      ?.value || 0;

  const maxOrders = Math.max(1, ...salesTrend.map((d) => d.orders || 0));

  const lowStockList =
    (spotlight.recentProducts && spotlight.recentProducts.length
      ? spotlight.recentProducts
      : spotlight.topViewedProducts) || [];

  const recentOrders = spotlight.recentOrders || [];

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-extrabold text-brand">Dashboard</h1>
        <select
          className="field w-auto"
          value={range}
          onChange={(e) => setRange(e.target.value)}
          aria-label="Date range"
        >
          <option value="12">Last 12 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
        </select>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Revenue" value={formatCurrency(overview.totalRevenue)} />
        <StatCard
          label="Orders"
          value={overview.orders ?? 0}
          sub={`${waitingToShip} waiting to ship`}
        />
        <StatCard label="Customers" value={overview.users ?? 0} />
        <StatCard
          label="Products"
          value={overview.products ?? 0}
          sub={`${overview.lowStockProducts ?? 0} low on stock`}
        />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <h2 className="font-display text-lg text-ink">Daily orders</h2>
          {salesTrend.length === 0 ? (
            <p className="mt-6 text-[12.5px] text-ink/50">No sales data yet.</p>
          ) : (
            <div className="mt-6 flex h-48 items-end gap-1.5">
              {salesTrend.map((d, i) => {
                const isLast = i === salesTrend.length - 1;
                const height = Math.round(((d.orders || 0) / maxOrders) * 100);
                return (
                  <div key={d.label || i} className="flex flex-1 flex-col items-center gap-1">
                    <div
                      className={`w-full rounded-t ${isLast ? 'bg-marigold' : 'bg-brand'}`}
                      style={{ height: `${Math.max(height, 2)}%` }}
                      title={`${d.label}: ${d.orders} orders`}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="card p-5">
          <h2 className="font-display text-lg text-ink">Low stock</h2>
          {lowStockList.length === 0 ? (
            <p className="mt-4 text-[12.5px] text-ink/50">Nothing running low.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {lowStockList.slice(0, 6).map((p) => (
                <li key={productId(p)} className="flex items-center justify-between gap-3">
                  <span className="truncate text-sm text-ink">{p.name}</span>
                  <span className="pill-processing shrink-0">{p.stock ?? 0} left</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="card mt-4 p-5">
        <h2 className="font-display text-lg text-ink">Recent orders</h2>
        {recentOrders.length === 0 ? (
          <p className="mt-4 text-[12.5px] text-ink/50">No orders yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left">
              <thead>
                <tr className="text-[12.5px] font-semibold text-ink/50">
                  <th className="pb-3 pr-4 font-semibold">Order</th>
                  <th className="pb-3 pr-4 font-semibold">Customer</th>
                  <th className="pb-3 pr-4 font-semibold">Total</th>
                  <th className="pb-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((o) => (
                  <tr key={o._id} className="border-b border-line last:border-0">
                    <td className="py-3 pr-4">
                      <Link to={`/admin/orders/${o._id}`} className="text-brand hover:underline">
                        #{String(o._id).slice(-6)}
                      </Link>
                    </td>
                    <td className="py-3 pr-4 text-ink/80">{o.user?.name || '—'}</td>
                    <td className="py-3 pr-4 text-ink">{formatCurrency(o.totalPrice)}</td>
                    <td className="py-3">
                      <StatusPill status={o.orderStatus} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
