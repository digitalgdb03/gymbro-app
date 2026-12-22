import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { formatDate, weekdayOf, type ISODate, type Weekday } from '@/lib/dates';
import { weekdayName } from '@/lib/weekdays';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  today: ISODate;
  nextGymDay: { weekday: Weekday; date: ISODate } | null;
  onChooseRoutine: () => void;
};

/** Día sin plan: descanso, próximo día de gym y opción de entrenar igual. */
export function RestDayCard({ today, nextGymDay, onChooseRoutine }: Props) {
  const theme = useTheme();
  return (
    <View style={styles.box}>
      <AppText variant="caption" tone="muted">
        {weekdayName(weekdayOf(today))} {formatDate(today)}
      </AppText>
      <Card style={styles.card}>
        <View style={[styles.icon, { backgroundColor: theme.primarySoft }]}>
          <Icon name="calendar" color={theme.primary} size={30} />
        </View>
        <AppText variant="display">Descanso</AppText>
        <AppText tone="muted" style={styles.center}>
          {nextGymDay
            ? `Próximo día de gym: ${weekdayName(nextGymDay.weekday).toLowerCase()} ${formatDate(nextGymDay.date, false)}.`
            : 'Todavía no tienes días de gym en tu plan. Arma tu plan en Ajustes.'}
        </AppText>
        <Button title="Entrenar igual: elegir rutina" icon="dumbbell" onPress={onChooseRoutine} style={styles.button} />
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 6 },
  card: { alignItems: 'center', gap: 10, paddingVertical: 28 },
  icon: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  center: { textAlign: 'center' },
  button: { alignSelf: 'stretch', marginTop: 8 },
});
