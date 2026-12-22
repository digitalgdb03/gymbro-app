import { normalizeName } from './text';

/** Palabras que indican peso libre (saltos más finos). */
const FREE_WEIGHT_WORDS = ['mancuerna', 'barra', 'pesa', 'disco', 'kettlebell', 'rusa'];

export const MACHINE_INCREMENT = 5;
export const FREE_WEIGHT_INCREMENT = 2.5;

export function defaultIncrement(exerciseName: string): number {
  const name = normalizeName(exerciseName);
  return FREE_WEIGHT_WORDS.some((w) => name.includes(w)) ? FREE_WEIGHT_INCREMENT : MACHINE_INCREMENT;
}

/**
 * Salto de peso de una máquina: el configurado por el usuario; si no hay,
 * el menor salto registrado en su historial; si tampoco, el valor por defecto
 * (5 en máquinas, 2.5 en mancuernas/barra).
 * @param weights pesos en orden cronológico (null = sin peso).
 */
export function resolveIncrement(
  configured: number | null,
  weights: (number | null)[],
  exerciseName: string,
): number {
  if (configured !== null && configured > 0) return configured;
  const values = weights.filter((w): w is number => w !== null);
  let smallest: number | null = null;
  for (let i = 1; i < values.length; i++) {
    const diff = Math.round(Math.abs(values[i] - values[i - 1]) * 100) / 100;
    if (diff > 0 && (smallest === null || diff < smallest)) smallest = diff;
  }
  return smallest ?? defaultIncrement(exerciseName);
}

/**
 * Regla de subir peso: si en las últimas `n` sesiones donde aparece la máquina
 * se usó el mismo peso, sugiere subir un salto.
 * @param recentWeights pesos por sesión, del más reciente al más antiguo.
 * @returns el peso sugerido, o null si no corresponde.
 */
export function suggestIncrease(
  recentWeights: (number | null)[],
  n: number,
  increment: number,
): number | null {
  if (n < 1 || recentWeights.length < n) return null;
  const last = recentWeights.slice(0, n);
  const first = last[0];
  if (first === null || increment <= 0) return null;
  if (!last.every((w) => w === first)) return null;
  return roundWeight(first + increment);
}

/** Redondea a 2 decimales para evitar errores de coma flotante (7.5 + 2.5…). */
export function roundWeight(value: number): number {
  return Math.round(value * 100) / 100;
}

/** 7.5 → "7,5", 70 → "70". */
export function formatNumber(value: number): string {
  return `${roundWeight(value)}`.replace('.', ',');
}

/** 7.5 → "7,5 kg"; null → "sin peso". */
export function formatWeight(value: number | null): string {
  return value === null ? 'sin peso' : `${formatNumber(value)} kg`;
}

/** Interpreta lo que escribe el usuario ("7,5", "7.5", " 70 "). Devuelve null si no es un número válido. */
export function parseWeightInput(text: string): number | null {
  const clean = text.trim().replace(',', '.');
  if (clean === '' || !/^\d+(\.\d+)?$/.test(clean)) return null;
  return roundWeight(Number(clean));
}
