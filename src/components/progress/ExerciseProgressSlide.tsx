import { StyleSheet, View } from 'react-native';

import { TrendChart } from '@/components/charts/TrendChart';
import { AppText } from '@/components/ui/AppText';
import { formatDate } from '@/lib/dates';
import { formatNumber, formatWeight } from '@/lib/progression';
import type { ExerciseProgress } from '@/services/progressService';

/** Parte deslizable de una máquina: números y gráfica (el select y las flechas van fijos arriba). */
export function ExerciseProgressSlide({ progress }: { progress: ExerciseProgress }) {
  const { points, record, first, last } = progress;
  const change = first !== null && last !== null ? last - first : 0;

  return (
    <View style={styles.slide}>
      <View style={styles.header}>
        <AppText variant="caption" tone="muted" style={styles.flex}>
          {points.length} {points.length === 1 ? 'registro' : 'registros'}
          {record ? ` · récord ${formatWeight(record.weight)} (${formatDate(record.date, false)})` : ''}
        </AppText>
        <View style={styles.numbers}>
          <AppText variant="title" tone="primary">
            {last !== null ? formatNumber(last) : '—'}
            <AppText variant="caption" tone="muted">
              {' '}
              kg
            </AppText>
          </AppText>
          {points.length > 1 ? (
            <AppText variant="caption" tone={change > 0 ? 'success' : change < 0 ? 'danger' : 'muted'} bold>
              {change > 0 ? '+' : ''}
              {formatNumber(change)} kg
            </AppText>
          ) : null}
        </View>
      </View>
      <TrendChart points={points.map((p) => ({ date: p.date, value: p.weight }))} fit />
    </View>
  );
}

const styles = StyleSheet.create({
  slide: { gap: 8 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  flex: { flex: 1 },
  numbers: { alignItems: 'flex-end' },
});
