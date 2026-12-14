import express from 'express';
import rateLimit from 'express-rate-limit';

import { handleGatewayWebhook } from '../controllers/paymentWebhook.controller.js';

const router = express.Router();

// Generous limiter: gateways legitimately retry, but this caps abuse of the
// unauthenticated endpoint. Keyed by IP.
const webhookLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 240,
  standardHeaders: true,
  legacyHeaders: false,
});

// NOTE: this router is mounted in app.js with express.raw() BEFORE the global
// express.json() so signature verification sees the exact raw bytes. It is
// intentionally outside cookie-auth, CSRF, and JSON parsing.
router.post('/:gateway', webhookLimiter, handleGatewayWebhook);

export default router;
