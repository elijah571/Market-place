import { asyncHandler } from '../middleware/asyncHandler.js';
import { AppError } from '../utils/AppError.js';
import { PAYMENT_GATEWAYS } from '../services/payment/payment.constants.js';
import { processWebhookEvent } from '../services/payment/webhook.service.js';

/**
 * Single raw-body webhook endpoint for all gateways: POST /payments/webhook/:gateway
 *
 * - Invalid signature -> AppError(401) (gateway sees a rejection).
 * - Verification/processing failure -> error propagates as 5xx so the gateway
 *   retries later (and the retry is idempotent).
 * - Handled / duplicate / unknown-reference / non-actionable -> 200 so the
 *   gateway stops retrying.
 */
export const handleGatewayWebhook = asyncHandler(async (req, res) => {
  const gateway = String(req.params.gateway || '').toLowerCase();

  if (!PAYMENT_GATEWAYS.includes(gateway)) {
    throw new AppError('Unsupported payment gateway', 404);
  }

  const result = await processWebhookEvent({
    gateway,
    rawBody: req.body,
    headers: req.headers,
  });

  return res.status(200).json({
    received: true,
    handled: Boolean(result?.handled),
  });
});
