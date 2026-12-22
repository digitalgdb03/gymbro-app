import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { IconButton } from '@/components/ui/IconButton';
import { ListRow } from '@/components/ui/ListRow';
import { OptionPickerSheet } from '@/components/ui/OptionPickerSheet';
import { PromptSheet } from '@/components/ui/PromptSheet';
import { Screen } from '@/components/ui/Screen';
import type { MuscleGroupRow } from '@/db/types';
import { useFocusData } from '@/hooks/useFocusData';
import { confirm, showError } from '@/services/dialogService';
import {
  createMuscleGroup,
  deleteMuscleGroup,
  listMuscleGroups,
  mergeMuscleGroups,
  moveMuscleGroup,
  renameMuscleGroup,
} from '@/services/muscleGroupService';

export default function GroupsSettingsScreen() {
  const db = useSQLiteContext();
  const { data: groups, reload } = useFocusData(() => listMuscleGroups(db));
  const [renaming, setRenaming] = useState<MuscleGroupRow | null>(null);
  const [merging, setMerging] = useState<MuscleGroupRow | null>(null);
  const [creating, setCreating] = useState(false);

  if (!groups) return <Screen>{null}</Screen>;

  const run = (action: () => Promise<void>) => action().then(reload).catch(showError);

  const remove = async (g: MuscleGroupRow) => {
    if (await confirm('Borrar grupo', `"${g.name}" saldrá del plan y sus ejercicios quedarán sin grupo.`, 'Borrar', true)) {
      run(() => deleteMuscleGroup(db, g.id));
    }
  };

  return (
    <Screen footer={<Button title="Nuevo grupo" icon="add" onPress={() => setCreating(true)} />}>
      <Card style={styles.list}>
        {groups.map((g, i) => (
          <ListRow
            key={g.id}
            title={g.name}
            onPress={() => setRenaming(g)}
            right={
              <View style={styles.actions}>
                <IconButton icon="up" label="Subir" size={30} disabled={i === 0} onPress={() => run(() => moveMuscleGroup(db, g.id, -1))} />
                <IconButton icon="down" label="Bajar" size={30} disabled={i === groups.length - 1} onPress={() => run(() => moveMuscleGroup(db, g.id, 1))} />
                <IconButton icon="merge" label="Fusionar" size={30} onPress={() => setMerging(g)} />
                <IconButton icon="trash" label="Borrar" tone="danger" size={30} onPress={() => remove(g)} />
              </View>
            }
          />
        ))}
      </Card>

      <PromptSheet
        visible={creating}
        title="Nuevo grupo muscular"
        placeholder="Ej. Antebrazo"
        confirmLabel="Crear"
        onClose={() => setCreating(false)}
        onSubmit={async (name) => {
          await createMuscleGroup(db, name);
          await reload();
        }}
      />
      <PromptSheet
        visible={renaming !== null}
        title="Renombrar grupo"
        initialValue={renaming?.name}
        onClose={() => setRenaming(null)}
        onSubmit={async (name) => {
          if (renaming) await renameMuscleGroup(db, renaming.id, name);
          await reload();
        }}
      />
      <OptionPickerSheet
        visible={merging !== null}
        title={`Fusionar "${merging?.name ?? ''}" con…`}
        options={groups.filter((g) => g.id !== merging?.id).map((g) => ({ id: g.id, label: g.name }))}
        onClose={() => setMerging(null)}
        onPick={async (target) => {
          if (!merging) return;
          const source = merging;
          if (await confirm('Fusionar grupos', `"${source.name}" se unirá a "${target.label}".`, 'Fusionar')) {
            run(() => mergeMuscleGroups(db, source.id, target.id));
          }
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { paddingVertical: 4 },
  actions: { flexDirection: 'row', gap: 4 },
});
