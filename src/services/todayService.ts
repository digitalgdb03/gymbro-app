import type { SQLiteDatabase } from 'expo-sqlite';

import type { MuscleGroupRow } from '@/db/types';
import { addDays, weekdayOf, type ISODate, type Weekday } from '@/lib/dates';

import { getActiveSession } from './activeSessionService';
import { getDayExerciseIds, getDayGroups, getWeekPlan } from './planService';

export type TodayView = {
  today: ISODate;
  /** Día de la rutina que se muestra (el de hoy o el elegido). */
  weekday: Weekday;
  groups: MuscleGroupRow[];
  isRestDay: boolean;
  nextGymDay: { weekday: Weekday; date: ISODate } | null;
  /** Cuántas máquinas distintas se han hecho ese día de la semana (se sugieren al iniciar sesión). */
  suggestedCount: number;
  /** Sesión ya registrada hoy, si la hay. */
  todaySessionId: number | null;
  /** Sesión empezada y sin guardar (para retomarla). */
  activeSession: { weekday: Weekday; machines: number } | null;
};

export async function getTodayView(db: SQLiteDatabase, today: ISODate, routineWeekday?: Weekday): Promise<TodayView> {
  const weekday = routineWeekday ?? weekdayOf(today);
  const plan = await getWeekPlan(db);
  const groups = await getDayGroups(db, weekday);
  const suggestedCount = (await getDayExerciseIds(db, weekday)).length;

  let nextGymDay: TodayView['nextGymDay'] = null;
  for (let i = 1; i <= 7; i++) {
    const date = addDays(today, i);
    const wd = weekdayOf(date);
    if (plan[wd].length > 0) {
      nextGymDay = { weekday: wd, date };
      break;
    }
  }

  const todaySession = await db.getFirstAsync<{ id: number }>(
    'SELECT id FROM sessions WHERE date = ? ORDER BY id DESC LIMIT 1',
    today,
  );

  const active = await getActiveSession(db);

  return {
    today,
    weekday,
    groups,
    isRestDay: groups.length === 0 && routineWeekday === undefined,
    nextGymDay,
    suggestedCount,
    todaySessionId: todaySession?.id ?? null,
    activeSession: active ? { weekday: active.weekday, machines: active.entries.length } : null,
  };
}
