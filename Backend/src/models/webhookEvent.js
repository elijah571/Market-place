import mongoose from 'mongoose';

/**
 * Records every webhook event we have already processed so duplicate / replayed
 * deliveries from a gateway are handled exactly once. The unique (gateway,
 * eventId) index is the idempotency gate: a second insert for the same event
 * fails with a duplicate-key error, which the caller treats as "already seen".
 */
const webhookEventSchema = new mongoose.Schema(
  {
    gateway: {
      type: String,
      enum: ['stripe', 'paystack', 'flutterwave'],
      required: true,
    },
    eventId: {
      type: String,
      required: true,
      trim: true,
    },
    eventType: {
      type: String,
      trim: true,
      default: '',
    },
    reference: {
      type: String,
      trim: true,
      default: '',
    },
    processedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

webhookEventSchema.index({ gateway: 1, eventId: 1 }, { unique: true });

export const WebhookEvent = mongoose.model('WebhookEvent', webhookEventSchema);
