import type { SQLiteDatabase } from 'expo-sqlite';

import type { ExerciseRow } from '@/db/types';
import { normalizeName } from '@/lib/text';

export type ExerciseWithStats = ExerciseRow & {
  group_name: string | null;
  uses: number;
  last_date: string | null;
};

export async function listExercises(
  db: SQLiteDatabase,
  options: { includeArchived?: boolean } = {},
): Promise<ExerciseWithStats[]> {
  return db.getAllAsync<ExerciseWithStats>(
    `SELECT e.*, g.name AS group_name,
            COUNT(se.id) AS uses,
            MAX(s.date) AS last_date
       FROM exercises e
       LEFT JOIN muscle_groups g ON g.id = e.muscle_group_id
       LEFT JOIN session_entries se ON se.exercise_id = e.id
       LEFT JOIN sessions s ON s.id = se.session_id
      ${options.includeArchived ? '' : 'WHERE e.archived = 0'}
      GROUP BY e.id
      ORDER BY e.name COLLATE NOCASE`,
  );
}

export async function getExercise(db: SQLiteDatabase, id: number): Promise<ExerciseRow | null> {
  return db.getFirstAsync<ExerciseRow>('SELECT * FROM exercises WHERE id = ?', id);
}

/** Busca un ejercicio por nombre ignorando mayúsculas, acentos y espacios extra. */
export async function findExerciseByName(db: SQLiteDatabase, name: string): Promise<ExerciseRow | null> {
  const norm = normalizeName(name);
  const all = await db.getAllAsync<ExerciseRow>('SELECT * FROM exercises');
  return all.find((e) => normalizeName(e.name) === norm) ?? null;
}

export async function createExercise(
  db: SQLiteDatabase,
  name: string,
  muscleGroupId: number | null = null,
): Promise<number> {
  const clean = name.replace(/\s+/g, ' ').trim();
  if (!clean) throw new Error('Escribe un nombre.');
  if (await findExerciseByName(db, clean)) throw new Error(`Ya existe un ejercicio llamado "${clean}".`);
  const result = await db.runAsync(
    'INSERT INTO exercises (name, muscle_group_id) VALUES (?, ?)',
    clean,
    muscleGroupId,
  );
  return result.lastInsertRowId;
}

/** Devuelve el id del ejercicio con ese nombre; si no existe lo crea (y si estaba archivado lo reactiva). */
export async function findOrCreateExercise(
  db: SQLiteDatabase,
  name: string,
  muscleGroupId: number | null = null,
): Promise<number> {
  const found = await findExerciseByName(db, name);
  if (found) {
    if (found.archived) await db.runAsync('UPDATE exercises SET archived = 0 WHERE id = ?', found.id);
    return found.id;
  }
  return createExercise(db, name, muscleGroupId);
}

/** Crea (o reutiliza) un ejercicio del catálogo sugerido, asignándole su grupo si existe. */
export async function addExerciseFromCatalog(db: SQLiteDatabase, name: string, groupName: string): Promise<number> {
  const groups = await db.getAllAsync<{ id: number; name: string }>('SELECT id, name FROM muscle_groups');
  const group = groups.find((g) => normalizeName(g.name) === normalizeName(groupName));
  return findOrCreateExercise(db, name, group?.id ?? null);
}

export async function renameExercise(db: SQLiteDatabase, id: number, name: string): Promise<void> {
  const clean = name.replace(/\s+/g, ' ').trim();
  if (!clean) throw new Error('Escribe un nombre.');
  const existing = await findExerciseByName(db, clean);
  if (existing && existing.id !== id) {
    throw new Error(`Ya existe "${existing.name}". Si son el mismo, usa "Fusionar".`);
  }
  await db.runAsync('UPDATE exercises SET name = ? WHERE id = ?', clean, id);
}

export async function updateExercise(
  db: SQLiteDatabase,
  id: number,
  changes: { muscleGroupId?: number | null; increment?: number | null; notes?: string | null },
): Promise<void> {
  if ('muscleGroupId' in changes) {
    await db.runAsync('UPDATE exercises SET muscle_group_id = ? WHERE id = ?', changes.muscleGroupId ?? null, id);
  }
  if ('increment' in changes) {
    await db.runAsync('UPDATE exercises SET increment = ? WHERE id = ?', changes.increment ?? null, id);
  }
  if ('notes' in changes) {
    await db.runAsync('UPDATE exercises SET notes = ? WHERE id = ?', changes.notes ?? null, id);
  }
}

export async function setExerciseArchived(db: SQLiteDatabase, id: number, archived: boolean): Promise<void> {
  await db.runAsync('UPDATE exercises SET archived = ? WHERE id = ?', archived ? 1 : 0, id);
}

/** Borra el ejercicio y todos sus registros en sesiones. */
export async function deleteExercise(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM exercises WHERE id = ?', id);
}

/** Fusiona `sourceId` dentro de `targetId`: su historial pasa al destino y el origen se borra. */
export async function mergeExercises(db: SQLiteDatabase, sourceId: number, targetId: number): Promise<void> {
  if (sourceId === targetId) return;
  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE session_entries SET exercise_id = ? WHERE exercise_id = ?', targetId, sourceId);
    await db.runAsync(
      `INSERT OR IGNORE INTO plan_day_exercises (weekday, exercise_id, sort, hidden)
       SELECT weekday, ?, sort, hidden FROM plan_day_exercises WHERE exercise_id = ?`,
      targetId,
      sourceId,
    );
    await db.runAsync('DELETE FROM exercises WHERE id = ?', sourceId);
  });
}
