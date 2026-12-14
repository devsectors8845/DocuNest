export function daysUntil(expiryDate: number | null): number | null {
  if (!expiryDate) return null;
  return Math.ceil((expiryDate - Date.now()) / 86_400_000);
}

export function formatDate(ts: number | null): string {
  if (!ts) return 'No expiry';
  return new Date(ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function expiryLabel(ts: number | null): string {
  const d = daysUntil(ts);
  if (d === null) return 'No expiry';
  if (d < 0) return `Expired ${Math.abs(d)} days ago`;
  if (d === 0) return 'Expires today';
  if (d === 1) return 'Expires tomorrow';
  return `Expires in ${d} days`;
}

export function formatPKR(n: number | null): string {
  if (n === null) return 'Varies — verify at office';
  return `Rs ${n.toLocaleString('en-PK')}`;
}
