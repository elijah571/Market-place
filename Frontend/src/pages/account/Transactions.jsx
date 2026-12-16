import { Link } from 'react-router-dom';
import { useMyTransactions } from '../../api/payments';
import StatusPill from '../../components/ui/StatusPill';
import { EmptyState, HttpState } from '../../components/ui/states';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

const shortId = (id = '') => (id.length > 10 ? `${id.slice(0, 6)}…${id.slice(-4)}` : id);

export default function Transactions() {
  const query = useMyTransactions();
  const items = query.data?.items || [];

  return (
    <div>
      <h1 className="font-display text-2xl font-extrabold text-brand">Transactions</h1>

      <div className="mt-6">
        {query.isLoading ? (
          <div className="card h-64 animate-pulse" />
        ) : query.isError ? (
          <HttpState status={query.error?.response?.status} onRetry={query.refetch} />
        ) : items.length === 0 ? (
          <EmptyState
            title="No transactions yet"
            description="Payments you make will be listed here."
          />
        ) : (
          <>
            {/* Desktop table */}
            <div className="card hidden overflow-hidden p-0 md:block">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-line text-[12.5px] uppercase tracking-wide text-ink/50">
                    <th className="px-5 py-3 font-semibold">Reference</th>
                    <th className="px-5 py-3 font-semibold">Order</th>
                    <th className="px-5 py-3 font-semibold">Method</th>
                    <th className="px-5 py-3 font-semibold">Date</th>
                    <th className="px-5 py-3 font-semibold">Amount</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((tx) => (
                    <tr key={tx._id} className="border-b border-line last:border-0">
                      <td className="px-5 py-4 font-mono text-[12.5px] text-ink/70">
                        {tx.reference}
                      </td>
                      <td className="px-5 py-4 text-[13px]">
                        {tx.order?._id ? (
                          <Link
                            to={`/account/orders/${tx.order._id}`}
                            className="font-mono text-brand hover:underline"
                          >
                            {shortId(tx.order._id)}
                          </Link>
                        ) : (
                          <span className="text-ink/40">—</span>
                        )}
                      </td>
                      <td className="px-5 py-4 text-[13px] capitalize text-ink/70">
                        {tx.gateway}
                      </td>
                      <td className="px-5 py-4 text-[13px] text-ink/70">
                        {formatDateTime(tx.createdAt)}
                      </td>
                      <td className="px-5 py-4 font-display font-bold text-brand">
                        {formatCurrency(tx.amount, tx.currency)}
                      </td>
                      <td className="px-5 py-4">
                        <StatusPill status={tx.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="space-y-4 md:hidden">
              {items.map((tx) => (
                <div key={tx._id} className="card p-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[12.5px] text-ink/60">{tx.reference}</span>
                    <StatusPill status={tx.status} />
                  </div>
                  <div className="mt-3 flex items-center justify-between">
                    <div className="text-[12.5px] text-ink/50">
                      <p className="capitalize">{tx.gateway}</p>
                      <p>{formatDateTime(tx.createdAt)}</p>
                    </div>
                    <span className="font-display font-bold text-brand">
                      {formatCurrency(tx.amount, tx.currency)}
                    </span>
                  </div>
                  {tx.order?._id ? (
                    <Link
                      to={`/account/orders/${tx.order._id}`}
                      className="mt-3 inline-block text-[13px] font-semibold text-brand hover:underline"
                    >
                      View order
                    </Link>
                  ) : null}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
