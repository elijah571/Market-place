import { loadStripe } from '@stripe/stripe-js';

const publishableKey = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || '';

// A single shared Stripe instance. Null when no key is configured so the UI
// can fall back to a clear message instead of crashing.
export const stripePromise = publishableKey ? loadStripe(publishableKey) : null;
export const stripeConfigured = Boolean(publishableKey);
