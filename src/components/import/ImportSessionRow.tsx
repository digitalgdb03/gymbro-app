import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { IconButton } from '@/components/ui/IconButton';
import { addDays, formatDate, weekdayOf, type ISODate, type Weekday } from '@/lib/dates';
import type { ParsedEntry } from '@/lib/importNotes';
import { formatWeight } from '@/lib/progression';
import { weekdayName, weekdayShort } from '@/lib/weekdays';

type Props = {
  index: number;
  weekday: Weekday;
  date: ISODate;
  entries: ParsedEntry[];
  /** La fecha no es posterior a la de la sesión anterior. */
  outOfOrder: boolean;
  onChangeDate: (date: ISODate) => void;
  onShiftBlock: (days: number) => void;
};

/** Una sesión de la vista previa con su fecha corregible. */
export function ImportSessionRow({ index, weekday, date, entries, outOfOrder, onChangeDate, onShiftBlock }: Props) {
  const [open, setOpen] = useState(false);
  const mismatch = weekdayOf(date) !== weekday;

  return (
    <View style={styles.box}>
      <View style={styles.row}>
        <IconButton icon="chevronLeft" label="Un día antes" onPress={() => onChangeDate(addDays(date, -1))} size={32} />
        <Pressable style={styles.text} onPress={() => setOpen((o) => !o)}>
          <AppText bold>
            {index + 1}. {weekdayShort(weekdayOf(date))} {formatDate(date)}
          </AppText>
          <AppText variant="caption" tone={mismatch || outOfOrder ? 'danger' : 'muted'}>
            {mismatch
              ? `En la nota dice ${weekdayName(weekday).toLowerCase()}`
              : outOfOrder
                ? 'Fecha fuera de orden'
                : `${weekdayName(weekday)} · ${entries.length} máquinas`}
          </AppText>
        </Pressable>
        <IconButton icon="chevronRight" label="Un día después" onPress={() => onChangeDate(addDays(date, 1))} size={32} />
      </View>
      {open ? (
        <View style={styles.details}>
          {entries.map((e, i) => (
            <AppText key={i} variant="caption" tone="muted">
              • {e.name}: {formatWeight(e.weight)}
              {e.note ? ` (${e.note})` : ''}
            </AppText>
          ))}
          <View style={styles.shift}>
            <Button title="Esta y anteriores −1 sem" small variant="secondary" onPress={() => onShiftBlock(-7)} style={styles.flex} />
            <Button title="+1 sem" small variant="secondary" onPress={() => onShiftBlock(7)} />
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { paddingVertical: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  text: { flex: 1, gap: 2 },
  details: { paddingLeft: 40, paddingTop: 6, gap: 3 },
  shift: { flexDirection: 'row', gap: 8, marginTop: 8 },
  flex: { flex: 1 },
});
