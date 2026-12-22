import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { IconButton } from '@/components/ui/IconButton';
import { TextField } from '@/components/ui/TextField';
import { formatWeight } from '@/lib/progression';
import { countedWeight, type SetValues } from '@/lib/sets';
import type { EntryDraft } from '@/hooks/useSessionEditor';

import { SessionSetRow } from './SessionSetRow';
import { SuggestionBadge } from './SuggestionBadge';

type Props = {
  entry: EntryDraft;
  onChangeSet: (setKey: string, changes: Partial<SetValues>) => void;
  onAddSet: () => void;
  onRemoveLastSet: () => void;
  onChangeNote: (note: string) => void;
  onRemove: () => void;
  onMoveUp?: () => void;
};

/** Una máquina dentro de la sesión: sus series (peso + repeticiones) y una nota opcional. */
export function SessionEntryCard({ entry, onChangeSet, onAddSet, onRemoveLastSet, onChangeNote, onRemove, onMoveUp }: Props) {
  const [showNote, setShowNote] = useState(!!entry.note);
  const weight = countedWeight(entry.sets);

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={styles.title}>
          <AppText variant="subtitle">{entry.name}</AppText>
          <AppText variant="caption" tone="muted">
            {entry.lastWeight !== null ? `Última vez: ${formatWeight(entry.lastWeight)}` : 'Primera vez'} · salto{' '}
            {formatWeight(entry.increment)}
          </AppText>
        </View>
        {onMoveUp ? <IconButton icon="up" label="Subir en la lista" onPress={onMoveUp} size={32} /> : null}
        <IconButton icon="note" label="Nota" tone={showNote ? 'primary' : 'default'} onPress={() => setShowNote((s) => !s)} size={32} />
        <IconButton icon="trash" label={`Quitar ${entry.name} de esta sesión`} tone="danger" onPress={onRemove} size={32} />
      </View>

      {entry.suggestedWeight !== null && weight !== entry.suggestedWeight ? (
        <SuggestionBadge weight={entry.suggestedWeight} />
      ) : null}

      <View style={styles.columns}>
        <AppText variant="caption" tone="muted" style={styles.colNumber}>
          #
        </AppText>
        <AppText variant="caption" tone="muted" style={styles.colWeight}>
          Peso
        </AppText>
        <AppText variant="caption" tone="muted" style={styles.colReps}>
          Reps
        </AppText>
      </View>
      {entry.sets.map((set, i) => (
        <SessionSetRow
          key={set.key}
          index={i}
          set={set}
          step={entry.increment}
          onChange={(changes) => onChangeSet(set.key, changes)}
        />
      ))}

      <View style={styles.setActions}>
        <Button title="Serie" icon="add" variant="secondary" small onPress={onAddSet} style={styles.flex} />
        {entry.sets.length > 1 ? (
          <Button title="Quitar última" icon="remove" variant="ghost" small onPress={onRemoveLastSet} style={styles.flex} />
        ) : null}
      </View>

      {showNote ? (
        <TextField placeholder="Nota (ej. la última serie costó)" value={entry.note} onChangeText={onChangeNote} />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: 10 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  title: { flex: 1, gap: 2 },
  columns: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: -4 },
  colNumber: { width: 16, textAlign: 'center' },
  colWeight: { flex: 1, textAlign: 'center' },
  colReps: { width: 88, textAlign: 'center' },
  setActions: { flexDirection: 'row', gap: 8 },
  flex: { flex: 1 },
});
