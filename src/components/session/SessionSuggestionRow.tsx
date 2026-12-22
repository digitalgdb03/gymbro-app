import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { formatDaysAgo } from '@/lib/dates';
import { formatWeight } from '@/lib/progression';
import type { SuggestionDraft } from '@/hooks/useSessionEditor';

import { SuggestionBadge } from './SuggestionBadge';

type Props = { suggestion: SuggestionDraft; onChoose: () => void };

/** Máquina que ya hiciste ese día: muestra el último peso y se elige con "Voy a hacer esta". */
export function SessionSuggestionRow({ suggestion, onChoose }: Props) {
  const { name, lastWeight, daysAgo, suggestedWeight } = suggestion;
  return (
    <Card style={styles.card}>
      <View style={styles.text}>
        <AppText variant="subtitle">{name}</AppText>
        <AppText variant="caption" tone="muted">
          {daysAgo === null
            ? 'Sin registros todavía'
            : `Última vez: ${formatWeight(lastWeight)} (${formatDaysAgo(daysAgo)})`}
        </AppText>
        {suggestedWeight !== null ? <SuggestionBadge weight={suggestedWeight} /> : null}
      </View>
      <Button title="Voy a hacer esta" icon="add" variant="secondary" small onPress={onChoose} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12 },
  text: { flex: 1, gap: 4 },
});
