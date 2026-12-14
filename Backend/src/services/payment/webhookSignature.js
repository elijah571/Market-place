import crypto from 'node:crypto';

/**
 * Pure, dependency-free webhook signature verification for each gateway. These
 * functions NEVER trust the payload — they only confirm the raw request body
 * was signed by the gateway using the shared secret. They operate on the exact
 * raw bytes received (Buffer or string); the body must not be re-serialized.
 */

const DEFAULT_STRIPE_TOLERANCE_SECONDS = 300;

const toBuffer = (rawBody) =>
  Buffer.isBuffer(rawBody) ? rawBody : Buffer.from(String(rawBody ?? ''), 'utf8');

const timingSafeEqualHex = (a, b) => {
  const bufferA = Buffer.from(String(a || ''), 'utf8');
  const bufferB = Buffer.from(String(b || ''), 'utf8');

  if (bufferA.length !== bufferB.length || bufferA.length === 0) {
    return false;
  }

  return crypto.timingSafeEqual(bufferA, bufferB);
};

/**
 * Parse a Stripe `Stripe-Signature` header of the form `t=<ts>,v1=<sig>,...`.
 */
export const parseStripeSignatureHeader = (header) => {
  const result = { timestamp: null, signatures: [] };

  String(header || '')
    .split(',')
    .forEach((part) => {
      const [key, value] = part.split('=');
      if (key === 't') {
        result.timestamp = Number(value);
      } else if (key === 'v1' && value) {
        result.signatures.push(value);
      }
    });

  return result;
};

/**
 * Verify a Stripe webhook signature using the documented v1 scheme:
 * HMAC-SHA256(`${timestamp}.${rawBody}`, secret). Rejects stale timestamps
 * outside the tolerance window to prevent replay.
 */
export const verifyStripeSignature = ({
  rawBody,
  signatureHeader,
  secret,
  toleranceSeconds = DEFAULT_STRIPE_TOLERANCE_SECONDS,
  nowSeconds = Math.floor(Date.now() / 1000),
}) => {
  if (!secret) {
    return false;
  }

  const { timestamp, signatures } = parseStripeSignatureHeader(signatureHeader);

  if (!timestamp || Number.isNaN(timestamp) || signatures.length === 0) {
    return false;
  }

  if (
    Number.isFinite(toleranceSeconds) &&
    Math.abs(nowSeconds - timestamp) > toleranceSeconds
  ) {
    return false;
  }

  const signedPayload = `${timestamp}.${toBuffer(rawBody).toString('utf8')}`;
  const expected = crypto
    .createHmac('sha256', secret)
    .update(signedPayload, 'utf8')
    .digest('hex');

  return signatures.some((candidate) => timingSafeEqualHex(candidate, expected));
};

/**
 * Verify a Paystack webhook: HMAC-SHA512 of the raw body keyed by the Paystack
 * secret key, compared to the `x-paystack-signature` header.
 */
export const verifyPaystackSignature = ({ rawBody, signatureHeader, secret }) => {
  if (!secret || !signatureHeader) {
    return false;
  }

  const expected = crypto
    .createHmac('sha512', secret)
    .update(toBuffer(rawBody))
    .digest('hex');

  return timingSafeEqualHex(signatureHeader, expected);
};

/**
 * Verify a Flutterwave webhook: the dashboard-configured secret hash is sent
 * verbatim in the `verif-hash` header and must match our stored secret.
 */
export const verifyFlutterwaveSignature = ({ signatureHeader, secret }) => {
  if (!secret || !signatureHeader) {
    return false;
  }

  return timingSafeEqualHex(signatureHeader, secret);
};
