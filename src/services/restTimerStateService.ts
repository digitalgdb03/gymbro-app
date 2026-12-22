import type { SQLiteDatabase } from 'expo-sqlite';

import { SETTING_KEYS } from '@/constants/settings';

import { getSetting, setSetting } from './settingsService';
import { cancelRestEnd } from './timerNotificationService';

/**
 * Estado del temporizador de descanso guardado en el celular, para que siga
 * contando aunque se salga de la pantalla de la sesión.
 */
export type RestTimerState =
  | { status: 'running'; endAt: number; notificationId: string | null }
  | { status: 'paused'; remaining: number };

export async function getRestTimerState(db: SQLiteDatabase): Promise<RestTimerState | null> {
  const raw = await getSetting(db, SETTING_KEYS.restTimer);
  if (!raw) return null;
  try {
    const state = JSON.parse(raw) as RestTimerState;
    return state.status === 'running' || state.status === 'paused' ? state : null;
  } catch {
    return null;
  }
}

export async function saveRestTimerState(db: SQLiteDatabase, state: RestTimerState | null): Promise<void> {
  await setSetting(db, SETTING_KEYS.restTimer, state ? JSON.stringify(state) : '');
}

/** Para el temporizador (al guardar o descartar la sesión) y cancela su aviso pendiente. */
export async function stopRestTimer(db: SQLiteDatabase): Promise<void> {
  const state = await getRestTimerState(db);
  if (state?.status === 'running') await cancelRestEnd(state.notificationId);
  await saveRestTimerState(db, null);
}
