import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Chip } from '@/components/ui/Chip';
import type { MergeSuggestion } from '@/lib/similarity';

const REASONS: Record<MergeSuggestion['reason'], string> = {
  same: 'mismo nombre sin espacios',
  typo: 'casi iguales',
  prefix: 'uno contiene al otro',
};

type Props = { suggestion: MergeSuggestion; accepted: boolean; onToggle: () => void };

/** "Pulldown = Pull down ?" con el botón para unirlos. */
export function MergeSuggestionRow({ suggestion, accepted, onToggle }: Props) {
  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <AppText bold>
          {suggestion.a} = {suggestion.b}
        </AppText>
        <AppText variant="caption" tone="muted">
          {REASONS[suggestion.reason]}
        </AppText>
      </View>
      <Chip label={accepted ? 'Unidos' : 'Unir'} icon={accepted ? 'check' : 'merge'} selected={accepted} onPress={onToggle} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  text: { flex: 1, gap: 2 },
});
