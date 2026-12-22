import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Chip } from '@/components/ui/Chip';
import { IconButton } from '@/components/ui/IconButton';

type Props = {
  finalName: string;
  members: string[];
  count: number;
  exists: boolean;
  correction?: string;
  onAcceptCorrection: () => void;
  onRename: () => void;
};

/** Un ejercicio detectado: nombre final (editable), de qué nombres sale y sugerencia de corrección. */
export function ImportNameRow({ finalName, members, count, exists, correction, onAcceptCorrection, onRename }: Props) {
  const others = members.filter((m) => m !== finalName);
  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <AppText bold>{finalName}</AppText>
        <AppText variant="caption" tone="muted">
          {count} {count === 1 ? 'registro' : 'registros'}
          {others.length ? ` · incluye: ${others.join(', ')}` : ''}
          {exists ? ' · ya lo tienes' : ''}
        </AppText>
        {correction && correction !== finalName ? (
          <View style={styles.correction}>
            <Chip label={`¿${correction}?`} icon="edit" dashed onPress={onAcceptCorrection} />
          </View>
        ) : null}
      </View>
      <IconButton icon="edit" label={`Renombrar ${finalName}`} onPress={onRename} size={34} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, paddingVertical: 8 },
  text: { flex: 1, gap: 3 },
  correction: { flexDirection: 'row', marginTop: 4 },
});
