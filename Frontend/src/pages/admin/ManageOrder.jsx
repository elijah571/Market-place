import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  useAdminOrder,
  useUpdateOrderStatus,
  useDeleteOrder,
} from '../../api/admin';
import { formatCurrency } from '../../utils/formatters';
import StatusPill from '../../components/ui/StatusPill';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import ProductImage from '../../components/product/ProductImage';
import { HttpState } from '../../components/ui/states';

const STATUS_OPTIONS = ['Processing', 'Shipped', 'Delivered', 'Cancelled'];

export default function ManageOrder() {
  const { id } = useParams();
  const navigate = useNavigate();

  const query = useAdminOrder(id);
  const updateStatus = useUpdateOrderStatus();
  const deleteOrder = useDeleteOrder();

  const [status, setStatus] = useState('');
  const [seededId, setSeededId] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const order = query.data;

  // Seed the status select once the order arrives (adjust-state-during-render pattern).
  if (order && order._id !== seededId) {
    setSeededId(order._id);
    setStatus(order.orderStatus || '');
  }

  if (query.isLoading) {
    return (
      <div>
        <h1 className="font-display text-2xl font-extrabold text-brand">Order</h1>
        <div className="card mt-6 h-72 animate-pulse" />
      </div>
    );
  }

  if (query.isError || !order) {
    return (
      <div>
        <h1 className="font-display text-2xl font-extrabold text-brand">Order</h1>
        <div className="mt-6">
          <HttpState status={query.error?.response?.status} onRetry={query.refetch} />
        </div>
      </div>
    );
  }

  const ship = order.shippingInfo || {};

  const handleUpdate = async () => {
    try {
      await updateStatus.mutateAsync({ id, status });
      toast.success('Order updated');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not update order.');
    }
  };

  const handleDelete = async () => {
    try {
      await deleteOrder.mutateAsync(id);
      toast.success('Order deleted');
      navigate('/admin/orders');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Could not delete order.');
      setConfirmOpen(false);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-display text-2xl font-extrabold text-brand">
          Order #{String(order._id).slice(-6)}
        </h1>
        <StatusPill status={order.orderStatus} />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="card p-0">
            <h2 className="px-5 pt-5 font-display text-lg text-ink">Items</h2>
            <div className="overflow-x-auto">
              <table className="mt-4 w-full min-w-[480px] text-left">
                <thead>
                  <tr className="border-b border-line text-[12.5px] font-semibold text-ink/50">
                    <th className="px-5 py-3 font-semibold">Item</th>
                    <th className="px-5 py-3 font-semibold">Qty</th>
                    <th className="px-5 py-3 text-right font-semibold">Price</th>
                  </tr>
                </thead>
                <tbody>
                  {(order.orderItems || []).map((it, i) => (
                    <tr key={it.product || i} className="border-b border-line last:border-0">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <ProductImage
                            src={it.image}
                            alt={it.name}
                            seed={it.product || it.name}
                            className="h-10 w-10 shrink-0"
                            rounded={8}
                          />
                          <div className="min-w-0">
                            <span className="block truncate text-ink">{it.name}</span>
                            {it.selectedColor || it.selectedSize ? (
                              <span className="text-[12px] capitalize text-ink/50">
                                {[it.selectedColor, it.selectedSize].filter(Boolean).join(' · ')}
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-ink/80">{it.quantity}</td>
                      <td className="px-5 py-3 text-right text-ink">{formatCurrency(it.price)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="card p-5">
              <h2 className="font-display text-lg text-ink">Customer</h2>
              <dl className="mt-3 space-y-1.5 text-sm">
                <div className="text-ink">{order.user?.name || '—'}</div>
                <div className="text-ink/70">{order.user?.email || '—'}</div>
                <div className="text-ink/70">{ship.phoneNo || '—'}</div>
              </dl>
            </div>
            <div className="card p-5">
              <h2 className="font-display text-lg text-ink">Deliver to</h2>
              <address className="mt-3 not-italic text-sm text-ink/70">
                {ship.address ? <div>{ship.address}</div> : null}
                <div>
                  {[ship.city, ship.state].filter(Boolean).join(', ')}
                  {ship.pinCode ? ` ${ship.pinCode}` : ''}
                </div>
                {ship.country ? <div>{ship.country}</div> : null}
              </address>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="card p-5">
            <h2 className="font-display text-lg text-ink">Update status</h2>
            <label className="field-label mt-3" htmlFor="order-status">
              New status
            </label>
            <select
              id="order-status"
              className="field"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn-primary mt-4 w-full"
              onClick={handleUpdate}
              disabled={updateStatus.isPending}
            >
              {updateStatus.isPending ? 'Updating…' : 'Update order'}
            </button>
          </div>

          <div className="card p-5">
            <h2 className="font-display text-lg text-ink">Payment</h2>
            <div className="mt-3 flex items-center justify-between text-sm">
              <span className="text-ink/60">Total</span>
              <span className="font-display text-lg text-ink">
                {formatCurrency(order.totalPrice)}
              </span>
            </div>
            <div className="mt-3 flex items-center justify-between text-sm">
              <span className="text-ink/60">State</span>
              <StatusPill status={order.paymentInfo?.status} />
            </div>
          </div>

          <div className="card p-5">
            <h2 className="font-display text-lg text-ink">Delete order</h2>
            <p className="mt-2 text-[12.5px] text-ink/50">Removes the record permanently.</p>
            <button
              type="button"
              className="btn-destructive mt-4 w-full"
              onClick={() => setConfirmOpen(true)}
              disabled={deleteOrder.isPending}
            >
              Delete order
            </button>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Delete order?"
        description="Removes the record permanently. This cannot be undone."
        confirmLabel="Delete"
        cancelLabel="Keep"
        destructive
        busy={deleteOrder.isPending}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
