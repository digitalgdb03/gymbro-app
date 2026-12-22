import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { IconButton } from '@/components/ui/IconButton';
import { DEFAULT_REPS } from '@/lib/sets';

type Props = { value: number | null; onChange: (value: number) => void };

/** Repeticiones de una serie con −/+. Sin dato (sesiones viejas) se muestra "—". */
export function RepsStepper({ value, onChange }: Props) {
  const current = value ?? DEFAULT_REPS;
  return (
    <View style={styles.row}>
      <IconButton
        icon="remove"
        label="Menos repeticiones"
        onPress={() => onChange(Math.max(1, current - 1))}
        disabled={value !== null && value <= 1}
        size={30}
      />
      <AppText variant="subtitle" tone={value === null ? 'muted' : 'default'} style={styles.value}>
        {value ?? '—'}
      </AppText>
      <IconButton icon="add" label="Más repeticiones" onPress={() => onChange(value === null ? current : current + 1)} size={30} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  value: { minWidth: 26, textAlign: 'center' },
});
