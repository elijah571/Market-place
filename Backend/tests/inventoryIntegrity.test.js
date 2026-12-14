import test, { mock } from 'node:test';
import assert from 'node:assert/strict';

import { Product } from '../src/models/product.model.js';
import {
  reserveInventoryForItems,
  restockInventoryForItems,
} from '../src/services/commerce/cart.service.js';
import {
  canReleaseOrderInventory,
  createOrderDocument,
  releaseOrderInventory,
} from '../src/services/commerce/order.service.js';

const snapshotFor = (items) => ({
  shippingInfo: {
    country: 'US',
    state: 'CA',
    city: 'LA',
    address: '1 St',
    pinCode: '90001',
    phoneNo: '555',
  },
  items,
  currency: 'USD',
  summary: {
    itemPrice: 100,
    taxPrice: 0,
    shippingPrice: 0,
    discountPrice: 0,
    totalPrice: 100,
    totalQuantity: 1,
    promoCode: '',
  },
});

test.afterEach(() => mock.restoreAll());

/* ------------- Atomic decrement: no overselling, no negative -------------- */

test('two concurrent reservations for the last unit: only one succeeds', async () => {
  // Simulate MongoDB's atomic { stock: { $gte: qty } } + $inc behaviour.
  let stock = 1;
  mock.method(Product, 'updateOne', async (_filter, update) => {
    const dec = Math.abs(update.$inc.stock);
    if (stock >= dec) {
      stock -= dec;
      return { modifiedCount: 1 };
    }
    return { modifiedCount: 0 };
  });

  const item = { product: 'p1', quantity: 1, name: 'Last Item' };

  await reserveInventoryForItems([item]); // first buyer wins
  await assert.rejects(
    reserveInventoryForItems([item]), // second buyer loses
    /Insufficient stock/
  );

  assert.equal(stock, 0, 'stock must never go negative');
});

test('a reservation exceeding stock is rejected and never decrements below zero', async () => {
  let stock = 2;
  mock.method(Product, 'updateOne', async (_filter, update) => {
    const dec = Math.abs(update.$inc.stock);
    if (stock >= dec) {
      stock -= dec;
      return { modifiedCount: 1 };
    }
    return { modifiedCount: 0 };
  });

  await assert.rejects(
    reserveInventoryForItems([{ product: 'p1', quantity: 5, name: 'Widget' }]),
    /Insufficient stock/
  );
  assert.equal(stock, 2, 'no partial decrement on rejection');
});

/* --------------------- Restock exactly once (refund/cancel) --------------- */

test('releaseOrderInventory restocks exactly once and is idempotent', async () => {
  const updateMock = mock.method(Product, 'updateOne', async () => ({ modifiedCount: 1 }));

  const order = {
    inventoryReserved: true,
    inventoryReleasedAt: null,
    orderItems: [
      { product: 'p1', quantity: 2, variantId: null },
      { product: 'p2', quantity: 1, variantId: null },
    ],
  };

  const firstRelease = await releaseOrderInventory(order);
  assert.equal(firstRelease, true);
  assert.ok(order.inventoryReleasedAt, 'release timestamp is recorded');
  const callsAfterFirst = updateMock.mock.calls.length;
  assert.equal(callsAfterFirst, 2, 'one restock per line item');

  // Second attempt (e.g. duplicate refund webhook) must be a no-op.
  const secondRelease = await releaseOrderInventory(order);
  assert.equal(secondRelease, false);
  assert.equal(updateMock.mock.calls.length, callsAfterFirst, 'no second restock');
});

test('releaseOrderInventory is a no-op for an order that never reserved stock', async () => {
  const updateMock = mock.method(Product, 'updateOne', async () => ({ modifiedCount: 1 }));

  const unpaidOrder = {
    inventoryReserved: false,
    inventoryReleasedAt: null,
    orderItems: [{ product: 'p1', quantity: 1 }],
  };

  assert.equal(await releaseOrderInventory(unpaidOrder), false);
  assert.equal(updateMock.mock.calls.length, 0, 'unpaid orders never restock');
});

test('canReleaseOrderInventory reflects reserved/released state', () => {
  assert.equal(canReleaseOrderInventory({ inventoryReserved: true, inventoryReleasedAt: null }), true);
  assert.equal(
    canReleaseOrderInventory({ inventoryReserved: true, inventoryReleasedAt: new Date() }),
    false
  );
  assert.equal(canReleaseOrderInventory({ inventoryReserved: false, inventoryReleasedAt: null }), false);
});

test('restockInventoryForItems restocks both the variant and aggregate stock', async () => {
  const calls = [];
  mock.method(Product, 'updateOne', async (filter, update) => {
    calls.push({ filter, update });
    return { modifiedCount: 1 };
  });

  await restockInventoryForItems([
    { product: 'p1', quantity: 3, variantId: 'v1' },
    { product: 'p2', quantity: 1, variantId: null },
  ]);

  assert.equal(calls.length, 2);
  // Variant line restocks both the variant stock and the aggregate stock.
  assert.equal(calls[0].update.$inc['variants.$.stock'], 3);
  assert.equal(calls[0].update.$inc.stock, 3);
  // Non-variant line restocks aggregate stock only.
  assert.equal(calls[1].update.$inc.stock, 1);
});

/* ------------- inventoryReserved flag on order creation ------------------- */

test('finalize path marks the order as inventory-reserved; ordinary create does not', () => {
  const reservedDoc = createOrderDocument({
    userId: 'u1',
    snapshot: snapshotFor([{ name: 'X', price: 100, quantity: 1, product: 'p1' }]),
    payment: { status: 'Paid', amountPaid: 100, currency: 'USD' },
    orderStatus: 'Processing',
    inventoryReserved: true,
  });
  assert.equal(reservedDoc.inventoryReserved, true);

  const unpaidDoc = createOrderDocument({
    userId: 'u1',
    snapshot: snapshotFor([{ name: 'X', price: 100, quantity: 1, product: 'p1' }]),
    payment: { status: 'Pending', currency: 'USD' },
    orderStatus: 'PendingPayment',
  });
  assert.equal(unpaidDoc.inventoryReserved, false);
});
