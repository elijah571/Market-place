import test from 'node:test';
import assert from 'node:assert/strict';

import {
  assertOrderStatusTransition,
  createOrderDocument,
  isOrderPaid,
  PAYMENT_STATUS,
  syncOrderPaymentState,
} from '../src/services/commerce/order.service.js';
import { createOrderSchema } from '../src/validation/order.validation.js';

const baseSnapshot = () => ({
  shippingInfo: {
    country: 'US',
    state: 'CA',
    city: 'LA',
    address: '1 Market St',
    pinCode: '90001',
    phoneNo: '5550000',
  },
  items: [
    {
      name: 'Widget',
      price: 100,
      quantity: 1,
      image: '',
      product: 'product-1',
      selectedColor: '',
      selectedSize: '',
      variantId: null,
    },
  ],
  currency: 'USD',
  summary: {
    itemPrice: 100,
    taxPrice: 7.5,
    shippingPrice: 8,
    discountPrice: 0,
    totalPrice: 115.5,
    totalQuantity: 1,
    promoCode: '',
  },
});

const validOrderBody = () => ({
  shippingInfo: {
    country: 'US',
    state: 'CA',
    city: 'LA',
    address: '1 Market St',
    pinCode: '90001',
    phoneNo: '5550000',
  },
  orderItems: [{ name: 'Widget', price: 100, quantity: 1, product: 'product-1' }],
  itemPrice: 100,
  taxPrice: 7.5,
  shippingPrice: 8,
  totalPrice: 115.5,
});

/* -------------------------------------------------------------------------- */
/* Client-controlled payment fields are stripped before reaching the handler  */
/* -------------------------------------------------------------------------- */

test('createOrderSchema strips a client-supplied Paid status', () => {
  const parsed = createOrderSchema.parse({
    ...validOrderBody(),
    paymentInfo: { status: 'Paid' },
  });

  assert.equal(parsed.paymentInfo, undefined);
});

test('createOrderSchema strips a forged transaction id and gateway confirmation', () => {
  const parsed = createOrderSchema.parse({
    ...validOrderBody(),
    paymentInfo: {
      id: 'pi_forged_123',
      gateway: 'stripe',
      status: 'Paid',
      providerStatus: 'succeeded',
    },
  });

  assert.equal(parsed.paymentInfo, undefined);
});

/* -------------------------------------------------------------------------- */
/* Orders are created unpaid; paid state cannot be injected via the document    */
/* -------------------------------------------------------------------------- */

test('createOrderDocument always produces an unpaid order for the ordinary endpoint', () => {
  const doc = createOrderDocument({
    userId: 'user-1',
    snapshot: baseSnapshot(),
    payment: { status: PAYMENT_STATUS.PENDING, currency: 'USD' },
    orderStatus: 'PendingPayment',
    actor: 'customer',
  });

  assert.equal(doc.orderStatus, 'PendingPayment');
  assert.equal(doc.paymentInfo.status, PAYMENT_STATUS.PENDING);
  assert.equal(doc.paymentInfo.amountPaid, 0);
  assert.equal(doc.paidAt, null);
});

test('createOrderDocument ignores a forged amountPaid when the status is not Paid', () => {
  const doc = createOrderDocument({
    userId: 'user-1',
    snapshot: baseSnapshot(),
    // A forged amount with a non-Paid status must never bank money.
    payment: { status: PAYMENT_STATUS.PENDING, amountPaid: 999999, currency: 'USD' },
    orderStatus: 'PendingPayment',
    actor: 'customer',
  });

  assert.equal(doc.paymentInfo.amountPaid, 0);
  assert.equal(doc.paidAt, null);
});

test('createOrderDocument marks an order paid only through the verified finalize path', () => {
  const snapshot = baseSnapshot();
  const doc = createOrderDocument({
    userId: 'user-1',
    cartId: 'cart-1',
    snapshot,
    payment: {
      id: 'pi_verified_1',
      gateway: 'stripe',
      status: PAYMENT_STATUS.PAID,
      providerStatus: 'succeeded',
      amountPaid: snapshot.summary.totalPrice,
      currency: 'USD',
    },
    orderStatus: 'Processing',
    actor: 'payment_verification',
  });

  assert.equal(doc.orderStatus, 'Processing');
  assert.equal(doc.paymentInfo.status, PAYMENT_STATUS.PAID);
  assert.equal(doc.paymentInfo.amountPaid, snapshot.summary.totalPrice);
  assert.ok(doc.paidAt);
});

/* -------------------------------------------------------------------------- */
/* Payment-gated status machine                                               */
/* -------------------------------------------------------------------------- */

test('unpaid order cannot be marked Processing', () => {
  assert.throws(
    () =>
      assertOrderStatusTransition({
        currentStatus: 'PendingPayment',
        requestedStatus: 'Processing',
        paymentStatus: PAYMENT_STATUS.PENDING,
      }),
    /payment must be verified/
  );
});

test('unpaid order cannot be marked Shipped', () => {
  assert.throws(
    () =>
      assertOrderStatusTransition({
        currentStatus: 'PendingPayment',
        requestedStatus: 'Shipped',
        paymentStatus: PAYMENT_STATUS.PENDING,
      }),
    /payment must be verified/
  );
});

test('unpaid order cannot be marked Delivered', () => {
  assert.throws(
    () =>
      assertOrderStatusTransition({
        currentStatus: 'PendingPayment',
        requestedStatus: 'Delivered',
        paymentStatus: PAYMENT_STATUS.PENDING,
      }),
    /payment must be verified/
  );
});

test('unpaid order may still be Cancelled', () => {
  assert.equal(
    assertOrderStatusTransition({
      currentStatus: 'PendingPayment',
      requestedStatus: 'Cancelled',
      paymentStatus: PAYMENT_STATUS.PENDING,
    }),
    true
  );
});

test('a verified-paid order can advance through fulfilment states', () => {
  assert.equal(
    assertOrderStatusTransition({
      currentStatus: 'PendingPayment',
      requestedStatus: 'Processing',
      paymentStatus: PAYMENT_STATUS.PAID,
    }),
    true
  );
  assert.equal(
    assertOrderStatusTransition({
      currentStatus: 'Shipped',
      requestedStatus: 'Delivered',
      paymentStatus: PAYMENT_STATUS.PAID,
    }),
    true
  );
});

test('terminal states cannot be re-opened', () => {
  assert.throws(
    () =>
      assertOrderStatusTransition({
        currentStatus: 'Delivered',
        requestedStatus: 'Shipped',
        paymentStatus: PAYMENT_STATUS.PAID,
      }),
    /already been delivered/
  );
  assert.throws(
    () =>
      assertOrderStatusTransition({
        currentStatus: 'Cancelled',
        requestedStatus: 'Processing',
        paymentStatus: PAYMENT_STATUS.PAID,
      }),
    /can no longer change status/
  );
});

test('isOrderPaid only recognises the verified Paid status', () => {
  assert.equal(isOrderPaid('Paid'), true);
  assert.equal(isOrderPaid('paid'), true);
  assert.equal(isOrderPaid('Pending'), false);
  assert.equal(isOrderPaid(''), false);
});

/* -------------------------------------------------------------------------- */
/* Repeated finalization is idempotent for payment state                       */
/* -------------------------------------------------------------------------- */

test('re-applying a successful payment does not duplicate amountPaid or re-bank money', () => {
  const order = {
    orderStatus: 'PendingPayment',
    totalPrice: 115.5,
    paymentInfo: { status: 'Pending', amountPaid: 0, currency: 'USD' },
    statusTimeline: [],
  };

  syncOrderPaymentState(order, {
    reference: 'pi_1',
    gateway: 'stripe',
    paymentStatus: PAYMENT_STATUS.PAID,
    providerStatus: 'succeeded',
    amount: 115.5,
    currency: 'USD',
  });

  const paidAtAfterFirst = order.paidAt;
  assert.equal(order.orderStatus, 'Processing');
  assert.equal(order.paymentInfo.amountPaid, 115.5);

  // Second verification of the same payment must be a no-op for the money.
  syncOrderPaymentState(order, {
    reference: 'pi_1',
    gateway: 'stripe',
    paymentStatus: PAYMENT_STATUS.PAID,
    providerStatus: 'succeeded',
    amount: 115.5,
    currency: 'USD',
  });

  assert.equal(order.orderStatus, 'Processing');
  assert.equal(order.paymentInfo.amountPaid, 115.5);
  assert.equal(order.paidAt, paidAtAfterFirst);
});
