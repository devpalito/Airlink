export const STATUS_FLOW = ['Order Placed', 'Shipped', 'Arrived', 'Out for Delivery', 'Delivered'];

export const STATUS_META = {
  'Order Placed': { label: 'Order Placed', hint: 'Your package is received, inspected and registered into the Airlink network.' },
  Shipped: { label: 'Shipped', hint: 'Your parcel departs on a scheduled air-cargo flight to its destination country.' },
  Arrived: { label: 'Arrived', hint: 'The package lands at the destination and is handed over for door-to-door delivery.' },
  'Out for Delivery': { label: 'Out for Delivery', hint: 'A courier is on the way to the delivery address.' },
  Delivered: { label: 'Delivered', hint: 'The package has been delivered. Thank you for shipping with Airlink.' },
};

export const statusIndex = (status) => Math.max(0, STATUS_FLOW.indexOf(status));

export function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function carrierBadge(pkg) {
  return {
    name: pkg?.carrier?.name || 'AIRLINK',
    code: pkg?.carrier?.code || 'AI',
    bg: pkg?.carrier?.bgColor || '#0a2138',
    fg: pkg?.carrier?.textColor || '#ffffff',
  };
}

export const CARRIERS = [
  { name: 'AIRLINK', code: 'AI', bgColor: '#0a2138', textColor: '#ffffff' },
  { name: 'UPS', code: 'UP', bgColor: '#351c15', textColor: '#ffb500' },
  { name: 'FedEx', code: 'FE', bgColor: '#4d148c', textColor: '#ffffff' },
  { name: 'DHL', code: 'DH', bgColor: '#ffcc00', textColor: '#d40511' },
  { name: 'USPS', code: 'US', bgColor: '#004b87', textColor: '#ffffff' },
  { name: 'Aramex', code: 'AR', bgColor: '#e30613', textColor: '#ffffff' },
  { name: 'India Post', code: 'IN', bgColor: '#b02a30', textColor: '#ffffff' },
  { name: 'BlueDart', code: 'BL', bgColor: '#003a70', textColor: '#ffffff' },
];
