import type { Weekday } from './dates';
import { parseDayLine, type ExplicitDate } from './weekdays';

export type ParsedEntry = {
  /** Nombre tal como lo escribió el usuario (espacios colapsados). */
  name: string;
  weight: number | null;
  note: string | null;
};

export type ParsedSession = {
  weekday: Weekday;
  explicitDate: ExplicitDate | null;
  entries: ParsedEntry[];
};

export type ParsedNotes = {
  sessions: ParsedSession[];
  /** Líneas con texto antes del primer día (por ejemplo el título "Gym"). */
  ignoredLines: string[];
};

function collapseSpaces(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

/**
 * Línea de ejercicio: nombre = texto hasta el primer número; peso = ese número
 * (acepta "7.5" y "7,5"); el resto de la línea es la nota. Sin número → sin peso.
 */
export function parseEntryLine(line: string): ParsedEntry | null {
  const text = collapseSpaces(line.replace(/^[\s\-–—•*]+/, ''));
  if (text === '') return null;
  const match = /^(.*?)(\d+(?:[.,]\d+)?)(.*)$/.exec(text);
  if (!match) return { name: text, weight: null, note: null };

  const name = collapseSpaces(match[1]);
  const weight = Number(match[2].replace(',', '.'));
  const note = collapseSpaces(match[3]).replace(/^(kg|kgs|kilos)\b\s*/i, '');
  if (name === '') {
    // La línea empieza con número ("20 sentadillas"): el texto restante es el nombre.
    return note ? { name: note, weight, note: null } : null;
  }
  return { name, weight, note: note === '' ? null : note };
}

/** Convierte el texto del block de notas en sesiones (sin fechas todavía; ver inferDates). */
export function parseNotes(text: string): ParsedNotes {
  const sessions: ParsedSession[] = [];
  const ignoredLines: string[] = [];
  let current: ParsedSession | null = null;

  for (const rawLine of text.split(/\r?\n/)) {
    if (rawLine.trim() === '') continue;

    const day = parseDayLine(rawLine);
    if (day) {
      current = { weekday: day.weekday, explicitDate: day.explicitDate, entries: [] };
      sessions.push(current);
      continue;
    }

    if (!current) {
      ignoredLines.push(rawLine.trim());
      continue;
    }

    const entry = parseEntryLine(rawLine);
    if (entry) current.entries.push(entry);
  }

  return { sessions, ignoredLines };
}
