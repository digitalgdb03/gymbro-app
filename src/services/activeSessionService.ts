import type { SQLiteDatabase } from 'expo-sqlite';

import { SETTING_KEYS } from '@/constants/settings';
import type { ISODate, Weekday } from '@/lib/dates';
import type { SetValues } from '@/lib/sets';

import { getSetting, setSetting } from './settingsService';

/** Máquina elegida en la sesión en curso. */
export type ActiveEntry = {
  exerciseId: number;
  name: string;
  increment: number;
  lastWeight: number | null;
  suggestedWeight: number | null;
  note: string;
  sets: SetValues[];
};

/**
 * Sesión nueva que se empezó y todavía no se guardó. Se guarda en el celular
 * para que no se pierda al salir de la pantalla o cerrar la app.
 */
export type ActiveSession = {
  date: ISODate;
  weekday: Weekday;
  notes: string;
  entries: ActiveEntry[];
};

export async function getActiveSession(db: SQLiteDatabase): Promise<ActiveSession | null> {
  const raw = await getSetting(db, SETTING_KEYS.activeSession);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as ActiveSession;
    return Array.isArray(parsed.entries) ? parsed : null;
  } catch {
    return null;
  }
}

export async function saveActiveSession(db: SQLiteDatabase, session: ActiveSession): Promise<void> {
  await setSetting(db, SETTING_KEYS.activeSession, JSON.stringify(session));
}

export async function clearActiveSession(db: SQLiteDatabase): Promise<void> {
  await setSetting(db, SETTING_KEYS.activeSession, '');
}
