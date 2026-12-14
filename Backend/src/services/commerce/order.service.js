import { AppError } from '../../utils/AppError.js';
import { restockInventoryForItems } from './cart.service.js';

const roundMoney = (value) => Number(Number(value || 0).toFixed(2));

export const PAYMENT_STATUS = {
  PENDING: 'Pending',
  PAID: 'Paid',
  FAILED: 'Failed',
  REFUNDED: 'Refunded',
};

// Fulfilment states that must never be reachable until payment is verified.
const PAID_REQUIRED_ORDER_STATUSES = new Set(['Processing', 'Shipped', 'Delivered']);

export const isOrderPaid = (paymentStatus) =>
  String(paymentStatus || '').toLowerCase() === PAYMENT_STATUS.PAID.toLowerCase();

/**
 * Pure guard for admin-driven order status changes. An order cannot advance into
 * any fulfilment state (Processing/Shipped/Delivered) unless its payment has
 * been verified server-side. Terminal states (Delivered/Cancelled) are locked.
 * Cancelling an unpaid order is always permitted.
 *
 * Throws AppError on an illegal transition; returns true when the transition is
 * allowed.
 */
export const assertOrderStatusTransition = ({
  currentStatus,
  requestedStatus,
  paymentStatus,
}) => {
  const current = String(currentStatus || '');
  const next = String(requestedStatus || '');

  if (current === 'Delivered') {
    throw new AppError('Order has already been delivered', 400);
  }

  if (current === 'Cancelled') {
    throw new AppError('Cancelled orders can no longer change status', 400);
  }

  if (PAID_REQUIRED_ORDER_STATUSES.has(next) && !isOrderPaid(paymentStatus)) {
    throw new AppError(
      `Order payment must be verified before it can be marked ${next}`,
      400
    );
  }

  return true;
};

export const buildOrderTimelineEntry = ({
  type = 'order',
  status,
  note = '',
  actor = 'system',
  createdAt = new Date(),
}) => ({
  type,
  status,
  note,
  actor,
  createdAt,
});

export const appendOrderTimelineEntry = (order, entry) => {
  if (!order.statusTimeline) {
    order.statusTimeline = [];
  }

  const previousEntry = order.statusTimeline[order.statusTimeline.length - 1];

  if (
    previousEntry &&
    previousEntry.type === entry.type &&
    previousEntry.status === entry.status &&
    previousEntry.note === entry.note
  ) {
    return;
  }

  order.statusTimeline.push(buildOrderTimelineEntry(entry));
};

export const createOrderDocument = ({
  userId,
  cartId = null,
  snapshot,
  payment = {},
  orderStatus = 'PendingPayment',
  actor = 'system',
  inventoryReserved = false,
}) => {
  const paymentStatus = String(payment.status || PAYMENT_STATUS.PENDING);
  const isPaid = paymentStatus.toLowerCase() === PAYMENT_STATUS.PAID.toLowerCase();
  const paymentAmount = isPaid
    ? roundMoney(payment.amountPaid ?? snapshot.summary.totalPrice)
    : 0;

  return {
    inventoryReserved: Boolean(inventoryReserved),
    shippingInfo: snapshot.shippingInfo,
    orderItems: snapshot.items.map((item) => ({
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      image: item.image,
      product: item.product,
      selectedColor: item.selectedColor,
      selectedSize: item.selectedSize,
      variantId: item.variantId,
    })),
    paymentInfo: {
      id: payment.id || '',
      gateway: payment.gateway || '',
      status: paymentStatus,
      providerStatus: payment.providerStatus || '',
      currency: payment.currency || snapshot.currency || 'USD',
      amountPaid: paymentAmount,
    },
    paidAt: isPaid ? new Date() : null,
    itemPrice: snapshot.summary.itemPrice,
    taxPrice: snapshot.summary.taxPrice,
    shippingPrice: snapshot.summary.shippingPrice,
    discountPrice: snapshot.summary.discountPrice,
    promoCode: snapshot.summary.promoCode,
    totalPrice: snapshot.summary.totalPrice,
    user: userId,
    cart: cartId,
    orderStatus,
    statusTimeline: [
      buildOrderTimelineEntry({
        type: 'order',
        status: orderStatus,
        note: isPaid
          ? 'Order created after successful payment.'
          : 'Order created and awaiting payment.',
        actor,
      }),
      buildOrderTimelineEntry({
        type: 'payment',
        status: paymentStatus,
        note: paymentStatus,
        actor,
      }),
    ],
  };
};

export const syncOrderPaymentState = (
  order,
  {
    reference = '',
    gateway = '',
    paymentStatus = PAYMENT_STATUS.PENDING,
    providerStatus = '',
    amount = 0,
    currency = 'USD',
    actor = 'system',
    note = '',
  } = {}
) => {
  const normalizedPaymentStatus = String(paymentStatus || PAYMENT_STATUS.PENDING);
  const lowerPaymentStatus = normalizedPaymentStatus.toLowerCase();
  const nextCurrency =
    String(currency || order.paymentInfo?.currency || 'USD').toUpperCase();

  order.paymentInfo = {
    ...order.paymentInfo,
    id: reference || order.paymentInfo?.id || '',
    gateway: gateway || order.paymentInfo?.gateway || '',
    status: normalizedPaymentStatus,
    providerStatus: providerStatus || order.paymentInfo?.providerStatus || '',
    currency: nextCurrency,
    amountPaid:
      lowerPaymentStatus === PAYMENT_STATUS.PAID.toLowerCase()
        ? roundMoney(amount || order.totalPrice || 0)
        : lowerPaymentStatus === PAYMENT_STATUS.REFUNDED.toLowerCase()
          ? 0
          : roundMoney(order.paymentInfo?.amountPaid || 0),
  };

  if (lowerPaymentStatus === PAYMENT_STATUS.PAID.toLowerCase()) {
    order.paidAt = order.paidAt || new Date();
    if (order.orderStatus === 'PendingPayment') {
      order.orderStatus = 'Processing';
      appendOrderTimelineEntry(order, {
        type: 'order',
        status: order.orderStatus,
        note: 'Payment confirmed and order moved into processing.',
        actor,
      });
    }
  }

  if (lowerPaymentStatus === PAYMENT_STATUS.FAILED.toLowerCase()) {
    order.paymentInfo.amountPaid = 0;
    if (order.orderStatus === 'Processing' && !order.paidAt) {
      order.orderStatus = 'PendingPayment';
      appendOrderTimelineEntry(order, {
        type: 'order',
        status: order.orderStatus,
        note: 'Payment failed. Order moved back to pending payment.',
        actor,
      });
    }
  }

  if (lowerPaymentStatus === PAYMENT_STATUS.REFUNDED.toLowerCase()) {
    order.paymentInfo.amountPaid = 0;
    if (order.orderStatus !== 'Cancelled') {
      order.orderStatus = 'Cancelled';
      appendOrderTimelineEntry(order, {
        type: 'order',
        status: order.orderStatus,
        note: 'Payment refunded and order cancelled.',
        actor,
      });
    }
  }

  appendOrderTimelineEntry(order, {
    type: 'payment',
    status: normalizedPaymentStatus,
    note: note || providerStatus || normalizedPaymentStatus,
    actor,
  });

  return order;
};

/**
 * Pure guard: an order's reserved stock may be returned exactly once, and only
 * if it actually reserved stock in the first place. Unpaid orders never
 * decremented inventory, so they have nothing to restock.
 */
export const canReleaseOrderInventory = (order) =>
  Boolean(order?.inventoryReserved) && !order?.inventoryReleasedAt;

/**
 * Restock the items of an order exactly once (refund / cancellation). Returns
 * true if a restock was performed, false if it was a no-op (already released or
 * nothing was ever reserved). Marks the order so it can never be restocked
 * again. The caller is responsible for persisting the order.
 */
export const releaseOrderInventory = async (order, { session } = {}) => {
  if (!canReleaseOrderInventory(order)) {
    return false;
  }

  await restockInventoryForItems(order.orderItems || [], { session });
  order.inventoryReleasedAt = new Date();

  return true;
};
