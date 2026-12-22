import type { Weekday } from './dates';
import { similarity } from './similarity';
import { normalizeName } from './text';

export type PlanTextDay = { weekday: Weekday; groups: string[] };

export type ParsedPlanText = {
  days: PlanTextDay[];
  /** Líneas que no empiezan con un día. */
  ignored: string[];
};

const DAY_WORDS: Record<string, Weekday> = {
  lunes: 1, lun: 1,
  martes: 2, mar: 2,
  miercoles: 3, mie: 3, mier: 3,
  jueves: 4, jue: 4,
  viernes: 5, vie: 5,
  sabado: 6, sab: 6,
  domingo: 7, dom: 7,
};

const REST_WORDS = new Set(['descanso', 'libre', 'nada', 'off', '-']);

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Lee un plan semanal escrito a mano:
 *   "Lunes: Cuádriceps, Aductores y Pantorrilla"
 *   "Lun cuádriceps+aductores+pantorrilla"
 *   "Sábado: descanso"
 * Separadores de grupos: coma, "+", "/", ";" y la palabra "y".
 */
export function parsePlanText(text: string): ParsedPlanText {
  const days: PlanTextDay[] = [];
  const ignored: string[] = [];

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/^[\s\-–—•*]+/, '').trim();
    if (!line) continue;
    const match = /^([^\s:,.\-]+)\.?\s*[:\-–—]?\s*(.*)$/.exec(line);
    const weekday = match ? DAY_WORDS[normalizeName(match[1])] : undefined;
    if (!match || !weekday) {
      ignored.push(line);
      continue;
    }
    const groups = match[2]
      .split(/\s*(?:,|\+|\/|;|\by\b|\be\b)\s*/i)
      .map((g) => g.replace(/\s+/g, ' ').replace(/[.\s]+$/, '').trim())
      .filter((g) => g && !REST_WORDS.has(normalizeName(g)))
      .map(capitalize);
    days.push({ weekday, groups });
  }
  return { days, ignored };
}

/** Sinónimos comunes → nombre base del grupo (normalizado). */
const SYNONYMS: Record<string, string> = {
  pectorales: 'pecho',
  pectoral: 'pecho',
  abdomen: 'abdominales',
  abs: 'abdominales',
  core: 'abdominales',
  gemelos: 'pantorrilla',
  gemelo: 'pantorrilla',
  cuadriceps: 'cuadriceps',
  piernas: 'cuadriceps',
  isquiotibiales: 'femoral',
  isquios: 'femoral',
  hombro: 'hombros',
  deltoides: 'hombros',
  dorsales: 'espalda',
  dorsal: 'espalda',
};

function singular(word: string): string {
  if (word.endsWith('es') && word.length > 4) return word.slice(0, -2);
  if (word.endsWith('s') && word.length > 3) return word.slice(0, -1);
  return word;
}

/** Busca el grupo existente que corresponde a un nombre escrito por el usuario. */
export function matchGroupName<T extends { name: string }>(name: string, groups: T[]): T | null {
  const norm = normalizeName(name);
  const target = SYNONYMS[norm] ?? norm;
  const exact = groups.find((g) => normalizeName(g.name) === target);
  if (exact) return exact;
  const bySingular = groups.find((g) => singular(normalizeName(g.name)) === singular(target));
  if (bySingular) return bySingular;
  let best: { group: T; score: number } | null = null;
  for (const g of groups) {
    const score = similarity(singular(normalizeName(g.name)), singular(target));
    if (score >= 0.8 && (!best || score > best.score)) best = { group: g, score };
  }
  return best?.group ?? null;
}
