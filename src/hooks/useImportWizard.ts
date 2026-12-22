import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useMemo, useState } from 'react';

import { SUGGESTED_EXERCISES } from '@/constants/catalog';
import { addDays, todayISO, type ISODate } from '@/lib/dates';
import { parseNotes, type ParsedNotes } from '@/lib/importNotes';
import { buildImportSessions, buildNameMap, collectNames, groupNames } from '@/lib/importResolve';
import { inferDates } from '@/lib/inferDates';
import { findCorrections, findMergeSuggestions, type MergeSuggestion } from '@/lib/similarity';
import { normalizeName } from '@/lib/text';
import { listExercises } from '@/services/exerciseService';
import { saveImportedSessions, type ImportResult } from '@/services/importService';

export type ImportStep = 'text' | 'preview' | 'done';

/** Estado del asistente de importación: texto → vista previa editable → guardado. */
export function useImportWizard() {
  const db = useSQLiteContext();
  const [step, setStep] = useState<ImportStep>('text');
  const [text, setText] = useState('');
  const [reference, setReference] = useState<ISODate>(todayISO());
  const [parsed, setParsed] = useState<ParsedNotes | null>(null);
  const [dates, setDates] = useState<ISODate[]>([]);
  const [existingNames, setExistingNames] = useState<string[]>([]);
  const [acceptedMerges, setAcceptedMerges] = useState<MergeSuggestion[]>([]);
  const [overrides, setOverrides] = useState<Record<string, string>>({});
  const [result, setResult] = useState<ImportResult | null>(null);

  const analyze = useCallback(async () => {
    const notes = parseNotes(text);
    if (notes.sessions.length === 0) {
      throw new Error('No encontré días en el texto. Cada sesión debe empezar con el día (por ejemplo "Lunes").');
    }
    setParsed(notes);
    setDates(inferDates(notes.sessions, reference));
    setExistingNames((await listExercises(db, { includeArchived: true })).map((e) => e.name));
    setAcceptedMerges([]);
    setOverrides({});
    setStep('preview');
  }, [db, text, reference]);

  const names = useMemo(() => (parsed ? collectNames(parsed.sessions) : []), [parsed]);
  const mergeSuggestions = useMemo(() => findMergeSuggestions(names.map((n) => n.name)), [names]);
  const groups = useMemo(() => groupNames(names, acceptedMerges), [names, acceptedMerges]);

  const existingSet = useMemo(() => new Set(existingNames.map(normalizeName)), [existingNames]);
  const corrections = useMemo(() => {
    const known = [...existingNames, ...SUGGESTED_EXERCISES.map((s) => s.name)];
    const candidates = groups.map((g) => g.canonical).filter((n) => !existingSet.has(normalizeName(n)));
    return new Map(findCorrections(candidates, known).map((c) => [c.from, c.to]));
  }, [groups, existingNames, existingSet]);

  const isMergeAccepted = (s: MergeSuggestion) => acceptedMerges.some((m) => m.a === s.a && m.b === s.b);
  const toggleMerge = (s: MergeSuggestion) =>
    setAcceptedMerges((prev) =>
      prev.some((m) => m.a === s.a && m.b === s.b) ? prev.filter((m) => !(m.a === s.a && m.b === s.b)) : [...prev, s],
    );

  const rename = (canonical: string, finalName: string) =>
    setOverrides((prev) => ({ ...prev, [canonical]: finalName.replace(/\s+/g, ' ').trim() || canonical }));
  const finalName = (canonical: string) => overrides[canonical] || canonical;
  const existsAlready = (name: string) => existingSet.has(normalizeName(name));

  const setDate = (index: number, date: ISODate) =>
    setDates((prev) => prev.map((d, i) => (i === index ? date : d)));

  /** Desplaza esta sesión y todas las anteriores (corrige semanas sin ir al gym). */
  const shiftBlock = (index: number, days: number) =>
    setDates((prev) => prev.map((d, i) => (i <= index ? addDays(d, days) : d)));

  const save = useCallback(async () => {
    if (!parsed) return;
    const map = buildNameMap(names, acceptedMerges, overrides);
    const sessions = buildImportSessions(parsed.sessions, dates, map);
    setResult(await saveImportedSessions(db, sessions));
    setStep('done');
  }, [db, parsed, names, acceptedMerges, overrides, dates]);

  const restart = () => {
    setStep('text');
    setText('');
    setParsed(null);
    setResult(null);
  };

  return {
    step,
    setStep,
    text,
    setText,
    reference,
    setReference,
    analyze,
    parsed,
    dates,
    setDate,
    shiftBlock,
    mergeSuggestions,
    isMergeAccepted,
    toggleMerge,
    groups,
    corrections,
    rename,
    finalName,
    existsAlready,
    save,
    result,
    restart,
  };
}

export type ImportWizard = ReturnType<typeof useImportWizard>;
