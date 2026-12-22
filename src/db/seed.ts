import type { SQLiteDatabase } from 'expo-sqlite';

import { BASE_MUSCLE_GROUPS } from '@/constants/catalog';
import { DEFAULT_SETTINGS } from '@/constants/settings';

/** Datos iniciales: lista base de grupos musculares y ajustes por defecto. Solo si la base está vacía. */
export async function seedDatabase(db: SQLiteDatabase): Promise<void> {
  const count = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM muscle_groups');
  if (count && count.n === 0) {
    for (const [i, name] of BASE_MUSCLE_GROUPS.entries()) {
      await db.runAsync('INSERT INTO muscle_groups (name, sort) VALUES (?, ?)', name, i);
    }
  }
  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    await db.runAsync('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)', key, value);
  }
}
