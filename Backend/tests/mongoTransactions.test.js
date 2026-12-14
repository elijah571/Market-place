import test from 'node:test';
import assert from 'node:assert/strict';

import {
  requiresMongoTransactions,
  runWithOptionalTransaction,
  resetTransactionSupportCache,
} from '../src/utils/mongoTransactions.js';

const withEnv = (key, value, fn) => {
  const previous = process.env[key];
  if (value === undefined) delete process.env[key];
  else process.env[key] = value;
  try {
    return fn();
  } finally {
    if (previous === undefined) delete process.env[key];
    else process.env[key] = previous;
  }
};

test('requiresMongoTransactions honours the explicit override', () => {
  withEnv('MONGO_REQUIRE_TRANSACTIONS', 'true', () => {
    assert.equal(requiresMongoTransactions(), true);
  });
  withEnv('MONGO_REQUIRE_TRANSACTIONS', 'false', () => {
    assert.equal(requiresMongoTransactions(), false);
  });
});

test('requiresMongoTransactions defaults to true in production, false in dev', () => {
  withEnv('MONGO_REQUIRE_TRANSACTIONS', undefined, () => {
    withEnv('NODE_ENV', 'production', () => {
      assert.equal(requiresMongoTransactions(), true);
    });
    withEnv('NODE_ENV', 'development', () => {
      assert.equal(requiresMongoTransactions(), false);
    });
  });
});

test('runWithOptionalTransaction FAILS CLOSED when transactions are required but unavailable', async () => {
  // No mongoose connection in this unit context => transactions unsupported.
  resetTransactionSupportCache();

  const previous = process.env.MONGO_REQUIRE_TRANSACTIONS;
  process.env.MONGO_REQUIRE_TRANSACTIONS = 'true';

  try {
    let ran = false;
    await assert.rejects(
      runWithOptionalTransaction(async () => {
        ran = true;
        return 'should-not-run';
      }),
      /transaction support is required/i
    );
    assert.equal(ran, false, 'the critical section must not run without atomicity');
  } finally {
    if (previous === undefined) delete process.env.MONGO_REQUIRE_TRANSACTIONS;
    else process.env.MONGO_REQUIRE_TRANSACTIONS = previous;
    resetTransactionSupportCache();
  }
});
