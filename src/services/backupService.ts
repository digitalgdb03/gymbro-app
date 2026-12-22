import type { SQLiteDatabase } from 'expo-sqlite';

import { SETTING_KEYS } from '@/constants/settings';
import { seedDatabase } from '@/db/seed';
import type { DatabaseDump } from '@/db/types';
import { createBackup, parseBackup, type BackupFile } from '@/lib/backup';

/** Orden de inserción (respeta las claves foráneas). Para borrar se recorre al revés. */
const TABLE_ORDER: (keyof DatabaseDump)[] = [
  'settings',
  'muscle_groups',
  'exercises',
  'plan_day_groups',
  'plan_day_exercises',
  'sessions',
  'session_entries',
  'session_sets',
];

const COLUMNS: Record<keyof DatabaseDump, string[]> = {
  settings: ['key', 'value'],
  muscle_groups: ['id', 'name', 'sort'],
  exercises: ['id', 'name', 'muscle_group_id', 'increment', 'notes', 'archived'],
  plan_day_groups: ['weekday', 'muscle_group_id'],
  plan_day_exercises: ['weekday', 'exercise_id', 'sort', 'hidden'],
  sessions: ['id', 'date', 'weekday', 'notes', 'source'],
  session_entries: ['id', 'session_id', 'exercise_id', 'weight', 'note', 'sort'],
  session_sets: ['id', 'entry_id', 'sort', 'weight', 'reps'],
};

const DEFAULTS: Partial<Record<string, string | number | null>> = {
  sort: 0,
  archived: 0,
  hidden: 0,
  source: 'app',
};

export async function exportBackup(db: SQLiteDatabase): Promise<BackupFile> {
  const dump = {} as Record<keyof DatabaseDump, unknown[]>;
  for (const table of TABLE_ORDER) {
    dump[table] = await db.getAllAsync(`SELECT ${COLUMNS[table].join(', ')} FROM ${table}`);
  }
  // La sesión en curso y el temporizador no van en el respaldo.
  const transient = new Set<string>([SETTING_KEYS.activeSession, SETTING_KEYS.restTimer]);
  dump.settings = (dump.settings as { key: string }[]).filter((s) => !transient.has(s.key));
  return createBackup(dump as DatabaseDump);
}

async function deleteAll(db: SQLiteDatabase): Promise<void> {
  for (const table of [...TABLE_ORDER].reverse()) {
    await db.runAsync(`DELETE FROM ${table}`);
  }
  await db.runAsync("DELETE FROM sqlite_sequence WHERE name IN ('muscle_groups','exercises','sessions','session_entries','session_sets')");
}

/** Reemplaza todos los datos por los del respaldo (valida antes de borrar nada). */
export async function restoreBackup(db: SQLiteDatabase, text: string): Promise<{ sessions: number }> {
  const backup = parseBackup(text);
  await db.withTransactionAsync(async () => {
    await deleteAll(db);
    for (const table of TABLE_ORDER) {
      const columns = COLUMNS[table];
      const sql = `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`;
      for (const row of backup.data[table] as unknown as Record<string, string | number | null>[]) {
        await db.runAsync(
          sql,
          columns.map((c) => row[c] ?? DEFAULTS[c] ?? null),
        );
      }
    }
  });
  await seedDatabase(db); // completa ajustes que falten en respaldos viejos
  return { sessions: backup.data.sessions.length };
}

/** Borra todos los datos y vuelve al estado inicial (conserva el tema elegido). */
export async function clearAllData(db: SQLiteDatabase): Promise<void> {
  const theme = await db.getFirstAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', SETTING_KEYS.theme);
  await db.withTransactionAsync(async () => {
    await deleteAll(db);
  });
  await seedDatabase(db);
  if (theme) await db.runAsync('UPDATE settings SET value = ? WHERE key = ?', theme.value, SETTING_KEYS.theme);
}

export function backupFileName(now: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `gymbestie-respaldo-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}-${pad(now.getHours())}${pad(now.getMinutes())}.json`;
}
