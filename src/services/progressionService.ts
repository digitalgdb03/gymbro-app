import type { SQLiteDatabase } from 'expo-sqlite';

import { SETTING_KEYS } from '@/constants/settings';
import type { ISODate } from '@/lib/dates';
import { resolveIncrement, suggestIncrease } from '@/lib/progression';

import { getNumberSetting } from './settingsService';

/** Un punto del historial: el peso de un ejercicio en una sesión (el último registro de esa sesión). */
export type WeightPoint = { sessionId: number; date: ISODate; weight: number | null };

export type ExerciseInsight = {
  exerciseId: number;
  lastWeight: number | null;
  lastDate: ISODate | null;
  increment: number;
  /** Peso sugerido si toca subir; null si no. */
  suggestedWeight: number | null;
};

type HistoryRow = {
  exercise_id: number;
  session_id: number;
  date: ISODate;
  weight: number | null;
  entry_id: number;
};

/** Historial por sesión (orden cronológico) de varios ejercicios a la vez. */
export async function getWeightHistories(
  db: SQLiteDatabase,
  exerciseIds: number[],
): Promise<Map<number, WeightPoint[]>> {
  const result = new Map<number, WeightPoint[]>(exerciseIds.map((id) => [id, []]));
  if (exerciseIds.length === 0) return result;
  const placeholders = exerciseIds.map(() => '?').join(',');
  const rows = await db.getAllAsync<HistoryRow>(
    `SELECT se.exercise_id, se.session_id, s.date, se.weight, se.id AS entry_id
       FROM session_entries se
       JOIN sessions s ON s.id = se.session_id
      WHERE se.exercise_id IN (${placeholders})
      ORDER BY s.date, s.id, se.sort, se.id`,
    exerciseIds,
  );
  for (const row of rows) {
    const points = result.get(row.exercise_id)!;
    const last = points[points.length - 1];
    // Si un ejercicio aparece dos veces en la misma sesión, cuenta el último registro.
    if (last && last.sessionId === row.session_id) last.weight = row.weight;
    else points.push({ sessionId: row.session_id, date: row.date, weight: row.weight });
  }
  return result;
}

export async function getWeightHistory(db: SQLiteDatabase, exerciseId: number): Promise<WeightPoint[]> {
  return (await getWeightHistories(db, [exerciseId])).get(exerciseId) ?? [];
}

/** Último peso, salto y sugerencia de subir para cada ejercicio. */
export async function getExerciseInsights(
  db: SQLiteDatabase,
  exercises: { id: number; name: string; increment: number | null }[],
  options: { excludeSessionId?: number } = {},
): Promise<Map<number, ExerciseInsight>> {
  const n = await getNumberSetting(db, SETTING_KEYS.progressionSessions);
  const histories = await getWeightHistories(
    db,
    exercises.map((e) => e.id),
  );
  const insights = new Map<number, ExerciseInsight>();
  for (const exercise of exercises) {
    const points = (histories.get(exercise.id) ?? []).filter((p) => p.sessionId !== options.excludeSessionId);
    const weights = points.map((p) => p.weight);
    const increment = resolveIncrement(exercise.increment, weights, exercise.name);
    const lastWithWeight = [...points].reverse().find((p) => p.weight !== null);
    const last = points[points.length - 1];
    insights.set(exercise.id, {
      exerciseId: exercise.id,
      lastWeight: lastWithWeight?.weight ?? null,
      lastDate: last?.date ?? null,
      increment,
      suggestedWeight: suggestIncrease([...weights].reverse(), n, increment),
    });
  }
  return insights;
}
