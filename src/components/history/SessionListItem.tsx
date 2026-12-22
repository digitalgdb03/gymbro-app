import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { Radius } from '@/constants/Colors';
import { weekdayOf } from '@/lib/dates';
import { weekdayName, weekdayShort } from '@/lib/weekdays';
import { useTheme } from '@/hooks/useTheme';
import type { SessionSummary } from '@/services/sessionService';

type Props = { session: SessionSummary; onPress: () => void };

export function SessionListItem({ session, onPress }: Props) {
  const theme = useTheme();
  const day = Number(session.date.slice(8, 10));
  const dateWeekday = weekdayOf(session.date);
  const otherRoutine = dateWeekday !== session.weekday;

  return (
    <Card onPress={onPress} style={styles.card}>
      <View style={[styles.date, { backgroundColor: theme.primarySoft }]}>
        <AppText variant="caption" tone="primary" bold>
          {weekdayShort(dateWeekday).toUpperCase()}
        </AppText>
        <AppText variant="title" tone="primary">
          {day}
        </AppText>
      </View>
      <View style={styles.text}>
        <AppText variant="subtitle">
          {session.entry_count} {session.entry_count === 1 ? 'máquina' : 'máquinas'}
          {otherRoutine ? ` · rutina del ${weekdayName(session.weekday).toLowerCase()}` : ''}
        </AppText>
        <AppText variant="caption" tone="muted" numberOfLines={2}>
          {session.exercise_names ?? 'Sin máquinas'}
        </AppText>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', gap: 12, alignItems: 'center', paddingVertical: 12 },
  date: { width: 54, height: 58, borderRadius: Radius.md, alignItems: 'center', justifyContent: 'center' },
  text: { flex: 1, gap: 3 },
});
