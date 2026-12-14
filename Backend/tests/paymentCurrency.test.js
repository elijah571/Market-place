import test from 'node:test';
import assert from 'node:assert/strict';

import { getStoreBaseCurrency } from '../src/services/payment/payment.constants.js';
import {
  assertSettlementCurrency,
  assertVerifiedAmountMatchesTransaction,
  resolveStoreCurrency,
} from '../src/services/payment/payment.helpers.js';

const withBaseCurrency = (currency, fn) => {
  const previous = process.env.STORE_BASE_CURRENCY;
  process.env.STORE_BASE_CURRENCY = currency;
  try {
    fn();
  } finally {
    if (previous === undefined) {
      delete process.env.STORE_BASE_CURRENCY;
    } else {
      process.env.STORE_BASE_CURRENCY = previous;
    }
  }
};

test('store defaults to a USD base currency when unconfigured', () => {
  const previous = process.env.STORE_BASE_CURRENCY;
  delete process.env.STORE_BASE_CURRENCY;
  try {
    assert.equal(getStoreBaseCurrency(), 'USD');
  } finally {
    if (previous !== undefined) {
      process.env.STORE_BASE_CURRENCY = previous;
    }
  }
});

/* -------------------------------------------------------------------------- */
/* resolveStoreCurrency: the client can never choose the charge currency       */
/* -------------------------------------------------------------------------- */

test('client cannot downgrade a USD store to NGN', () => {
  withBaseCurrency('USD', () => {
    assert.throws(() => resolveStoreCurrency('NGN'), /Unsupported payment currency/);
  });
});

test('client cannot switch an NGN store to USD', () => {
  withBaseCurrency('NGN', () => {
    assert.throws(() => resolveStoreCurrency('USD'), /Unsupported payment currency/);
  });
});

test('an unsupported currency override is rejected', () => {
  withBaseCurrency('USD', () => {
    assert.throws(() => resolveStoreCurrency('XYZ'), /Unsupported payment currency/);
  });
});

test('payment initialization falls back to the server base currency when none is supplied', () => {
  withBaseCurrency('USD', () => {
    assert.equal(resolveStoreCurrency(undefined), 'USD');
    assert.equal(resolveStoreCurrency(''), 'USD');
  });
});

test('an explicit currency equal to the base currency is accepted (case-insensitive)', () => {
  withBaseCurrency('USD', () => {
    assert.equal(resolveStoreCurrency('usd'), 'USD');
  });
});

/* -------------------------------------------------------------------------- */
/* assertSettlementCurrency: finalize-time guard for orphan references         */
/* -------------------------------------------------------------------------- */

test('gateway verification in the wrong currency is rejected at finalize', () => {
  withBaseCurrency('USD', () => {
    assert.throws(
      () => assertSettlementCurrency('NGN'),
      /does not match the store settlement currency/
    );
  });
});

test('gateway verification in the base currency is accepted at finalize', () => {
  withBaseCurrency('USD', () => {
    assert.equal(assertSettlementCurrency('USD'), 'USD');
  });
});

/* -------------------------------------------------------------------------- */
/* assertVerifiedAmountMatchesTransaction: amount + currency cross-check        */
/* -------------------------------------------------------------------------- */

test('a manipulated (lower) verified amount is rejected', () => {
  assert.throws(
    () =>
      assertVerifiedAmountMatchesTransaction({
        transaction: { amount: 500, currency: 'USD' },
        verification: { amount: 5, currency: 'USD' },
      }),
    /amount does not match/
  );
});

test('a verified currency different from the recorded transaction is rejected', () => {
  assert.throws(
    () =>
      assertVerifiedAmountMatchesTransaction({
        transaction: { amount: 500, currency: 'USD' },
        verification: { amount: 500, currency: 'NGN' },
      }),
    /currency does not match/
  );
});

test('a valid payment with matching amount and currency passes', () => {
  assert.doesNotThrow(() =>
    assertVerifiedAmountMatchesTransaction({
      transaction: { amount: 115.5, currency: 'USD' },
      verification: { amount: 115.5, currency: 'USD' },
    })
  );
});
