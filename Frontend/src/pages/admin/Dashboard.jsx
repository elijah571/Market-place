import { useState } from 'react';
import { Link } from 'react-router-dom';
import TrendingUpRounded from '@mui/icons-material/TrendingUpRounded';
import ShoppingBagRounded from '@mui/icons-material/ShoppingBagRounded';
import GroupRounded from '@mui/icons-material/GroupRounded';
import Inventory2Rounded from '@mui/icons-material/Inventory2Rounded';
import { useDashboard } from '../../api/admin';
import { formatCurrency } from '../../utils/formatters';
import { productId, productImageUrl } from '../../utils/product';
import ProductImage from '../../components/product/ProductImage';
import StatusPill from '../../components/ui/StatusPill';
import { HttpState } from '../../components/ui/states';

const toNumber = (value) => Number(String(value ?? 0).replace(/[^0-9.-]/g, '')) || 0;

function StatCard({ label, value, sub, icon: Icon }) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <p className="text-[12.5px] text-ink/50">{label}</p>
        {Icon ? (
          <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-soft text-brand">
            <Icon style={{ fontSize: 18 }} />
          </span>
        ) : null}
      </div>
      <p className="mt-2 font-display text-2xl font-bold text-ink">{value}</p>
      {sub ? <p className="mt-1 text-[12.5px] text-ink/50">{sub}</p> : null}
    </div>
  );
}

const BAR_COLORS = {
  delivered: 'bg-leaf',
  paid: 'bg-leaf',
  successful: 'bg-leaf',
  processing: 'bg-marigold',
  pending: 'bg-marigold',
  shipped: 'bg-brand',
  refunded: 'bg-brand',
  cancelled: 'bg-alert',
  failed: 'bg-alert',
};

function BreakdownCard({ title, items = [], emptyLabel = 'No data yet.' }) {
  const total = items.reduce((sum, i) => sum + (i.value || 0), 0);
  return (
    <div className="card p-5">
      <h2 className="font-display text-lg text-ink">{title}</h2>
      {items.length === 0 ? (
        <p className="mt-4 text-[12.5px] text-ink/50">{emptyLabel}</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {items.map((item) => {
            const pct = total ? Math.round((item.value / total) * 100) : 0;
            const color = BAR_COLORS[String(item.label).toLowerCase()] || 'bg-brand';
            return (
              <li key={item.label}>
                <div className="mb-1 flex items-center justify-between text-[12.5px]">
                  <span className="capitalize text-ink/70">{item.label}</span>
                  <span className="font-semibold text-ink">{item.value}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-mist">
                  <div className={`h-full ${color}`} style={{ width: `${Math.max(pct, 3)}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default function Dashboard() {
  const query = useDashboard();
  const [range, setRange] = useState('12');

  if (query.isLoading) {
    return (
      <div>
        <h1 className="text-2xl">Dashboard</h1>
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
        <h1 className="text-2xl">Dashboard</h1>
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

  const lowStockList = (
    (spotlight.recentProducts?.length ? spotlight.recentProducts : spotlight.topViewedProducts) || []
  )
    .slice()
    .sort((a, b) => (a.stock ?? 0) - (b.stock ?? 0))
    .slice(0, 6);

  const recentOrders = spotlight.recentOrders || [];
  const topProducts = (
    spotlight.topSellingProducts?.length ? spotlight.topSellingProducts : spotlight.topViewedProducts
  ) || [];
  const recentUsers = spotlight.recentUsers || [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl">Dashboard</h1>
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

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Revenue"
          value={formatCurrency(toNumber(overview.totalRevenue))}
          sub={`Avg order ${formatCurrency(toNumber(overview.averageOrderValue))}`}
          icon={TrendingUpRounded}
        />
        <StatCard
          label="Orders"
          value={overview.orders ?? 0}
          sub={`${waitingToShip} waiting to ship`}
          icon={ShoppingBagRounded}
        />
        <StatCard
          label="Customers"
          value={overview.users ?? 0}
          sub={`${recentUsers.length} recent`}
          icon={GroupRounded}
        />
        <StatCard
          label="Products"
          value={overview.products ?? 0}
          sub={`${overview.lowStockProducts ?? 0} low on stock`}
          icon={Inventory2Rounded}
        />
      </div>

      {/* Sales trend + low stock */}
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg text-ink">Daily orders</h2>
            <span className="text-[12.5px] text-ink/50">
              Discounts given {formatCurrency(toNumber(overview.totalDiscounts))}
            </span>
          </div>
          {salesTrend.length === 0 ? (
            <div className="mt-6 grid h-40 place-items-center text-[12.5px] text-ink/50">
              No sales in this period yet.
            </div>
          ) : (
            <>
              <div className="mt-6 flex h-44 items-end gap-1.5">
                {salesTrend.map((d, i) => {
                  const isLast = i === salesTrend.length - 1;
                  const height = Math.round(((d.orders || 0) / maxOrders) * 100);
                  return (
                    <div key={d.label || i} className="flex flex-1 flex-col items-center">
                      <div
                        className={`w-full rounded-t ${isLast ? 'bg-marigold' : 'bg-brand'}`}
                        style={{ height: `${Math.max(height, 2)}%` }}
                        title={`${d.label}: ${d.orders} orders · ${formatCurrency(toNumber(d.revenue))}`}
                      />
                    </div>
                  );
                })}
              </div>
              <div className="mt-2 flex gap-1.5">
                {salesTrend.map((d, i) => (
                  <span key={i} className="flex-1 text-center text-[10px] text-ink/40">
                    {String(d.label || '').slice(-2)}
                  </span>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="card p-5">
          <h2 className="font-display text-lg text-ink">Low stock</h2>
          {lowStockList.length === 0 ? (
            <p className="mt-4 text-[12.5px] text-ink/50">Nothing running low.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {lowStockList.map((p) => (
                <li key={productId(p)} className="flex items-center gap-3">
                  <ProductImage src={productImageUrl(p)} alt={p.name} seed={productId(p)} className="h-9 w-9 shrink-0" rounded={8} />
                  <span className="min-w-0 flex-1 truncate text-[13px] text-ink">{p.name}</span>
                  <span
                    className={`shrink-0 ${(p.stock ?? 0) <= 5 ? 'pill-processing' : 'pill-neutral'}`}
                  >
                    {p.stock ?? 0} left
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Breakdowns */}
      <div className="grid gap-4 lg:grid-cols-3">
        <BreakdownCard
          title="Orders by status"
          items={breakdowns.orderStatus || []}
          emptyLabel="No orders yet."
        />
        <BreakdownCard
          title="Payments by state"
          items={breakdowns.paymentStatus || []}
          emptyLabel="No payments yet."
        />
        <BreakdownCard
          title="Catalogue by category"
          items={breakdowns.categories || []}
          emptyLabel="No products yet."
        />
      </div>

      {/* Recent orders */}
      <div className="card p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg text-ink">Recent orders</h2>
          <Link to="/admin/orders" className="text-[12.5px] font-semibold text-brand hover:underline">
            View all
          </Link>
        </div>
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
                      <Link to={`/admin/orders/${o._id}`} className="font-semibold text-brand hover:underline">
                        #{String(o._id).slice(-6).toUpperCase()}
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

      {/* Top products + recent customers */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="font-display text-lg text-ink">Top products</h2>
          {topProducts.length === 0 ? (
            <p className="mt-4 text-[12.5px] text-ink/50">No product activity yet.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {topProducts.slice(0, 5).map((p) => (
                <li key={productId(p)} className="flex items-center gap-3">
                  <ProductImage src={productImageUrl(p)} alt={p.name} seed={productId(p)} className="h-10 w-10 shrink-0" rounded={8} />
                  <div className="min-w-0 flex-1">
                    <Link to={`/admin/products/${productId(p)}/edit`} className="block truncate text-[13px] font-semibold text-ink hover:text-brand">
                      {p.name}
                    </Link>
                    <span className="text-[12px] text-ink/50">
                      {p.viewCount != null ? `${p.viewCount} views` : p.category}
                    </span>
                  </div>
                  <span className="shrink-0 font-display text-[13px] font-bold text-brand">
                    {formatCurrency(p.price)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg text-ink">Recent customers</h2>
            <Link to="/admin/users" className="text-[12.5px] font-semibold text-brand hover:underline">
              View all
            </Link>
          </div>
          {recentUsers.length === 0 ? (
            <p className="mt-4 text-[12.5px] text-ink/50">No customers yet.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {recentUsers.slice(0, 5).map((u) => (
                <li key={u._id} className="flex items-center gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand text-[12px] font-bold text-white">
                    {(u.name || '?').slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <Link to={`/admin/users/${u._id}`} className="block truncate text-[13px] font-semibold text-ink hover:text-brand">
                      {u.name}
                    </Link>
                    <span className="block truncate text-[12px] text-ink/50">{u.email}</span>
                  </div>
                  <span className={u.role === 'admin' ? 'pill-processing shrink-0' : 'pill-neutral shrink-0'}>
                    {u.role}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
