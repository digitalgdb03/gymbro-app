import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import type { MuscleGroupRow } from '@/db/types';
import { formatDate, weekdayOf, type ISODate, type Weekday } from '@/lib/dates';
import { weekdayName } from '@/lib/weekdays';

type Props = {
  today: ISODate;
  weekday: Weekday;
  groups: MuscleGroupRow[];
  onChangeRoutine: () => void;
  /** Volver a la rutina de hoy. Solo se pasa cuando el usuario eligió otra rutina. */
  onBack?: () => void;
};

export function TodayHeader({ today, weekday, groups, onChangeRoutine, onBack }: Props) {
  const isOtherRoutine = weekday !== weekdayOf(today);
  return (
    <View style={styles.box}>
      {onBack ? (
        <Button title="Volver a hoy" icon="chevronLeft" variant="secondary" small onPress={onBack} style={styles.back} />
      ) : null}
      <AppText variant="caption" tone="muted">
        {weekdayName(weekdayOf(today))} {formatDate(today)}
      </AppText>
      <AppText variant="display">{isOtherRoutine ? `Rutina del ${weekdayName(weekday).toLowerCase()}` : 'Hoy toca'}</AppText>
      <View style={styles.chips}>
        {groups.map((g) => (
          <Chip key={g.id} label={g.name} selected />
        ))}
        <Chip label="Cambiar rutina" icon="calendar" dashed onPress={onChangeRoutine} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 6 },
  back: { alignSelf: 'flex-start', marginBottom: 4 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 },
});
