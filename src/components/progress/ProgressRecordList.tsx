import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { formatDate, weekdayOf } from '@/lib/dates';
import { formatWeight } from '@/lib/progression';
import { weekdayShort } from '@/lib/weekdays';
import { useTheme } from '@/hooks/useTheme';

type Props = { points: { date: string; weight: number }[] };

/** Todos los registros de una máquina, del más reciente al más antiguo. */
export function ProgressRecordList({ points }: Props) {
  const theme = useTheme();
  const rows = [...points].reverse();
  return (
    <View>
      {rows.map((p, i) => {
        const previous = rows[i + 1];
        const diff = previous ? p.weight - previous.weight : 0;
        return (
          <View key={`${p.date}-${i}`} style={[styles.row, { borderBottomColor: theme.border }]}>
            <AppText variant="caption" tone="muted" style={styles.date}>
              {weekdayShort(weekdayOf(p.date))} {formatDate(p.date)}
            </AppText>
            <AppText variant="caption" tone={diff > 0 ? 'success' : diff < 0 ? 'danger' : 'muted'} style={styles.diff}>
              {diff > 0 ? `▲ ${diff}` : diff < 0 ? `▼ ${-diff}` : ''}
            </AppText>
            <AppText bold>{formatWeight(p.weight)}</AppText>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: StyleSheet.hairlineWidth,
    gap: 8,
  },
  date: { flex: 1 },
  diff: { minWidth: 44, textAlign: 'right' },
});
