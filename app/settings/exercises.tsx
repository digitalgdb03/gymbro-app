import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { ExerciseEditSheet } from '@/components/exercises/ExerciseEditSheet';
import { ExercisePickerSheet } from '@/components/exercises/ExercisePickerSheet';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { ListRow } from '@/components/ui/ListRow';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { formatWeight } from '@/lib/progression';
import { normalizeName } from '@/lib/text';
import { useFocusData } from '@/hooks/useFocusData';
import { listExercises, type ExerciseWithStats } from '@/services/exerciseService';
import { listMuscleGroups } from '@/services/muscleGroupService';

export default function ExercisesSettingsScreen() {
  const db = useSQLiteContext();
  const [query, setQuery] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [editing, setEditing] = useState<ExerciseWithStats | null>(null);
  const [adding, setAdding] = useState(false);
  const { data, reload } = useFocusData(async () => ({
    exercises: await listExercises(db, { includeArchived: true }),
    groups: await listMuscleGroups(db),
  }));

  if (!data) return <Screen>{null}</Screen>;

  const q = normalizeName(query);
  const visible = data.exercises.filter(
    (e) => (showArchived ? e.archived === 1 : e.archived === 0) && normalizeName(e.name).includes(q),
  );

  return (
    <Screen footer={<Button title="Nuevo ejercicio" icon="add" onPress={() => setAdding(true)} />}>
      <TextField placeholder="Buscar ejercicio…" value={query} onChangeText={setQuery} />
      <View style={styles.filters}>
        <Chip label="Activos" selected={!showArchived} onPress={() => setShowArchived(false)} />
        <Chip label="Archivados" selected={showArchived} onPress={() => setShowArchived(true)} />
      </View>

      {visible.length === 0 ? (
        <EmptyState icon="dumbbell" title={showArchived ? 'No hay ejercicios archivados' : 'No hay ejercicios'} />
      ) : (
        <Card style={styles.list}>
          {visible.map((e) => (
            <ListRow
              key={e.id}
              title={e.name}
              subtitle={[
                e.group_name ?? 'Sin grupo',
                `${e.uses} registros`,
                e.increment !== null ? `salto ${formatWeight(e.increment)}` : null,
              ]
                .filter(Boolean)
                .join(' · ')}
              chevron
              onPress={() => setEditing(e)}
            />
          ))}
        </Card>
      )}

      <AppText variant="caption" tone="muted">
        Archivar oculta el ejercicio de Hoy sin borrar su historial.
      </AppText>

      <ExerciseEditSheet
        exercise={editing}
        allExercises={data.exercises}
        groups={data.groups}
        onClose={() => setEditing(null)}
        onChanged={reload}
      />
      <ExercisePickerSheet
        visible={adding}
        title="Nuevo ejercicio"
        excludeIds={data.exercises.map((e) => e.id)}
        onClose={() => setAdding(false)}
        onPick={reload}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: { flexDirection: 'row', gap: 8 },
  list: { paddingVertical: 4 },
});
