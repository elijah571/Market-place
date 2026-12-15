import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import PageTitle from '../../components/PageTitle';
import '../../OrderStyles/OrderDetails.css';
import { accountService } from '../../services/account.service';
import { formatCurrency, formatDate, sentenceCase } from '../../utils/formatters';

const orderStatuses = ['PendingPayment', 'Processing', 'Shipped', 'Delivered'];

const statusCopy = {
  PendingPayment: 'We are waiting for your payment to clear.',
  Processing: 'Your order is being prepared for dispatch.',
  Shipped: 'Your parcel is on its way to you.',
  Delivered: 'Your order has arrived. Enjoy!',
};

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

const OrderDetails = () => {
  const { id } = useParams();
  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState(null);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const data = await accountService.getOrderDetails(id);
        setOrder(data?.data || null);
      } catch (error) {
        toast.error(error.response?.data?.message || 'Unable to load order');
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <>
        <div className="page-shell page-shell--narrow">
          <p style={{ textAlign: 'center' }}>Loading order...</p>
        </div>
      </>
    );
  }

  if (!order) {
    return (
      <>
        <div className="page-shell page-shell--narrow">
          <p style={{ textAlign: 'center' }}>Order not found</p>
        </div>
      </>
    );
  }

  const currentStatusIndex = orderStatuses.indexOf(order.orderStatus);

  return (
    <>
      <PageTitle title={`Order ${order._id.slice(-6)}`} />
      <div className="order-box page-shell page-stack">
        <div className="nova-page-head order-head">
          <div>
            <p className="nova-eyebrow">Order #{order._id.slice(-8)}</p>
            <h1>{statusCopy[order.orderStatus] || 'Here is your order summary'}</h1>
            <p>Placed on {formatDate(order.createdAt)}</p>
          </div>
          <span className={`nova-chip ${orderStatusChip(order.orderStatus)}`}>
            {sentenceCase(order.orderStatus)}
          </span>
        </div>

        <div className="order-layout">
          <div className="order-main">
            <section className="nova-card nova-card--pad">
              <h2 className="order-card-title">Delivery progress</h2>
              <div className="nova-timeline">
                {orderStatuses.map((status, index) => (
                  <div
                    key={status}
                    className={`nova-timeline-item ${currentStatusIndex >= index ? 'is-done' : ''}`}
                  >
                    <span className="nova-timeline-dot" />
                    <div>
                      <h4>{sentenceCase(status)}</h4>
                      <span>{statusCopy[status]}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="nova-card nova-card--pad">
              <h2 className="order-card-title">Items in this order</h2>
              <ul className="order-items">
                {order.orderItems.map((item) => (
                  <li className="order-item" key={`${item.product}-${item.variantId || ''}`}>
                    <img src={item.image} alt={item.name} className="item-img" />
                    <div className="order-item-info">
                      <strong>{item.name}</strong>
                      <span>Qty {item.quantity}</span>
                    </div>
                    <span className="order-item-price">{formatCurrency(item.price)}</span>
                  </li>
                ))}
              </ul>
            </section>

            {(order.statusTimeline || []).length > 0 ? (
              <section className="nova-card nova-card--pad">
                <h2 className="order-card-title">Activity</h2>
                <div className="nova-timeline">
                  {order.statusTimeline.map((entry, index) => (
                    <div
                      key={`${entry.type}-${entry.status}-${entry.createdAt || index}`}
                      className="nova-timeline-item is-done"
                    >
                      <span className="nova-timeline-dot" />
                      <div>
                        <h4>
                          {sentenceCase(entry.type)}: {sentenceCase(entry.status)}
                        </h4>
                        <span>{entry.note || 'Status updated'}</span>
                        <span className="order-activity-date">{formatDate(entry.createdAt)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}
          </div>

          <aside className="order-side">
            <section className="nova-card nova-card--pad order-summary-card">
              <h2 className="order-card-title">Payment</h2>
              <div className="order-summary-row">
                <span>Payment status</span>
                <strong>{sentenceCase(order.paymentInfo?.status || 'Pending')}</strong>
              </div>
              <div className="order-summary-row order-summary-total">
                <span>Total</span>
                <strong>{formatCurrency(order.totalPrice)}</strong>
              </div>
              {order.promoCode ? (
                <div className="order-summary-row">
                  <span>Promo applied</span>
                  <strong>{order.promoCode}</strong>
                </div>
              ) : null}
            </section>

            <section className="nova-card nova-card--pad">
              <h2 className="order-card-title">Shipping to</h2>
              <p className="order-address">
                {order.shippingInfo.address}, {order.shippingInfo.city}, {order.shippingInfo.state},{' '}
                {order.shippingInfo.country}
              </p>
              {order.deliveredAt ? (
                <p className="order-address-note">
                  Delivered on {formatDate(order.deliveredAt)}
                </p>
              ) : null}
            </section>
          </aside>
        </div>
      </div>
    </>
  );
};

export default OrderDetails;
