/**
 * Fechas de calendario sin hora, en formato ISO `YYYY-MM-DD`.
 * Internamente se calcula en UTC para evitar problemas con el horario de verano.
 */
export type ISODate = string;

/** Día de la semana ISO: 1 = lunes … 7 = domingo. */
export type Weekday = 1 | 2 | 3 | 4 | 5 | 6 | 7;

const MS_PER_DAY = 86_400_000;

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

export function makeISODate(year: number, month: number, day: number): ISODate {
  return `${year}-${pad(month)}-${pad(day)}`;
}

export function isValidISODate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

function toUTC(iso: ISODate): number {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

function fromUTC(ms: number): ISODate {
  const date = new Date(ms);
  return makeISODate(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
}

/** Fecha local de hoy (según el reloj del celular). */
export function todayISO(now: Date = new Date()): ISODate {
  return makeISODate(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export function addDays(iso: ISODate, days: number): ISODate {
  return fromUTC(toUTC(iso) + days * MS_PER_DAY);
}

/** Días transcurridos de `from` a `to` (positivo si `to` es posterior). */
export function daysBetween(from: ISODate, to: ISODate): number {
  return Math.round((toUTC(to) - toUTC(from)) / MS_PER_DAY);
}

export function weekdayOf(iso: ISODate): Weekday {
  const jsDay = new Date(toUTC(iso)).getUTCDay(); // 0 = domingo
  return (jsDay === 0 ? 7 : jsDay) as Weekday;
}

export function yearOf(iso: ISODate): number {
  return Number(iso.slice(0, 4));
}

/** Fecha más reciente con ese día de la semana que sea <= `iso` (o < si `strict`). */
export function previousWeekday(iso: ISODate, weekday: Weekday, strict: boolean): ISODate {
  let diff = (weekdayOf(iso) - weekday + 7) % 7;
  if (diff === 0 && strict) diff = 7;
  return addDays(iso, -diff);
}

/** Próxima fecha con ese día de la semana que sea > `iso`. */
export function nextWeekday(iso: ISODate, weekday: Weekday): ISODate {
  let diff = (weekday - weekdayOf(iso) + 7) % 7;
  if (diff === 0) diff = 7;
  return addDays(iso, diff);
}

const MONTHS_SHORT = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

export function monthShortName(month: number): string {
  return MONTHS_SHORT[month - 1];
}

/** "2 nov 2026" (o "2 nov" si `withYear` es false). */
export function formatDate(iso: ISODate, withYear = true): string {
  const [y, m, d] = iso.split('-').map(Number);
  return withYear ? `${d} ${MONTHS_SHORT[m - 1]} ${y}` : `${d} ${MONTHS_SHORT[m - 1]}`;
}

/** "hoy", "ayer", "hace 7 días". */
export function formatDaysAgo(days: number): string {
  if (days <= 0) return 'hoy';
  if (days === 1) return 'ayer';
  return `hace ${days} días`;
}
