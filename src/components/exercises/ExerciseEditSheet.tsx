import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { OptionPickerSheet } from '@/components/ui/OptionPickerSheet';
import { Sheet } from '@/components/ui/Sheet';
import { TextField } from '@/components/ui/TextField';
import type { MuscleGroupRow } from '@/db/types';
import { formatNumber, parseWeightInput } from '@/lib/progression';
import { confirm, showError } from '@/services/dialogService';
import {
  deleteExercise,
  mergeExercises,
  renameExercise,
  setExerciseArchived,
  updateExercise,
  type ExerciseWithStats,
} from '@/services/exerciseService';

type Props = {
  exercise: ExerciseWithStats | null;
  allExercises: ExerciseWithStats[];
  groups: MuscleGroupRow[];
  onClose: () => void;
  onChanged: () => void;
};

/** Editar un ejercicio: nombre, grupo, salto de peso, archivar, fusionar o borrar. */
export function ExerciseEditSheet({ exercise, allExercises, groups, onClose, onChanged }: Props) {
  const db = useSQLiteContext();
  const [name, setName] = useState('');
  const [groupId, setGroupId] = useState<number | null>(null);
  const [increment, setIncrement] = useState('');
  const [merging, setMerging] = useState(false);

  useEffect(() => {
    if (!exercise) return;
    setName(exercise.name);
    setGroupId(exercise.muscle_group_id);
    setIncrement(exercise.increment !== null ? formatNumber(exercise.increment) : '');
  }, [exercise]);

  if (!exercise) return null;

  const act = async (action: () => Promise<void>) => {
    try {
      await action();
      onChanged();
      onClose();
    } catch (e) {
      showError(e);
    }
  };

  const save = () =>
    act(async () => {
      const inc = increment.trim() === '' ? null : parseWeightInput(increment);
      if (increment.trim() !== '' && (inc === null || inc <= 0)) throw new Error('El salto debe ser un número mayor que 0.');
      if (name.trim() !== exercise.name) await renameExercise(db, exercise.id, name);
      await updateExercise(db, exercise.id, { muscleGroupId: groupId, increment: inc });
    });

  const remove = async () => {
    const ok = await confirm(
      'Borrar ejercicio',
      `Se borrará "${exercise.name}" y sus ${exercise.uses} registros. Si solo no lo usas ya, mejor archívalo.`,
      'Borrar',
      true,
    );
    if (ok) act(() => deleteExercise(db, exercise.id));
  };

  const merge = async (targetId: number, targetName: string) => {
    const ok = await confirm(
      'Fusionar ejercicios',
      `Los registros de "${exercise.name}" pasarán a "${targetName}" y "${exercise.name}" se borrará.`,
      'Fusionar',
    );
    if (ok) act(() => mergeExercises(db, exercise.id, targetId));
  };

  return (
    <>
      <Sheet
        visible={!merging}
        title="Editar ejercicio"
        onClose={onClose}
        footer={<Button title="Guardar" icon="check" onPress={save} />}>
        <TextField label="Nombre" value={name} onChangeText={setName} />
        <AppText variant="label" tone="muted">
          Grupo muscular
        </AppText>
        <View style={styles.chips}>
          <Chip label="Sin grupo" selected={groupId === null} onPress={() => setGroupId(null)} />
          {groups.map((g) => (
            <Chip key={g.id} label={g.name} selected={groupId === g.id} onPress={() => setGroupId(g.id)} />
          ))}
        </View>
        <TextField
          label="Salto de peso (kg) · vacío = automático"
          placeholder="Automático (según tu historial)"
          value={increment}
          onChangeText={setIncrement}
          keyboardType="decimal-pad"
        />
        <View style={styles.actions}>
          <Button title="Fusionar con…" icon="merge" variant="secondary" small onPress={() => setMerging(true)} style={styles.flex} />
          <Button
            title={exercise.archived ? 'Reactivar' : 'Archivar'}
            icon="archive"
            variant="secondary"
            small
            onPress={() => act(() => setExerciseArchived(db, exercise.id, !exercise.archived))}
            style={styles.flex}
          />
        </View>
        <Button title="Borrar ejercicio" icon="trash" variant="danger" small onPress={remove} />
      </Sheet>
      <OptionPickerSheet
        visible={merging}
        title={`Fusionar "${exercise.name}" con…`}
        options={allExercises
          .filter((e) => e.id !== exercise.id)
          .map((e) => ({ id: e.id, label: e.name, subtitle: `${e.uses} registros` }))}
        onClose={() => setMerging(false)}
        onPick={(o) => merge(o.id, o.label)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  actions: { flexDirection: 'row', gap: 8 },
  flex: { flex: 1 },
});
