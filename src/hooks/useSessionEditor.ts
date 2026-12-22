import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { ExerciseRow } from '@/db/types';
import { daysBetween, todayISO, type ISODate, type Weekday } from '@/lib/dates';
import { nextSet, type SetValues } from '@/lib/sets';
import {
  clearActiveSession,
  getActiveSession,
  saveActiveSession,
  type ActiveEntry,
} from '@/services/activeSessionService';
import { getDayExerciseIds } from '@/services/planService';
import { stopRestTimer } from '@/services/restTimerStateService';
import { getExerciseInsights } from '@/services/progressionService';
import { deleteSession, getSession, saveSession } from '@/services/sessionService';

/** Máquina que ya se hizo otras veces ese día de la semana y se puede elegir para esta sesión. */
export type SuggestionDraft = {
  exerciseId: number;
  name: string;
  increment: number;
  lastWeight: number | null;
  suggestedWeight: number | null;
  daysAgo: number | null;
};

export type SetDraft = SetValues & { key: string };

/** Máquina elegida para esta sesión, con sus series. */
export type EntryDraft = Omit<SuggestionDraft, 'daysAgo'> & {
  key: string;
  note: string;
  sets: SetDraft[];
};

let keySeq = 0;
const newKey = () => `k${++keySeq}`;

const withKey = (set: SetValues): SetDraft => ({ ...set, key: newKey() });

/** Al elegir una máquina arranca con una serie: el peso de la última vez y 12 repeticiones. */
function toEntry(s: Omit<SuggestionDraft, 'daysAgo'>, sets?: SetValues[], note = ''): EntryDraft {
  return {
    key: newKey(),
    exerciseId: s.exerciseId,
    name: s.name,
    increment: s.increment,
    lastWeight: s.lastWeight,
    suggestedWeight: s.suggestedWeight,
    note,
    sets: (sets && sets.length > 0 ? sets : [nextSet(undefined, s.lastWeight)]).map(withKey),
  };
}

function toActiveEntry(e: EntryDraft): ActiveEntry {
  return {
    exerciseId: e.exerciseId,
    name: e.name,
    increment: e.increment,
    lastWeight: e.lastWeight,
    suggestedWeight: e.suggestedWeight,
    note: e.note,
    sets: e.sets.map(({ weight, reps }) => ({ weight, reps })),
  };
}

/**
 * Estado de la pantalla de sesión.
 * - Nueva (`sessionId` null): si hay una sesión en curso sin guardar, la retoma; si no, empieza
 *   vacía. Las máquinas que ya se hicieron ese día se ofrecen como sugerencias. Todo lo que se
 *   va anotando se guarda en el celular hasta que se guarda o se descarta la sesión.
 * - Existente: carga la sesión guardada; las sugerencias son las del día que no están en ella.
 */
export function useSessionEditor(sessionId: number | null, routineWeekday: Weekday) {
  const db = useSQLiteContext();
  const isNew = sessionId === null;
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [date, setDate] = useState<ISODate>(todayISO());
  const [weekday, setWeekday] = useState<Weekday>(routineWeekday);
  const [notes, setNotes] = useState('');
  const [entries, setEntries] = useState<EntryDraft[]>([]);
  const [daySuggestions, setDaySuggestions] = useState<SuggestionDraft[]>([]);
  const dirtyRef = useRef(false);
  const loadedRef = useRef(false);
  const finishedRef = useRef(false);

  /** Último peso y sugerencia de cada ejercicio, sin contar la sesión que se edita. */
  const loadDrafts = useCallback(
    async (rows: Pick<ExerciseRow, 'id' | 'name' | 'increment'>[]): Promise<SuggestionDraft[]> => {
      const insights = await getExerciseInsights(db, rows, { excludeSessionId: sessionId ?? undefined });
      const today = todayISO();
      return rows.map((r) => {
        const info = insights.get(r.id)!;
        return {
          exerciseId: r.id,
          name: r.name,
          increment: info.increment,
          lastWeight: info.lastWeight,
          suggestedWeight: info.suggestedWeight,
          daysAgo: info.lastDate ? daysBetween(info.lastDate, today) : null,
        };
      });
    },
    [db, sessionId],
  );

  const loadDaySuggestions = useCallback(
    async (wd: Weekday) => {
      const ids = await getDayExerciseIds(db, wd);
      const rows = ids.length
        ? await db.getAllAsync<ExerciseRow>(
            `SELECT * FROM exercises WHERE id IN (${ids.map(() => '?').join(',')})`,
            ids,
          )
        : [];
      const ordered = ids.map((id) => rows.find((r) => r.id === id)).filter((r): r is ExerciseRow => !!r);
      setDaySuggestions(await loadDrafts(ordered));
    },
    [db, loadDrafts],
  );

  useEffect(() => {
    (async () => {
      if (sessionId !== null) {
        const session = await getSession(db, sessionId);
        if (!session) {
          setNotFound(true);
          setLoading(false);
          return;
        }
        const drafts = await loadDrafts(
          session.entries.map((e) => ({ id: e.exerciseId, name: e.exerciseName, increment: e.increment })),
        );
        setDate(session.date);
        setWeekday(session.weekday);
        setNotes(session.notes ?? '');
        setEntries(
          session.entries.map((e, i) =>
            // Sesiones sin series (importadas o de antes): una serie con el peso guardado.
            toEntry(drafts[i], e.sets.length > 0 ? e.sets : [{ weight: e.weight, reps: null }], e.note ?? ''),
          ),
        );
        await loadDaySuggestions(session.weekday);
      } else {
        const active = await getActiveSession(db);
        if (active) {
          setDate(active.date);
          setWeekday(active.weekday);
          setNotes(active.notes);
          setEntries(active.entries.map((e) => toEntry(e, e.sets, e.note)));
          await loadDaySuggestions(active.weekday);
        } else {
          await loadDaySuggestions(routineWeekday);
        }
      }
      loadedRef.current = true;
      setLoading(false);
    })();
  }, [db, sessionId, routineWeekday, loadDrafts, loadDaySuggestions]);

  // Sesión nueva: cada cambio se guarda en el celular para retomarla si sales de la pantalla.
  useEffect(() => {
    if (!isNew || !loadedRef.current || finishedRef.current) return;
    const hasContent = entries.length > 0 || notes.trim() !== '';
    const task = hasContent
      ? saveActiveSession(db, { date, weekday, notes, entries: entries.map(toActiveEntry) })
      : clearActiveSession(db);
    task.catch(() => {});
  }, [db, isNew, date, weekday, notes, entries]);

  /** Sugerencias que todavía no se eligieron. */
  const suggestions = useMemo(() => {
    const chosen = new Set(entries.map((e) => e.exerciseId));
    return daySuggestions.filter((s) => !chosen.has(s.exerciseId));
  }, [daySuggestions, entries]);

  const changeEntries = useCallback((fn: (prev: EntryDraft[]) => EntryDraft[]) => {
    dirtyRef.current = true;
    setEntries(fn);
  }, []);

  const mapEntry = useCallback(
    (key: string, fn: (e: EntryDraft) => EntryDraft) =>
      changeEntries((prev) => prev.map((e) => (e.key === key ? fn(e) : e))),
    [changeEntries],
  );

  const setNote = useCallback((key: string, note: string) => mapEntry(key, (e) => ({ ...e, note })), [mapEntry]);

  const updateSet = useCallback(
    (entryKey: string, setKey: string, changes: Partial<SetValues>) =>
      mapEntry(entryKey, (e) => ({ ...e, sets: e.sets.map((s) => (s.key === setKey ? { ...s, ...changes } : s)) })),
    [mapEntry],
  );

  /** Agrega una serie copiando la anterior. */
  const addSet = useCallback(
    (entryKey: string) =>
      mapEntry(entryKey, (e) => ({ ...e, sets: [...e.sets, withKey(nextSet(e.sets[e.sets.length - 1], e.lastWeight))] })),
    [mapEntry],
  );

  const removeLastSet = useCallback(
    (entryKey: string) => mapEntry(entryKey, (e) => (e.sets.length > 1 ? { ...e, sets: e.sets.slice(0, -1) } : e)),
    [mapEntry],
  );

  /** Quita la máquina de esta sesión; vuelve a la lista de sugerencias. */
  const removeEntry = useCallback(
    (key: string) => changeEntries((prev) => prev.filter((e) => e.key !== key)),
    [changeEntries],
  );

  const moveUp = useCallback(
    (key: string) =>
      changeEntries((prev) => {
        const i = prev.findIndex((e) => e.key === key);
        if (i <= 0) return prev;
        const next = [...prev];
        [next[i - 1], next[i]] = [next[i], next[i - 1]];
        return next;
      }),
    [changeEntries],
  );

  /** "Voy a hacer esta": pasa una sugerencia a la sesión. */
  const chooseSuggestion = useCallback(
    (exerciseId: number) => {
      const suggestion = daySuggestions.find((s) => s.exerciseId === exerciseId);
      if (!suggestion) return;
      changeEntries((prev) => (prev.some((e) => e.exerciseId === exerciseId) ? prev : [...prev, toEntry(suggestion)]));
    },
    [daySuggestions, changeEntries],
  );

  /** Otra máquina que no está entre las sugeridas. */
  const addExercise = useCallback(
    async (exercise: { id: number; name: string }) => {
      const row = await db.getFirstAsync<ExerciseRow>('SELECT * FROM exercises WHERE id = ?', exercise.id);
      if (!row) return;
      const [draft] = await loadDrafts([row]);
      changeEntries((prev) => (prev.some((e) => e.exerciseId === row.id) ? prev : [...prev, toEntry(draft)]));
    },
    [db, loadDrafts, changeEntries],
  );

  const save = useCallback(async () => {
    if (entries.length === 0) throw new Error('Elige al menos una máquina.');
    const id = await saveSession(db, {
      id: sessionId ?? undefined,
      date,
      weekday,
      notes,
      entries: entries.map((e) => ({
        exerciseId: e.exerciseId,
        weight: null,
        note: e.note,
        sets: e.sets.map(({ weight, reps }) => ({ weight, reps })),
      })),
    });
    if (isNew) {
      finishedRef.current = true;
      await clearActiveSession(db);
      await stopRestTimer(db);
    }
    dirtyRef.current = false;
    return id;
  }, [db, sessionId, isNew, date, weekday, notes, entries]);

  /** Descarta la sesión en curso sin guardarla. */
  const discard = useCallback(async () => {
    finishedRef.current = true;
    await clearActiveSession(db);
    await stopRestTimer(db);
  }, [db]);

  const remove = useCallback(async () => {
    if (sessionId !== null) await deleteSession(db, sessionId);
  }, [db, sessionId]);

  return {
    loading,
    notFound,
    isNew,
    date,
    setDate: (d: ISODate) => {
      dirtyRef.current = true;
      setDate(d);
    },
    weekday,
    notes,
    setNotes: (n: string) => {
      dirtyRef.current = true;
      setNotes(n);
    },
    entries,
    suggestions,
    /** Máquinas usadas antes en este día de la semana, sin repetir. */
    dayExerciseIds: daySuggestions.map((s) => s.exerciseId),
    setNote,
    updateSet,
    addSet,
    removeLastSet,
    removeEntry,
    moveUp,
    chooseSuggestion,
    addExercise,
    save,
    discard,
    remove,
    isDirty: () => dirtyRef.current,
  };
}
