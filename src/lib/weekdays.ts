import type { Weekday } from './dates';
import { normalizeName } from './text';

export const WEEKDAYS: { value: Weekday; name: string; short: string }[] = [
  { value: 1, name: 'Lunes', short: 'Lun' },
  { value: 2, name: 'Martes', short: 'Mar' },
  { value: 3, name: 'Miércoles', short: 'Mié' },
  { value: 4, name: 'Jueves', short: 'Jue' },
  { value: 5, name: 'Viernes', short: 'Vie' },
  { value: 6, name: 'Sábado', short: 'Sáb' },
  { value: 7, name: 'Domingo', short: 'Dom' },
];

export function weekdayName(weekday: number): string {
  return WEEKDAYS[weekday - 1]?.name ?? '';
}

export function weekdayShort(weekday: number): string {
  return WEEKDAYS[weekday - 1]?.short ?? '';
}

const NORMALIZED_DAYS: Record<string, Weekday> = {
  lunes: 1,
  martes: 2,
  miercoles: 3,
  jueves: 4,
  viernes: 5,
  sabado: 6,
  domingo: 7,
};

const MONTHS: Record<string, number> = {
  ene: 1, enero: 1,
  feb: 2, febrero: 2,
  mar: 3, marzo: 3,
  abr: 4, abril: 4,
  may: 5, mayo: 5,
  jun: 6, junio: 6,
  jul: 7, julio: 7,
  ago: 8, agosto: 8,
  sep: 9, sept: 9, septiembre: 9, set: 9, setiembre: 9,
  oct: 10, octubre: 10,
  nov: 11, noviembre: 11,
  dic: 12, diciembre: 12,
};

export type ExplicitDate = { day: number; month: number; year: number | null };

export type DayLine = { weekday: Weekday; explicitDate: ExplicitDate | null };

function normalizeYear(raw: string | undefined): number | null {
  if (!raw) return null;
  const year = Number(raw);
  return raw.length === 2 ? 2000 + year : year;
}

/** Interpreta "3/11", "3-11-2026", "4-nov", "4 de noviembre". Devuelve null si no es una fecha. */
export function parseExplicitDate(text: string): ExplicitDate | null {
  const numeric = /^(\d{1,2})\s*[/\-.]\s*(\d{1,2})(?:\s*[/\-.]\s*(\d{2}|\d{4}))?$/.exec(text);
  if (numeric) {
    const day = Number(numeric[1]);
    const month = Number(numeric[2]);
    if (day < 1 || day > 31 || month < 1 || month > 12) return null;
    return { day, month, year: normalizeYear(numeric[3]) };
  }
  const named = /^(\d{1,2})\s*(?:[/\-.]|\s|de)\s*([a-z]+)\.?(?:\s*(?:[/\-.]|\s|de)\s*(\d{2}|\d{4}))?$/.exec(text);
  if (named) {
    const day = Number(named[1]);
    const month = MONTHS[named[2]];
    if (!month || day < 1 || day > 31) return null;
    return { day, month, year: normalizeYear(named[3]) };
  }
  return null;
}

/**
 * Si la línea es un día de la semana ("-Lunes", " Miércoles", "Martes 4-nov"),
 * devuelve el día y la fecha explícita si la trae. Si no, null.
 */
export function parseDayLine(line: string): DayLine | null {
  const text = normalizeName(line.replace(/^[\s\-–—•*]+/, '')).replace(/[:,]$/, '').trim();
  const match = /^([a-z]+)\b\s*[,:]?\s*(.*)$/.exec(text);
  if (!match) return null;
  const weekday = NORMALIZED_DAYS[match[1]];
  if (!weekday) return null;
  const rest = match[2].trim();
  if (rest === '') return { weekday, explicitDate: null };
  const explicitDate = parseExplicitDate(rest);
  return explicitDate ? { weekday, explicitDate } : null;
}
