import type { ExpiryStatus } from '../types';

export function expiryStatusFor(expiryDate: number | null): ExpiryStatus {
  if (!expiryDate) return 'none';
  const days = Math.ceil((expiryDate - Date.now()) / 86_400_000);
  if (days < 0) return 'expired';
  if (days <= 30) return 'expiring';
  return 'ok';
}

export function maskDocNumber(n: string | null): string {
  if (!n) return '';
  if (n.length <= 5) return '*****';
  return `${n.slice(0, 5)}-******-${n.slice(-1)}`;
}
