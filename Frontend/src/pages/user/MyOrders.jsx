import React, { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import PageTitle from '../../components/PageTitle';
import '../../OrderStyles/MyOrders.css';
import { accountService } from '../../services/account.service';
import { formatCurrency, formatDate, sentenceCase } from '../../utils/formatters';

const orderStatusChip = (status) => {
  switch (String(status)) {
    case 'Delivered':
      return 'nova-chip--success';
    case 'Cancelled':
      return 'nova-chip--danger';
    case 'Shipped':
      return 'nova-chip--info';
    case 'Processing':
      return 'nova-chip--warning';
    default:
      return 'nova-chip--muted';
  }
};

const paymentChip = (status) => {
  const value = String(status).toLowerCase();
  if (value === 'paid') return 'nova-chip--success';
  if (value === 'failed') return 'nova-chip--danger';
  if (value === 'refunded') return 'nova-chip--info';
  return 'nova-chip--warning';
};

const MyOrders = () => {
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPage: 1, total: 0 });
  const [filters, setFilters] = useState({
    status: '',
    paymentStatus: '',
    search: '',
    page: 1,
    limit: 10,
  });
  const deferredSearch = useDeferredValue(filters.search);
  const queryFilters = useMemo(
    () => ({
      ...filters,
      search: deferredSearch,
    }),
    [deferredSearch, filters]
  );

  useEffect(() => {
    const fetchOrders = async () => {
      setLoading(true);
      try {
        const data = await accountService.getMyOrders(queryFilters);
        setOrders(data?.data || []);
        setMeta(data?.meta || { page: 1, totalPage: 1, total: 0 });
      } catch (error) {
        toast.error(error.response?.data?.message || 'Unable to load orders');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [queryFilters]);

  return (
    <>
      <PageTitle title="My Orders" />
      <div className="my-orders-container page-shell page-stack">
        <div className="nova-page-head">
          <p className="nova-eyebrow">Orders</p>
          <h1>Every order you&apos;ve placed</h1>
          <p>Search, filter and follow each purchase from payment to doorstep.</p>
        </div>

        <div className="orders-filters">
          <input
            placeholder="Search item or promo"
            value={filters.search}
            onChange={(event) =>
              setFilters((prev) => ({
                ...prev,
                search: event.target.value,
                page: 1,
              }))
            }
          />
          <select
            value={filters.status}
            onChange={(event) =>
              setFilters((prev) => ({
                ...prev,
                status: event.target.value,
                page: 1,
              }))
            }
          >
            <option value="">All order statuses</option>
            <option value="PendingPayment">Pending payment</option>
            <option value="Processing">Processing</option>
            <option value="Shipped">Shipped</option>
            <option value="Delivered">Delivered</option>
            <option value="Cancelled">Cancelled</option>
          </select>
          <select
            value={filters.paymentStatus}
            onChange={(event) =>
              setFilters((prev) => ({
                ...prev,
                paymentStatus: event.target.value,
                page: 1,
              }))
            }
          >
            <option value="">All payment statuses</option>
            <option value="Pending">Pending</option>
            <option value="Paid">Paid</option>
            <option value="Failed">Failed</option>
            <option value="Refunded">Refunded</option>
          </select>
        </div>

        {loading ? (
          <p>Loading orders...</p>
        ) : orders.length === 0 ? (
          <div className="nova-card nova-card--pad no-orders">
            <p className="no-order-message">You haven&apos;t placed any orders yet.</p>
          </div>
        ) : (
          <div className="nova-table-wrap">
            <table className="nova-table orders-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Status</th>
                  <th>Payment</th>
                  <th>Total</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order._id}>
                    <td data-label="Order ID">#{order._id.slice(-8)}</td>
                    <td data-label="Status">
                      <span className={`nova-chip ${orderStatusChip(order.orderStatus)}`}>
                        {sentenceCase(order.orderStatus)}
                      </span>
                    </td>
                    <td data-label="Payment">
                      <span className={`nova-chip ${paymentChip(order.paymentInfo?.status || 'Pending')}`}>
                        {sentenceCase(order.paymentInfo?.status || 'Pending')}
                      </span>
                    </td>
                    <td data-label="Total">{formatCurrency(order.totalPrice)}</td>
                    <td data-label="Date">{formatDate(order.createdAt)}</td>
                    <td data-label="Action">
                      <Link className="nova-btn nova-btn--ghost nova-btn--sm" to={`/orders/${order._id}`}>
                        View details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && meta.totalPage > 1 ? (
          <div className="orders-pagination">
            <span>
              Page {meta.page || filters.page} of {meta.totalPage} {meta.total ? `(${meta.total} orders)` : ''}
            </span>
            <div className="orders-pagination-actions">
              <button
                type="button"
                className="nova-btn nova-btn--ghost nova-btn--sm"
                disabled={(meta.page || filters.page) <= 1}
                onClick={() =>
                  setFilters((prev) => ({ ...prev, page: Math.max(1, prev.page - 1) }))
                }
              >
                Previous
              </button>
              <button
                type="button"
                className="nova-btn nova-btn--ghost nova-btn--sm"
                disabled={(meta.page || filters.page) >= (meta.totalPage || 1)}
                onClick={() =>
                  setFilters((prev) => ({
                    ...prev,
                    page: Math.min(meta.totalPage || prev.page, prev.page + 1),
                  }))
                }
              >
                Next
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </>
  );
};

export default MyOrders;
