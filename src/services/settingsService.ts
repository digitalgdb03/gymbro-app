import type { SQLiteDatabase } from 'expo-sqlite';

import { DEFAULT_SETTINGS, type SettingKey } from '@/constants/settings';

export async function getSetting(db: SQLiteDatabase, key: SettingKey): Promise<string> {
  const row = await db.getFirstAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', key);
  return row?.value ?? DEFAULT_SETTINGS[key];
}

export async function getNumberSetting(db: SQLiteDatabase, key: SettingKey): Promise<number> {
  const value = Number(await getSetting(db, key));
  return Number.isFinite(value) ? value : Number(DEFAULT_SETTINGS[key]);
}

export async function setSetting(db: SQLiteDatabase, key: SettingKey, value: string | number): Promise<void> {
  await db.runAsync(
    'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    key,
    String(value),
  );
}
