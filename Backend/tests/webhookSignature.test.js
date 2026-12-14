import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';

import {
  verifyStripeSignature,
  verifyPaystackSignature,
  verifyFlutterwaveSignature,
  parseStripeSignatureHeader,
} from '../src/services/payment/webhookSignature.js';
import {
  extractWebhookEvent,
  verifyWebhookSignature,
} from '../src/services/payment/webhook.service.js';
import { resolveVerifiedPaymentContext } from '../src/services/payment/payment.helpers.js';

const STRIPE_SECRET = 'whsec_test_secret';
const PAYSTACK_SECRET = 'sk_test_paystack';
const FLW_SECRET = 'flw-secret-hash';

const stripeHeader = (rawBody, secret, timestamp) => {
  const signedPayload = `${timestamp}.${rawBody}`;
  const sig = crypto.createHmac('sha256', secret).update(signedPayload).digest('hex');
  return `t=${timestamp},v1=${sig}`;
};

const paystackHeader = (rawBody, secret) =>
  crypto.createHmac('sha512', secret).update(rawBody).digest('hex');

/* ------------------------------- Stripe --------------------------------- */

test('valid Stripe webhook signature is accepted', () => {
  const body = JSON.stringify({ id: 'evt_1', type: 'payment_intent.succeeded' });
  const ts = 1700000000;
  assert.equal(
    verifyStripeSignature({
      rawBody: body,
      signatureHeader: stripeHeader(body, STRIPE_SECRET, ts),
      secret: STRIPE_SECRET,
      nowSeconds: ts,
    }),
    true
  );
});

test('invalid Stripe webhook signature is rejected', () => {
  const body = JSON.stringify({ id: 'evt_1' });
  const ts = 1700000000;
  assert.equal(
    verifyStripeSignature({
      rawBody: body,
      signatureHeader: `t=${ts},v1=${'0'.repeat(64)}`,
      secret: STRIPE_SECRET,
      nowSeconds: ts,
    }),
    false
  );
});

test('Stripe signature over a tampered body is rejected', () => {
  const body = JSON.stringify({ id: 'evt_1', amount: 100 });
  const ts = 1700000000;
  const header = stripeHeader(body, STRIPE_SECRET, ts);
  const tampered = JSON.stringify({ id: 'evt_1', amount: 1 });
  assert.equal(
    verifyStripeSignature({
      rawBody: tampered,
      signatureHeader: header,
      secret: STRIPE_SECRET,
      nowSeconds: ts,
    }),
    false
  );
});

test('stale Stripe timestamp (replay) is rejected by tolerance', () => {
  const body = JSON.stringify({ id: 'evt_1' });
  const ts = 1700000000;
  assert.equal(
    verifyStripeSignature({
      rawBody: body,
      signatureHeader: stripeHeader(body, STRIPE_SECRET, ts),
      secret: STRIPE_SECRET,
      nowSeconds: ts + 10000, // well beyond the 300s tolerance
    }),
    false
  );
});

test('parseStripeSignatureHeader extracts timestamp and v1 signatures', () => {
  const parsed = parseStripeSignatureHeader('t=123,v1=abc,v0=zzz');
  assert.equal(parsed.timestamp, 123);
  assert.deepEqual(parsed.signatures, ['abc']);
});

/* ------------------------------ Paystack -------------------------------- */

test('valid Paystack webhook signature is accepted', () => {
  const body = JSON.stringify({ event: 'charge.success', data: { reference: 'ps_1' } });
  assert.equal(
    verifyPaystackSignature({
      rawBody: body,
      signatureHeader: paystackHeader(body, PAYSTACK_SECRET),
      secret: PAYSTACK_SECRET,
    }),
    true
  );
});

test('invalid Paystack webhook signature is rejected', () => {
  const body = JSON.stringify({ event: 'charge.success', data: { reference: 'ps_1' } });
  assert.equal(
    verifyPaystackSignature({
      rawBody: body,
      signatureHeader: paystackHeader(body, 'wrong-secret'),
      secret: PAYSTACK_SECRET,
    }),
    false
  );
});

/* ----------------------------- Flutterwave ------------------------------ */

test('valid Flutterwave webhook secret hash is accepted', () => {
  assert.equal(
    verifyFlutterwaveSignature({ signatureHeader: FLW_SECRET, secret: FLW_SECRET }),
    true
  );
});

test('invalid Flutterwave webhook secret hash is rejected', () => {
  assert.equal(
    verifyFlutterwaveSignature({ signatureHeader: 'not-the-hash', secret: FLW_SECRET }),
    false
  );
  assert.equal(
    verifyFlutterwaveSignature({ signatureHeader: '', secret: FLW_SECRET }),
    false
  );
});

/* -------------------------- Event extraction ---------------------------- */

test('extractWebhookEvent reads reference and event id per gateway', () => {
  const stripe = extractWebhookEvent('stripe', {
    id: 'evt_9',
    type: 'payment_intent.succeeded',
    data: { object: { id: 'pi_123' } },
  });
  assert.deepEqual(stripe, {
    eventId: 'evt_9',
    eventType: 'payment_intent.succeeded',
    reference: 'pi_123',
  });

  const paystack = extractWebhookEvent('paystack', {
    event: 'charge.success',
    data: { id: 55, reference: 'ps_ref' },
  });
  assert.equal(paystack.reference, 'ps_ref');
  assert.equal(paystack.eventId, '55');

  const flw = extractWebhookEvent('flutterwave', {
    event: 'charge.completed',
    data: { id: 77, tx_ref: 'fw_ref' },
  });
  assert.equal(flw.reference, 'fw_ref');
  assert.equal(flw.eventId, '77');
});

/* --------------------- verifyWebhookSignature dispatch ------------------- */

test('verifyWebhookSignature throws 401 on an invalid signature', () => {
  const previous = process.env.PAYSTACK_SECRET_KEY;
  process.env.PAYSTACK_SECRET_KEY = PAYSTACK_SECRET;
  try {
    assert.throws(
      () =>
        verifyWebhookSignature({
          gateway: 'paystack',
          rawBody: '{"event":"charge.success"}',
          headers: { 'x-paystack-signature': 'deadbeef' },
        }),
      /Invalid webhook signature/
    );
  } finally {
    if (previous === undefined) delete process.env.PAYSTACK_SECRET_KEY;
    else process.env.PAYSTACK_SECRET_KEY = previous;
  }
});

test('verifyWebhookSignature throws 500 when the secret is not configured', () => {
  const previous = process.env.STRIPE_WEBHOOK_SECRET;
  delete process.env.STRIPE_WEBHOOK_SECRET;
  try {
    assert.throws(
      () =>
        verifyWebhookSignature({
          gateway: 'stripe',
          rawBody: '{}',
          headers: { 'stripe-signature': 't=1,v1=abc' },
        }),
      /not configured/
    );
  } finally {
    if (previous !== undefined) process.env.STRIPE_WEBHOOK_SECRET = previous;
  }
});

/* ------------- Webhook cannot finalize for the wrong user ---------------- */

test('a webhook whose provider metadata names a different user is rejected', () => {
  // The webhook finalize path resolves the owner from OUR stored transaction;
  // resolveVerifiedPaymentContext then rejects a provider response naming a
  // different user.
  assert.throws(
    () =>
      resolveVerifiedPaymentContext({
        transaction: { user: 'owner-1', cart: 'cart-1' },
        verification: { userId: 'attacker-2', cartId: 'cart-1' },
        authenticatedUserId: 'owner-1',
        requestedCartId: 'cart-1',
      }),
    /does not match the authenticated user/
  );
});
