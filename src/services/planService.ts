import type { SQLiteDatabase } from 'expo-sqlite';

import type { MuscleGroupRow, PlanDayExerciseRow, PlanDayGroupRow } from '@/db/types';
import type { Weekday } from '@/lib/dates';
import { rankDayExercises } from '@/lib/dayExercises';

/** Plan semanal: día (1-7) → ids de grupos musculares. */
export type WeekPlan = Record<Weekday, number[]>;

export function emptyWeekPlan(): WeekPlan {
  return { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [], 7: [] };
}

export async function getWeekPlan(db: SQLiteDatabase): Promise<WeekPlan> {
  const rows = await db.getAllAsync<PlanDayGroupRow>(
    `SELECT p.weekday, p.muscle_group_id
       FROM plan_day_groups p JOIN muscle_groups g ON g.id = p.muscle_group_id
      ORDER BY p.weekday, g.sort, g.id`,
  );
  const plan = emptyWeekPlan();
  for (const row of rows) plan[row.weekday].push(row.muscle_group_id);
  return plan;
}

export async function saveWeekPlan(db: SQLiteDatabase, plan: WeekPlan): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM plan_day_groups');
    for (const [weekday, groupIds] of Object.entries(plan)) {
      for (const groupId of groupIds) {
        await db.runAsync(
          'INSERT OR IGNORE INTO plan_day_groups (weekday, muscle_group_id) VALUES (?, ?)',
          Number(weekday),
          groupId,
        );
      }
    }
  });
}

export async function getDayGroups(db: SQLiteDatabase, weekday: Weekday): Promise<MuscleGroupRow[]> {
  return db.getAllAsync<MuscleGroupRow>(
    `SELECT g.* FROM plan_day_groups p JOIN muscle_groups g ON g.id = p.muscle_group_id
      WHERE p.weekday = ? ORDER BY g.sort, g.id`,
    weekday,
  );
}

/**
 * Recuerda que una máquina se hizo ese día de la semana, para que siga sugiriéndose
 * aunque después se quite de la sesión donde estaba.
 */
export async function rememberDayExercise(db: SQLiteDatabase, weekday: Weekday, exerciseId: number): Promise<void> {
  await db.runAsync(
    `INSERT INTO plan_day_exercises (weekday, exercise_id, sort, hidden) VALUES (?, ?, 0, 0)
     ON CONFLICT(weekday, exercise_id) DO UPDATE SET hidden = 0`,
    weekday,
    exerciseId,
  );
}

/** Ids de ejercicios sugeridos del día (historial de ese día + los recordados), sin archivados. */
export async function getDayExerciseIds(db: SQLiteDatabase, weekday: Weekday): Promise<number[]> {
  const history = await db.getAllAsync<{ exerciseId: number; sessionId: number; date: string }>(
    `SELECT se.exercise_id AS exerciseId, s.id AS sessionId, s.date
       FROM session_entries se
       JOIN sessions s ON s.id = se.session_id
       JOIN exercises e ON e.id = se.exercise_id
      WHERE s.weekday = ? AND e.archived = 0`,
    weekday,
  );
  const adjustments = await db.getAllAsync<PlanDayExerciseRow>(
    `SELECT p.* FROM plan_day_exercises p JOIN exercises e ON e.id = p.exercise_id
      WHERE p.weekday = ? AND e.archived = 0`,
    weekday,
  );
  // Ya no se ocultan máquinas: las que se ocultaron antes vuelven a sugerirse.
  return rankDayExercises(
    history,
    adjustments.filter((a) => a.hidden !== 1).map((a) => ({ exerciseId: a.exercise_id, hidden: false, sort: a.sort })),
  );
}
