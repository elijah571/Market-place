const MAP = {
  // Order status
  processing: 'pill-processing',
  pendingpayment: 'pill-processing',
  shipped: 'pill-shipped',
  delivered: 'pill-delivered',
  cancelled: 'pill-failed',
  // Payment / transaction status
  paid: 'pill-delivered',
  successful: 'pill-delivered',
  pending: 'pill-processing',
  failed: 'pill-failed',
  refunded: 'pill-shipped',
  // Product status
  live: 'pill-delivered',
  'low stock': 'pill-processing',
  // System
  up: 'pill-delivered',
  ready: 'pill-delivered',
  down: 'pill-failed',
};

const LABELS = {
  pendingpayment: 'Pending payment',
};

export default function StatusPill({ status, className = '' }) {
  if (!status) return null;
  const key = String(status).toLowerCase();
  const cls = MAP[key] || 'pill-neutral';
  const label = LABELS[key] || status;
  return <span className={`${cls} ${className}`}>{label}</span>;
}
