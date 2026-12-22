import type { SQLiteDatabase } from 'expo-sqlite';

import type { ISODate } from '@/lib/dates';
import { computeOverallProgress, weekStart, type OverallSummary } from '@/lib/overallProgress';

import { getWeightHistories } from './progressionService';

export type ProgressOverview = OverallSummary & {
  totalSessions: number;
  /** Sesiones por semana (lunes de cada semana), para ver la constancia. */
  sessionsPerWeek: { date: ISODate; count: number }[];
  exercises: ExerciseProgress[];
};

/** Todo lo de la pantalla Progreso: índice general + cada máquina. */
export async function getProgressOverview(db: SQLiteDatabase): Promise<ProgressOverview> {
  const exercises = await getAllExerciseProgress(db);
  const summary = computeOverallProgress(exercises);
  const sessions = await db.getAllAsync<{ date: ISODate }>('SELECT date FROM sessions ORDER BY date');
  const perWeek = new Map<ISODate, number>();
  for (const s of sessions) {
    const week = weekStart(s.date);
    perWeek.set(week, (perWeek.get(week) ?? 0) + 1);
  }
  return {
    ...summary,
    totalSessions: sessions.length,
    sessionsPerWeek: Array.from(perWeek, ([date, count]) => ({ date, count })),
    exercises,
  };
}

export type ExerciseProgress = {
  id: number;
  name: string;
  /** Peso por sesión, en orden cronológico (solo sesiones con peso). */
  points: { date: ISODate; weight: number }[];
  record: { weight: number; date: ISODate } | null;
  first: number | null;
  last: number | null;
  lastDate: ISODate | null;
};

/** Progreso de todas las máquinas con al menos un peso registrado. Las más usadas primero. */
export async function getAllExerciseProgress(db: SQLiteDatabase): Promise<ExerciseProgress[]> {
  const exercises = await db.getAllAsync<{ id: number; name: string }>(
    `SELECT DISTINCT e.id, e.name
       FROM exercises e
       JOIN session_entries se ON se.exercise_id = e.id AND se.weight IS NOT NULL`,
  );
  const histories = await getWeightHistories(
    db,
    exercises.map((e) => e.id),
  );

  return exercises
    .map((exercise) => {
      const points = (histories.get(exercise.id) ?? [])
        .filter((p): p is typeof p & { weight: number } => p.weight !== null)
        .map((p) => ({ date: p.date, weight: p.weight }));
      let record: ExerciseProgress['record'] = null;
      for (const p of points) {
        // Ante empate, el récord es la primera vez que se alcanzó.
        if (!record || p.weight > record.weight) record = { weight: p.weight, date: p.date };
      }
      return {
        id: exercise.id,
        name: exercise.name,
        points,
        record,
        first: points[0]?.weight ?? null,
        last: points[points.length - 1]?.weight ?? null,
        lastDate: points[points.length - 1]?.date ?? null,
      };
    })
    .sort(
      (a, b) =>
        b.points.length - a.points.length ||
        (b.lastDate ?? '').localeCompare(a.lastDate ?? '') ||
        a.name.localeCompare(b.name, 'es'),
    );
}
