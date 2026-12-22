/** Series de una máquina dentro de una sesión. */

/** Repeticiones con las que arranca una serie nueva (cada quien la cambia). */
export const DEFAULT_REPS = 12;

export type SetValues = { weight: number | null; reps: number | null };

/**
 * Serie nueva: copia la anterior (peso y reps); si es la primera, arranca con el
 * peso de la última vez y las repeticiones por defecto.
 */
export function nextSet(previous: SetValues | undefined, lastWeight: number | null): SetValues {
  if (previous) return { weight: previous.weight, reps: previous.reps ?? DEFAULT_REPS };
  return { weight: lastWeight, reps: DEFAULT_REPS };
}

/**
 * Peso que cuenta para "Última vez" y "Sube a…": el de la última serie que tenga peso
 * (si en la última serie subiste, cuenta ese).
 */
export function countedWeight(sets: SetValues[]): number | null {
  for (let i = sets.length - 1; i >= 0; i--) {
    if (sets[i].weight !== null) return sets[i].weight;
  }
  return null;
}
