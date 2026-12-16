import { useAbandonedCarts } from '../../api/admin';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { HttpState, EmptyState } from '../../components/ui/states';

function StatCard({ label, value, sub }) {
  return (
    <div className="card p-5">
      <p className="text-[12.5px] text-ink/50">{label}</p>
      <p className="mt-1 font-display text-2xl text-ink">{value}</p>
      {sub ? <p className="mt-1 text-[12.5px] text-ink/50">{sub}</p> : null}
    </div>
  );
}

const relativeActivity = (cart) => {
  const hours = cart.hoursSinceLastActivity;
  if (hours == null) return formatDate(cart.lastActivityAt);
  if (hours < 1) return 'Just now';
  if (hours < 24) return `${Math.round(hours)} hours ago`;
  if (hours < 48) return 'Yesterday';
  return formatDate(cart.lastActivityAt);
};

export default function AbandonedCarts() {
  const query = useAbandonedCarts();
  const items = query.data?.items || [];
  const meta = query.data?.meta || {};

  const totalValue = items.reduce((sum, c) => sum + (c.summary?.totalPrice || 0), 0);
  const count = meta.results ?? items.length;
  const average = count > 0 ? totalValue / count : 0;

  return (
    <div>
      <h1 className="font-display text-2xl font-extrabold text-brand">Abandoned carts</h1>

      {query.isError ? (
        <div className="mt-6">
          <HttpState status={query.error?.response?.status} onRetry={query.refetch} />
        </div>
      ) : query.isLoading ? (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="card h-28 animate-pulse" />
            ))}
          </div>
          <div className="card mt-4 h-64 animate-pulse" />
        </>
      ) : (
        <>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <StatCard label="Carts" value={count} sub="Past 7 days" />
            <StatCard label="Value left behind" value={formatCurrency(totalValue)} />
            <StatCard label="Average cart" value={formatCurrency(average)} />
          </div>

          {items.length === 0 ? (
            <div className="mt-6">
              <EmptyState
                title="No abandoned carts"
                description="Nothing left behind in the past 7 days."
              />
            </div>
          ) : (
            <div className="card mt-4 p-0">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left">
                  <thead>
                    <tr className="border-b border-line text-[12.5px] font-semibold text-ink/50">
                      <th className="px-5 py-3 font-semibold">Customer</th>
                      <th className="px-5 py-3 font-semibold">Items</th>
                      <th className="px-5 py-3 font-semibold">Value</th>
                      <th className="px-5 py-3 font-semibold">Last activity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((cart) => (
                      <tr key={cart._id} className="border-b border-line last:border-0">
                        <td className="px-5 py-3">
                          <div className="text-sm text-ink">{cart.user?.name || '—'}</div>
                          <div className="text-[12.5px] text-ink/50">{cart.user?.email || ''}</div>
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-1.5">
                            {(cart.items || []).slice(0, 4).map((it, i) =>
                              it.image ? (
                                <img
                                  key={i}
                                  src={it.image}
                                  alt={it.name}
                                  className="h-9 w-9 rounded-[8px] bg-mist object-cover"
                                />
                              ) : (
                                <span
                                  key={i}
                                  className="h-9 w-9 rounded-[8px] bg-mist"
                                  aria-hidden
                                />
                              ),
                            )}
                            {(cart.items || []).length > 4 ? (
                              <span className="text-[12.5px] text-ink/50">
                                +{cart.items.length - 4}
                              </span>
                            ) : null}
                          </div>
                        </td>
                        <td className="px-5 py-3 text-ink">
                          {formatCurrency(cart.summary?.totalPrice)}
                        </td>
                        <td className="px-5 py-3 text-ink/70">{relativeActivity(cart)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <p className="mt-3 text-[12.5px] text-ink/50">
            Read-only — the API has no reminder action.
          </p>
        </>
      )}
    </div>
  );
}
