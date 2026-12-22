import type { SQLiteDatabase } from 'expo-sqlite';

import type { ImportSession } from '@/lib/importResolve';
import { normalizeName } from '@/lib/text';

import { rememberDayExercise } from './planService';

export type ImportResult = { sessions: number; entries: number; newExercises: number };

/**
 * Guarda las sesiones importadas (source = 'import'). Reutiliza los ejercicios
 * que ya existen con el mismo nombre y crea los que faltan. Todo o nada.
 * No toca los grupos del plan semanal; sí recuerda qué máquinas se hicieron cada día.
 */
export async function saveImportedSessions(db: SQLiteDatabase, sessions: ImportSession[]): Promise<ImportResult> {
  const result: ImportResult = { sessions: 0, entries: 0, newExercises: 0 };
  await db.withTransactionAsync(async () => {
    const existing = await db.getAllAsync<{ id: number; name: string; archived: number }>(
      'SELECT id, name, archived FROM exercises',
    );
    const idByName = new Map(existing.map((e) => [normalizeName(e.name), e.id]));
    const archivedIds = new Set(existing.filter((e) => e.archived).map((e) => e.id));

    const exerciseId = async (name: string): Promise<number> => {
      const key = normalizeName(name);
      const found = idByName.get(key);
      if (found !== undefined) {
        if (archivedIds.delete(found)) await db.runAsync('UPDATE exercises SET archived = 0 WHERE id = ?', found);
        return found;
      }
      const inserted = await db.runAsync('INSERT INTO exercises (name) VALUES (?)', name.trim());
      idByName.set(key, inserted.lastInsertRowId);
      result.newExercises++;
      return inserted.lastInsertRowId;
    };

    for (const session of sessions) {
      const inserted = await db.runAsync(
        "INSERT INTO sessions (date, weekday, notes, source) VALUES (?, ?, NULL, 'import')",
        session.date,
        session.weekday,
      );
      result.sessions++;
      for (const [sort, entry] of session.entries.entries()) {
        const id = await exerciseId(entry.name);
        await db.runAsync(
          'INSERT INTO session_entries (session_id, exercise_id, weight, note, sort) VALUES (?, ?, ?, ?, ?)',
          inserted.lastInsertRowId,
          id,
          entry.weight,
          entry.note,
          sort,
        );
        await rememberDayExercise(db, session.weekday, id);
        result.entries++;
      }
    }
  });
  return result;
}
