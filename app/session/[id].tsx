import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { ExercisePickerSheet } from '@/components/exercises/ExercisePickerSheet';
import { SessionEntryCard } from '@/components/session/SessionEntryCard';
import { SessionSuggestionRow } from '@/components/session/SessionSuggestionRow';
import { RestTimerCard } from '@/components/timer/RestTimerCard';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DateStepper } from '@/components/ui/DateStepper';
import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { TextField } from '@/components/ui/TextField';
import { todayISO, weekdayOf, type Weekday } from '@/lib/dates';
import { weekdayName } from '@/lib/weekdays';
import { useSessionEditor } from '@/hooks/useSessionEditor';
import { confirm, showError } from '@/services/dialogService';

export default function SessionScreen() {
  const params = useLocalSearchParams<{ id: string; weekday?: string }>();
  const sessionId = params.id === 'new' ? null : Number(params.id);
  const routine = (Number(params.weekday) || weekdayOf(todayISO())) as Weekday;
  const editor = useSessionEditor(sessionId, routine);
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);

  const title = editor.isNew ? `Sesión · ${weekdayName(editor.weekday)}` : 'Editar sesión';

  const save = async () => {
    setSaving(true);
    try {
      await editor.save();
      router.back();
    } catch (e) {
      showError(e);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (await confirm('Borrar sesión', 'Se borrará esta sesión y sus pesos. No se puede deshacer.', 'Borrar', true)) {
      await editor.remove();
      router.back();
    }
  };

  const discard = async () => {
    if (await confirm('Descartar sesión', 'Se borra lo que llevas anotado en esta sesión.', 'Descartar', true)) {
      await editor.discard();
      router.back();
    }
  };

  const hasEntries = editor.entries.length > 0;

  if (editor.notFound) {
    return (
      <Screen>
        <Stack.Screen options={{ title: 'Sesión' }} />
        <EmptyState icon="info" title="Esta sesión ya no existe" />
      </Screen>
    );
  }

  return (
    <Screen
      footer={
        <>
          <Button title="Guardar sesión" icon="check" onPress={save} loading={saving} disabled={editor.loading} />
          {!editor.isNew ? <Button title="Borrar sesión" variant="danger" icon="trash" onPress={remove} /> : null}
        </>
      }>
      <Stack.Screen options={{ title }} />

      {!editor.isNew ? (
        <Card>
          <DateStepper value={editor.date} onChange={editor.setDate} max={todayISO()} />
        </Card>
      ) : null}

      {hasEntries ? (
        <>
          <RestTimerCard />
          <SectionHeader title={`En esta sesión (${editor.entries.length})`} />
        </>
      ) : null}

      {editor.entries.map((entry, i) => (
        <SessionEntryCard
          key={entry.key}
          entry={entry}
          onChangeSet={(setKey, changes) => editor.updateSet(entry.key, setKey, changes)}
          onAddSet={() => editor.addSet(entry.key)}
          onRemoveLastSet={() => editor.removeLastSet(entry.key)}
          onChangeNote={(note) => editor.setNote(entry.key, note)}
          onRemove={() => editor.removeEntry(entry.key)}
          onMoveUp={i > 0 ? () => editor.moveUp(entry.key) : undefined}
        />
      ))}

      {editor.suggestions.length > 0 ? (
        <>
          <SectionHeader title={`Las que has hecho los ${weekdayName(editor.weekday).toLowerCase()}`} />
          {editor.suggestions.map((suggestion) => (
            <SessionSuggestionRow
              key={suggestion.exerciseId}
              suggestion={suggestion}
              onChoose={() => editor.chooseSuggestion(suggestion.exerciseId)}
            />
          ))}
        </>
      ) : null}

      <Button title="Agregar una nueva" icon="add" variant="secondary" onPress={() => setAdding(true)} />

      {hasEntries ? (
        <TextField
          label="Nota de la sesión (opcional)"
          placeholder="Cómo te sentiste, cardio, etc."
          value={editor.notes}
          onChangeText={editor.setNotes}
          multiline
        />
      ) : null}

      {editor.isNew && hasEntries ? (
        <Button title="Descartar esta sesión" icon="trash" variant="ghost" onPress={discard} />
      ) : null}

      <ExercisePickerSheet
        visible={adding}
        onClose={() => setAdding(false)}
        excludeIds={editor.entries.map((e) => e.exerciseId)}
        onlyIds={editor.dayExerciseIds}
        onPick={(exercise) => editor.addExercise(exercise).catch(showError)}
      />
    </Screen>
  );
}
