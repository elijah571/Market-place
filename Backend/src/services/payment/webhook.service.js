import { AppError } from '../../utils/AppError.js';
import { logger } from '../../utils/logger.js';
import { Transaction } from '../../models/transaction.model.js';
import { WebhookEvent } from '../../models/webhookEvent.js';
import {
  verifyFlutterwaveSignature,
  verifyPaystackSignature,
  verifyStripeSignature,
} from './webhookSignature.js';
import { verifyPaymentForUser } from './paymentTransaction.service.js';

const getWebhookSecret = (gateway) => {
  switch (gateway) {
    case 'stripe':
      return process.env.STRIPE_WEBHOOK_SECRET || '';
    case 'paystack':
      // Paystack signs webhooks with the account secret key.
      return process.env.PAYSTACK_SECRET_KEY || '';
    case 'flutterwave':
      return (
        process.env.FLUTTERWAVE_SECRET_HASH ||
        process.env.FLUTTERWAVE_WEBHOOK_SECRET ||
        ''
      );
    default:
      return '';
  }
};

const headerValue = (headers = {}, name) => {
  const value = headers[name] ?? headers[name.toLowerCase()];
  return Array.isArray(value) ? value[0] : value || '';
};

/**
 * Confirm the raw request body was signed by the gateway. Throws 401 on an
 * invalid signature and 500 when the webhook secret is not configured. The
 * payload is never trusted until this passes.
 */
export const verifyWebhookSignature = ({ gateway, rawBody, headers = {} }) => {
  const secret = getWebhookSecret(gateway);

  if (!secret) {
    throw new AppError(`Webhook secret is not configured for ${gateway}`, 500);
  }

  let valid = false;

  if (gateway === 'stripe') {
    valid = verifyStripeSignature({
      rawBody,
      signatureHeader: headerValue(headers, 'stripe-signature'),
      secret,
    });
  } else if (gateway === 'paystack') {
    valid = verifyPaystackSignature({
      rawBody,
      signatureHeader: headerValue(headers, 'x-paystack-signature'),
      secret,
    });
  } else if (gateway === 'flutterwave') {
    valid = verifyFlutterwaveSignature({
      signatureHeader: headerValue(headers, 'verif-hash'),
      secret,
    });
  } else {
    throw new AppError('Unsupported payment gateway', 400);
  }

  if (!valid) {
    throw new AppError('Invalid webhook signature', 401);
  }

  return true;
};

const parseJsonBody = (rawBody) => {
  try {
    const text = Buffer.isBuffer(rawBody) ? rawBody.toString('utf8') : String(rawBody ?? '');
    return JSON.parse(text);
  } catch {
    return null;
  }
};

/**
 * Extract only the identifying fields from a (signature-verified) webhook body.
 * We deliberately do NOT read amount/currency/status from here — those are
 * re-fetched authoritatively from the provider during finalization.
 */
export const extractWebhookEvent = (gateway, payload) => {
  if (!payload || typeof payload !== 'object') {
    return { eventId: '', eventType: '', reference: '' };
  }

  if (gateway === 'stripe') {
    const object = payload.data?.object || {};
    return {
      eventId: String(payload.id || ''),
      eventType: String(payload.type || ''),
      reference: String(object.id || ''),
    };
  }

  if (gateway === 'paystack') {
    const data = payload.data || {};
    const reference = String(data.reference || '');
    return {
      eventId: String(data.id || `${payload.event || ''}:${reference}`),
      eventType: String(payload.event || ''),
      reference,
    };
  }

  if (gateway === 'flutterwave') {
    const data = payload.data || {};
    const reference = String(data.tx_ref || '');
    return {
      eventId: String(data.id || `${payload.event || ''}:${reference}`),
      eventType: String(payload.event || payload['event.type'] || ''),
      reference,
    };
  }

  return { eventId: '', eventType: '', reference: '' };
};

/**
 * Full webhook handling: verify signature -> dedup -> resolve the local
 * transaction (for the owning user) -> run the SAME authoritative, idempotent
 * finalize path used by client polling. Never creates an order from an unknown
 * reference and never trusts amounts from the webhook body.
 *
 * Returns a descriptor; it throws only for conditions the gateway should retry
 * (processing/verification errors) or reject (bad signature).
 */
export const processWebhookEvent = async ({ gateway, rawBody, headers = {} }) => {
  verifyWebhookSignature({ gateway, rawBody, headers });

  const payload = parseJsonBody(rawBody);

  if (!payload) {
    throw new AppError('Malformed webhook payload', 400);
  }

  const { eventId, eventType, reference } = extractWebhookEvent(gateway, payload);

  if (!reference) {
    logger.warn('webhook_missing_reference', { gateway, eventType });
    return { handled: false, reason: 'no_reference' };
  }

  // Fast idempotency check: a previously-processed event is a duplicate/replay.
  if (eventId) {
    const alreadyProcessed = await WebhookEvent.findOne({ gateway, eventId }).lean();
    if (alreadyProcessed) {
      return { handled: false, reason: 'duplicate', duplicate: true, eventType };
    }
  }

  const transaction = await Transaction.findOne({ gateway, reference });

  if (!transaction) {
    // We never mint an order from a reference our system did not initiate.
    logger.warn('webhook_unknown_reference', { gateway, reference, eventType });
    return { handled: false, reason: 'unknown_reference', eventType };
  }

  // Authoritative re-verification + idempotent finalization. User/cart are
  // taken from OUR stored transaction, so a webhook cannot finalize for the
  // wrong user; amount/currency are enforced inside this call.
  const result = await verifyPaymentForUser({
    gateway,
    reference,
    cartId: transaction.cart ? String(transaction.cart) : undefined,
    userId: transaction.user,
  });

  // Record the event for idempotency only after successful processing, so a
  // transient failure above is still retryable by the gateway.
  if (eventId) {
    try {
      await WebhookEvent.create({ gateway, eventId, eventType, reference });
    } catch (error) {
      if (error?.code !== 11000) {
        throw error;
      }
    }
  }

  logger.info('webhook_processed', {
    gateway,
    reference,
    eventType,
    status: result?.transaction?.status,
  });

  return {
    handled: true,
    status: result?.transaction?.status,
    eventType,
  };
};
