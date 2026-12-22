import type { SQLiteDatabase } from 'expo-sqlite';

import type { SessionRow, SessionSetRow, SessionSource } from '@/db/types';
import type { ISODate, Weekday } from '@/lib/dates';
import { countedWeight, type SetValues } from '@/lib/sets';

import { rememberDayExercise } from './planService';

export type SessionEntryView = {
  id: number;
  exerciseId: number;
  exerciseName: string;
  increment: number | null;
  /** Peso que cuenta (el de la última serie con peso). */
  weight: number | null;
  note: string | null;
  /** Series guardadas (vacío en sesiones importadas o de antes de las series). */
  sets: SetValues[];
};

export type SessionDetail = SessionRow & { entries: SessionEntryView[] };

export type SessionSummary = SessionRow & { entry_count: number; exercise_names: string | null };

/** Máquina de una sesión a guardar. Si trae series, el peso que cuenta sale de ellas. */
export type EntryDraftInput = {
  exerciseId: number;
  weight: number | null;
  note: string | null;
  sets?: SetValues[];
};

/** Sesión a guardar (nueva si no trae id). */
export type SessionDraft = {
  id?: number;
  date: ISODate;
  /** Día de la rutina (puede no coincidir con la fecha si se entrenó otra rutina). */
  weekday: Weekday;
  notes: string | null;
  source?: SessionSource;
  entries: EntryDraftInput[];
};

export async function listSessions(db: SQLiteDatabase): Promise<SessionSummary[]> {
  return db.getAllAsync<SessionSummary>(
    `SELECT s.*, COUNT(se.id) AS entry_count,
            GROUP_CONCAT(e.name, ', ') AS exercise_names
       FROM sessions s
       LEFT JOIN session_entries se ON se.session_id = s.id
       LEFT JOIN exercises e ON e.id = se.exercise_id
      GROUP BY s.id
      ORDER BY s.date DESC, s.id DESC`,
  );
}

export async function getSession(db: SQLiteDatabase, id: number): Promise<SessionDetail | null> {
  const session = await db.getFirstAsync<SessionRow>('SELECT * FROM sessions WHERE id = ?', id);
  if (!session) return null;
  const rows = await db.getAllAsync<Omit<SessionEntryView, 'sets'>>(
    `SELECT se.id, se.exercise_id AS exerciseId, e.name AS exerciseName, e.increment,
            se.weight, se.note
       FROM session_entries se JOIN exercises e ON e.id = se.exercise_id
      WHERE se.session_id = ?
      ORDER BY se.sort, se.id`,
    id,
  );
  const sets = await db.getAllAsync<SessionSetRow>(
    `SELECT ss.* FROM session_sets ss JOIN session_entries se ON se.id = ss.entry_id
      WHERE se.session_id = ? ORDER BY ss.entry_id, ss.sort, ss.id`,
    id,
  );
  const entries = rows.map((row) => ({
    ...row,
    sets: sets.filter((s) => s.entry_id === row.id).map((s) => ({ weight: s.weight, reps: s.reps })),
  }));
  return { ...session, entries };
}

/** Inserta o actualiza la sesión y reemplaza sus registros. Devuelve el id. */
export async function saveSession(db: SQLiteDatabase, draft: SessionDraft): Promise<number> {
  let id = draft.id ?? 0;
  await db.withTransactionAsync(async () => {
    const notes = draft.notes?.trim() || null;
    if (draft.id) {
      await db.runAsync(
        'UPDATE sessions SET date = ?, weekday = ?, notes = ? WHERE id = ?',
        draft.date,
        draft.weekday,
        notes,
        draft.id,
      );
      await db.runAsync('DELETE FROM session_entries WHERE session_id = ?', draft.id);
    } else {
      const result = await db.runAsync(
        'INSERT INTO sessions (date, weekday, notes, source) VALUES (?, ?, ?, ?)',
        draft.date,
        draft.weekday,
        notes,
        draft.source ?? 'app',
      );
      id = result.lastInsertRowId;
    }
    for (const [sort, entry] of draft.entries.entries()) {
      const sets = entry.sets ?? [];
      const weight = sets.length > 0 ? countedWeight(sets) : entry.weight;
      const inserted = await db.runAsync(
        'INSERT INTO session_entries (session_id, exercise_id, weight, note, sort) VALUES (?, ?, ?, ?, ?)',
        id,
        entry.exerciseId,
        weight,
        entry.note?.trim() || null,
        sort,
      );
      for (const [setSort, set] of sets.entries()) {
        await db.runAsync(
          'INSERT INTO session_sets (entry_id, sort, weight, reps) VALUES (?, ?, ?, ?)',
          inserted.lastInsertRowId,
          setSort,
          set.weight,
          set.reps,
        );
      }
      await rememberDayExercise(db, draft.weekday, entry.exerciseId);
    }
  });
  return id;
}

export async function deleteSession(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM sessions WHERE id = ?', id);
}
