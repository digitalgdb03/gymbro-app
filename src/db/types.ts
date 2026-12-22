import type { ISODate, Weekday } from '@/lib/dates';

/** Filas tal como se guardan en SQLite (ver docs/PLAN.md, "Modelo de datos"). */

export type SettingRow = { key: string; value: string };

export type MuscleGroupRow = { id: number; name: string; sort: number };

export type ExerciseRow = {
  id: number;
  name: string;
  muscle_group_id: number | null;
  increment: number | null;
  notes: string | null;
  archived: number; // 0 | 1
};

export type PlanDayGroupRow = { weekday: Weekday; muscle_group_id: number };

export type PlanDayExerciseRow = { weekday: Weekday; exercise_id: number; sort: number; hidden: number };

export type SessionSource = 'app' | 'import';

export type SessionRow = {
  id: number;
  date: ISODate;
  weekday: Weekday;
  notes: string | null;
  source: SessionSource;
};

export type SessionEntryRow = {
  id: number;
  session_id: number;
  exercise_id: number;
  weight: number | null;
  note: string | null;
  sort: number;
};

/** Una serie de una máquina en una sesión. */
export type SessionSetRow = {
  id: number;
  entry_id: number;
  sort: number;
  weight: number | null;
  reps: number | null;
};

/** Todas las tablas, para el respaldo JSON. */
export type DatabaseDump = {
  settings: SettingRow[];
  muscle_groups: MuscleGroupRow[];
  exercises: ExerciseRow[];
  plan_day_groups: PlanDayGroupRow[];
  plan_day_exercises: PlanDayExerciseRow[];
  sessions: SessionRow[];
  session_entries: SessionEntryRow[];
  session_sets: SessionSetRow[];
};
