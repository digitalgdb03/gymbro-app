import type { SQLiteDatabase } from 'expo-sqlite';

import type { MuscleGroupRow } from '@/db/types';
import { normalizeName } from '@/lib/text';

export async function listMuscleGroups(db: SQLiteDatabase): Promise<MuscleGroupRow[]> {
  return db.getAllAsync<MuscleGroupRow>('SELECT * FROM muscle_groups ORDER BY sort, id');
}

async function assertUniqueName(db: SQLiteDatabase, name: string, exceptId?: number): Promise<void> {
  const groups = await listMuscleGroups(db);
  const norm = normalizeName(name);
  if (groups.some((g) => g.id !== exceptId && normalizeName(g.name) === norm)) {
    throw new Error(`Ya existe un grupo llamado "${name}".`);
  }
}

export async function createMuscleGroup(db: SQLiteDatabase, name: string): Promise<number> {
  const clean = name.trim();
  if (!clean) throw new Error('Escribe un nombre.');
  await assertUniqueName(db, clean);
  const max = await db.getFirstAsync<{ m: number | null }>('SELECT MAX(sort) AS m FROM muscle_groups');
  const result = await db.runAsync(
    'INSERT INTO muscle_groups (name, sort) VALUES (?, ?)',
    clean,
    (max?.m ?? -1) + 1,
  );
  return result.lastInsertRowId;
}

export async function renameMuscleGroup(db: SQLiteDatabase, id: number, name: string): Promise<void> {
  const clean = name.trim();
  if (!clean) throw new Error('Escribe un nombre.');
  await assertUniqueName(db, clean, id);
  await db.runAsync('UPDATE muscle_groups SET name = ? WHERE id = ?', clean, id);
}

/** Borra el grupo: sus ejercicios quedan sin grupo y sale del plan semanal. */
export async function deleteMuscleGroup(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM muscle_groups WHERE id = ?', id);
}

/** Fusiona `sourceId` dentro de `targetId`: ejercicios y plan pasan al destino. */
export async function mergeMuscleGroups(db: SQLiteDatabase, sourceId: number, targetId: number): Promise<void> {
  if (sourceId === targetId) return;
  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE exercises SET muscle_group_id = ? WHERE muscle_group_id = ?', targetId, sourceId);
    await db.runAsync(
      `INSERT OR IGNORE INTO plan_day_groups (weekday, muscle_group_id)
       SELECT weekday, ? FROM plan_day_groups WHERE muscle_group_id = ?`,
      targetId,
      sourceId,
    );
    await db.runAsync('DELETE FROM muscle_groups WHERE id = ?', sourceId);
  });
}

/** Mueve un grupo una posición arriba (-1) o abajo (+1). */
export async function moveMuscleGroup(db: SQLiteDatabase, id: number, direction: -1 | 1): Promise<void> {
  const groups = await listMuscleGroups(db);
  const index = groups.findIndex((g) => g.id === id);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= groups.length) return;
  const reordered = [...groups];
  [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
  await db.withTransactionAsync(async () => {
    for (const [sort, g] of reordered.entries()) {
      await db.runAsync('UPDATE muscle_groups SET sort = ? WHERE id = ?', sort, g.id);
    }
  });
}
