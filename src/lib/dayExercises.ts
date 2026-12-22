import type { ISODate } from './dates';

/** Una aparición de un ejercicio en una sesión de ese día de la semana. */
export type DayHistoryRow = { exerciseId: number; sessionId: number; date: ISODate };

/** Ajuste manual del usuario a las máquinas de un día (datos antiguos). */
export type DayAdjustment = { exerciseId: number; hidden: boolean; sort: number };

/**
 * Máquinas sugeridas de un día: las del historial de ese día de la semana,
 * ordenadas por frecuencia (sesiones donde aparecen) y luego por la más reciente.
 * Se quitan las ocultadas por el usuario y se agregan al final las que agregó a mano.
 */
export function rankDayExercises(history: DayHistoryRow[], adjustments: DayAdjustment[]): number[] {
  const stats = new Map<number, { sessions: Set<number>; last: ISODate }>();
  for (const row of history) {
    const s = stats.get(row.exerciseId) ?? { sessions: new Set<number>(), last: row.date };
    s.sessions.add(row.sessionId);
    if (row.date > s.last) s.last = row.date;
    stats.set(row.exerciseId, s);
  }

  const hidden = new Set(adjustments.filter((a) => a.hidden).map((a) => a.exerciseId));
  const fromHistory = Array.from(stats.entries())
    .filter(([id]) => !hidden.has(id))
    .sort(([, a], [, b]) => b.sessions.size - a.sessions.size || (a.last < b.last ? 1 : a.last > b.last ? -1 : 0))
    .map(([id]) => id);

  const added = adjustments
    .filter((a) => !a.hidden && !stats.has(a.exerciseId))
    .sort((a, b) => a.sort - b.sort)
    .map((a) => a.exerciseId);

  return [...fromHistory, ...added];
}
