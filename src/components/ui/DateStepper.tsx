import { StyleSheet, View } from 'react-native';

import { addDays, formatDate, weekdayOf, type ISODate } from '@/lib/dates';
import { weekdayShort } from '@/lib/weekdays';

import { AppText } from './AppText';
import { IconButton } from './IconButton';

type Props = { value: ISODate; onChange: (date: ISODate) => void; max?: ISODate };

/** Fecha con flechas de día anterior / siguiente. */
export function DateStepper({ value, onChange, max }: Props) {
  const canGoForward = !max || value < max;
  return (
    <View style={styles.row}>
      <IconButton icon="chevronLeft" label="Día anterior" onPress={() => onChange(addDays(value, -1))} size={36} />
      <AppText variant="subtitle" style={styles.text}>
        {weekdayShort(weekdayOf(value))} {formatDate(value)}
      </AppText>
      <IconButton
        icon="chevronRight"
        label="Día siguiente"
        onPress={() => onChange(addDays(value, 1))}
        disabled={!canGoForward}
        size={36}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  text: { flex: 1, textAlign: 'center' },
});
