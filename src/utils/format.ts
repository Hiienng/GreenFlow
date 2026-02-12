import { format, formatDistanceToNow, parseISO } from 'date-fns';
import { vi } from 'date-fns/locale';

/**
 * Format VND currency
 */
export function formatVND(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Format time from ISO string or TIME (HH:mm)
 */
export function formatTime(time: string): string {
  if (time.includes('T')) {
    return format(parseISO(time), 'HH:mm');
  }
  return time.slice(0, 5); // "07:30:00" → "07:30"
}

/**
 * Format date to Vietnamese
 */
export function formatDate(date: string): string {
  return format(parseISO(date), 'dd/MM/yyyy');
}

/**
 * Format relative time in Vietnamese
 */
export function formatRelative(date: string): string {
  return formatDistanceToNow(parseISO(date), { addSuffix: true, locale: vi });
}

/**
 * Format distance in km
 */
export function formatDistance(meters: number): string {
  if (meters < 1000) {
    return `${Math.round(meters)}m`;
  }
  return `${(meters / 1000).toFixed(1)}km`;
}

/**
 * Calculate distance between two coordinates (Haversine formula)
 */
export function getDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371; // Earth radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}

/**
 * Format days array to readable string
 * [1,2,3,4,5] → "T2-T6"
 */
export function formatDays(days: number[]): string {
  const labels = ['', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  if (days.length === 0) return '';
  if (arraysEqual(days, [1, 2, 3, 4, 5])) return 'T2-T6';
  if (arraysEqual(days, [1, 2, 3, 4, 5, 6, 7])) return 'Hang ngay';
  return days.map(d => labels[d]).join(', ');
}

function arraysEqual(a: number[], b: number[]): boolean {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}
