import { format, formatDistanceToNowStrict, isThisYear, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

/** Moneda en pesos mexicanos. */
export function formatCurrency(value: number, options: Intl.NumberFormatOptions = {}): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    maximumFractionDigits: 0,
    ...options,
  }).format(value);
}

export function formatCompactCurrency(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${Math.round(value / 1000)}k`;
  return `$${value}`;
}

const toDate = (value: string | Date) => (typeof value === 'string' ? parseISO(value) : value);

export function formatDate(value: string | Date, pattern = 'dd MMM yyyy'): string {
  return format(toDate(value), pattern, { locale: es });
}

export function formatDateTime(value: string | Date): string {
  return format(toDate(value), "EEE d MMM · HH:mm 'hrs'", { locale: es });
}

export function formatTime(value: string | Date): string {
  return format(toDate(value), 'HH:mm', { locale: es });
}

export function formatDayLabel(value: string | Date): string {
  const date = toDate(value);
  return format(date, isThisYear(date) ? 'EEEE d MMM' : 'd MMM yyyy', { locale: es });
}

export function formatRelative(value: string | Date): string {
  return formatDistanceToNowStrict(toDate(value), { addSuffix: true, locale: es });
}

export function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (digits.length === 10) {
    return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
  }
  return value;
}

export function initials(fullName: string): string {
  return fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
}
