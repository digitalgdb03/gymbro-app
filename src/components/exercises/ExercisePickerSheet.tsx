import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { ListRow } from '@/components/ui/ListRow';
import { Sheet } from '@/components/ui/Sheet';
import { TextField } from '@/components/ui/TextField';
import { SUGGESTED_EXERCISES } from '@/constants/catalog';
import { normalizeName } from '@/lib/text';
import { showError } from '@/services/dialogService';
import {
  addExerciseFromCatalog,
  createExercise,
  listExercises,
  type ExerciseWithStats,
} from '@/services/exerciseService';

type Props = {
  visible: boolean;
  onClose: () => void;
  onPick: (exercise: { id: number; name: string }) => void;
  /** Ejercicios que ya están en la lista (no se muestran). */
  excludeIds?: number[];
  /**
   * Si se pasa, la lista solo muestra estos ejercicios (en este orden) y no el catálogo.
   * Al escribir se buscan también los demás, para no crear uno repetido.
   */
  onlyIds?: number[];
  title?: string;
};

/** Buscar un ejercicio existente, elegir uno del catálogo sugerido o crear uno nuevo. */
export function ExercisePickerSheet({
  visible,
  onClose,
  onPick,
  excludeIds = [],
  onlyIds,
  title = 'Agregar máquina',
}: Props) {
  const db = useSQLiteContext();
  const [query, setQuery] = useState('');
  const [exercises, setExercises] = useState<ExerciseWithStats[]>([]);

  useEffect(() => {
    if (!visible) return;
    setQuery('');
    listExercises(db).then(setExercises);
  }, [visible, db]);

  const q = normalizeName(query);
  const existing = useMemo(() => {
    const matches = exercises.filter((e) => !excludeIds.includes(e.id) && normalizeName(e.name).includes(q));
    if (!onlyIds) return matches.sort((a, b) => b.uses - a.uses);
    const fromDay = onlyIds
      .map((id) => matches.find((e) => e.id === id))
      .filter((e): e is ExerciseWithStats => !!e);
    // Sin escribir: solo las del día. Escribiendo: también las demás que coincidan.
    return q ? [...fromDay, ...matches.filter((e) => !onlyIds.includes(e.id))] : fromDay;
  }, [exercises, excludeIds, onlyIds, q]);
  const knownNames = useMemo(() => new Set(exercises.map((e) => normalizeName(e.name))), [exercises]);
  const catalog = useMemo(
    () =>
      onlyIds
        ? []
        : SUGGESTED_EXERCISES.filter(
            (s) =>
              !knownNames.has(normalizeName(s.name)) &&
              (normalizeName(s.name).includes(q) || normalizeName(s.group).includes(q)),
          ).slice(0, q ? 20 : 8),
    [knownNames, q, onlyIds],
  );
  const exactExists = q !== '' && (knownNames.has(q) || SUGGESTED_EXERCISES.some((s) => normalizeName(s.name) === q));

  const pick = async (create: () => Promise<number>, name: string) => {
    try {
      const id = await create();
      onPick({ id, name });
      onClose();
    } catch (e) {
      showError(e);
    }
  };

  return (
    <Sheet visible={visible} onClose={onClose} title={title}>
      <TextField placeholder="Buscar o escribir un nombre…" value={query} onChangeText={setQuery} autoFocus />

      {query.trim() !== '' && !exactExists ? (
        <ListRow
          icon="add"
          title={`Crear "${query.trim()}"`}
          onPress={() => pick(() => createExercise(db, query), query.trim())}
        />
      ) : null}

      {existing.length > 0 ? (
        <View>
          <AppText variant="label" tone="muted">
            {onlyIds && !q ? 'LAS QUE HAS HECHO ESTE DÍA' : 'TUS EJERCICIOS'}
          </AppText>
          {existing.slice(0, 40).map((e) => (
            <ListRow
              key={e.id}
              title={e.name}
              subtitle={e.group_name ?? undefined}
              onPress={() => pick(async () => e.id, e.name)}
            />
          ))}
        </View>
      ) : null}

      {catalog.length > 0 ? (
        <View>
          <AppText variant="label" tone="muted">
            SUGERIDOS
          </AppText>
          {catalog.map((s) => (
            <ListRow
              key={s.name}
              title={s.name}
              subtitle={s.group}
              onPress={() => pick(() => addExerciseFromCatalog(db, s.name, s.group), s.name)}
            />
          ))}
        </View>
      ) : null}

      {existing.length === 0 && catalog.length === 0 && query.trim() === '' ? (
        <AppText tone="muted" style={styles.center}>
          Escribe el nombre de la máquina.
        </AppText>
      ) : null}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center' },
});
