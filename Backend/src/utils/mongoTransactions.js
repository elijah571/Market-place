import mongoose from 'mongoose';

import { AppError } from './AppError.js';
import { logger } from './logger.js';

let cachedTransactionSupport = null;

const isUnsupportedTransactionError = (error) =>
  /Transaction numbers are only allowed on a replica set member or mongos/i.test(
    String(error?.message || '')
  );

/**
 * Whether money-moving operations are REQUIRED to run inside a real MongoDB
 * transaction. Defaults to true in production so a standalone/misconfigured
 * database can never silently finalize a payment non-atomically. Dev defaults
 * to false so the single-node docker mongo keeps working.
 */
export const requiresMongoTransactions = () => {
  const explicit = process.env.MONGO_REQUIRE_TRANSACTIONS;

  if (explicit !== undefined) {
    return ['1', 'true', 'yes', 'on'].includes(String(explicit).trim().toLowerCase());
  }

  return process.env.NODE_ENV === 'production';
};

export const supportsMongoTransactions = async () => {
  if (cachedTransactionSupport !== null) {
    return cachedTransactionSupport;
  }

  const db = mongoose.connection?.db;

  if (!db) {
    cachedTransactionSupport = false;
    return cachedTransactionSupport;
  }

  try {
    const hello = await db.admin().command({ hello: 1 });
    cachedTransactionSupport = Boolean(hello?.setName || hello?.msg === 'isdbgrid');
  } catch {
    cachedTransactionSupport = false;
  }

  return cachedTransactionSupport;
};

// Exposed for tests / explicit re-detection after a reconnect.
export const resetTransactionSupportCache = () => {
  cachedTransactionSupport = null;
};

/**
 * Run `work` inside a transaction when the deployment supports one. When
 * transactions are REQUIRED (see requiresMongoTransactions) but unavailable,
 * this throws instead of silently executing the critical section without
 * atomicity — callers (payment finalization, inventory) must not proceed.
 *
 * `work(session)` receives a live session when a transaction is active, or
 * `null` when running in the explicitly-allowed non-transactional dev mode.
 */
export const runWithOptionalTransaction = async (work) => {
  const transactionsSupported = await supportsMongoTransactions();

  if (!transactionsSupported && requiresMongoTransactions()) {
    logger.error('mongo_transactions_required_but_unavailable', {
      nodeEnv: process.env.NODE_ENV || 'development',
    });
    throw new AppError(
      'Database transaction support is required for this operation but is unavailable. ' +
        'Connect to a MongoDB replica set or set MONGO_REQUIRE_TRANSACTIONS=false for non-production use.',
      503
    );
  }

  const session = await mongoose.startSession();
  let useTransaction = transactionsSupported;

  try {
    if (useTransaction) {
      try {
        session.startTransaction();
      } catch (error) {
        if (!isUnsupportedTransactionError(error)) {
          throw error;
        }

        cachedTransactionSupport = false;

        // The database turned out not to support transactions after all. If
        // they are required we must fail rather than silently continue.
        if (requiresMongoTransactions()) {
          throw new AppError(
            'Database transaction support is required for this operation but is unavailable.',
            503
          );
        }

        useTransaction = false;
      }
    }

    const result = await work(useTransaction ? session : null);

    if (useTransaction && session.inTransaction()) {
      await session.commitTransaction();
    }

    return result;
  } catch (error) {
    if (useTransaction && session.inTransaction()) {
      await session.abortTransaction();
    }

    throw error;
  } finally {
    await session.endSession();
  }
};
