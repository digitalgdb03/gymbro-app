import type { DatabaseDump } from '@/db/types';

export const BACKUP_APP_ID = 'gymbestie';
export const BACKUP_FORMAT_VERSION = 1;

export type BackupFile = {
  app: typeof BACKUP_APP_ID;
  formatVersion: number;
  exportedAt: string;
  data: DatabaseDump;
};

const TABLES: (keyof DatabaseDump)[] = [
  'settings',
  'muscle_groups',
  'exercises',
  'plan_day_groups',
  'plan_day_exercises',
  'sessions',
  'session_entries',
  'session_sets',
];

/** Tablas que no existían en respaldos viejos: si faltan, se toman vacías. */
const OPTIONAL_TABLES: (keyof DatabaseDump)[] = ['session_sets'];

/** Campos obligatorios por tabla, para detectar archivos dañados antes de borrar nada. */
const REQUIRED_FIELDS: Record<keyof DatabaseDump, string[]> = {
  settings: ['key', 'value'],
  muscle_groups: ['id', 'name'],
  exercises: ['id', 'name'],
  plan_day_groups: ['weekday', 'muscle_group_id'],
  plan_day_exercises: ['weekday', 'exercise_id'],
  sessions: ['id', 'date', 'weekday'],
  session_entries: ['id', 'session_id', 'exercise_id'],
  session_sets: ['id', 'entry_id'],
};

export function createBackup(data: DatabaseDump, now: Date = new Date()): BackupFile {
  return {
    app: BACKUP_APP_ID,
    formatVersion: BACKUP_FORMAT_VERSION,
    exportedAt: now.toISOString(),
    data,
  };
}

/** Valida el contenido de un respaldo. Lanza un Error con un mensaje para el usuario si no sirve. */
export function parseBackup(text: string): BackupFile {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    throw new Error('El archivo no es un JSON válido.');
  }
  const file = json as Partial<BackupFile>;
  if (!file || typeof file !== 'object' || file.app !== BACKUP_APP_ID) {
    throw new Error('El archivo no es un respaldo de GymBestie.');
  }
  if (typeof file.formatVersion !== 'number' || file.formatVersion > BACKUP_FORMAT_VERSION) {
    throw new Error('El respaldo es de una versión más nueva de GymBestie. Actualiza la app.');
  }
  const data = file.data as Partial<DatabaseDump> | undefined;
  if (!data || typeof data !== 'object') throw new Error('El respaldo no tiene datos.');

  for (const table of OPTIONAL_TABLES) {
    if (data[table] === undefined) (data as Record<string, unknown>)[table] = [];
  }
  for (const table of TABLES) {
    const rows = data[table];
    if (!Array.isArray(rows)) throw new Error(`Falta la tabla "${table}" en el respaldo.`);
    for (const row of rows as unknown[]) {
      if (!row || typeof row !== 'object') throw new Error(`Hay una fila inválida en "${table}".`);
      for (const field of REQUIRED_FIELDS[table]) {
        const value = (row as Record<string, unknown>)[field];
        if (value === undefined || value === null) {
          throw new Error(`Falta el campo "${field}" en "${table}".`);
        }
      }
    }
  }
  return file as BackupFile;
}
