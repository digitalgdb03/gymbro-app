import { StyleSheet, View } from 'react-native';

import { AppText } from './AppText';
import { IconButton } from './IconButton';

type Props = { value: number; min: number; max: number; onChange: (value: number) => void };

/** Número entero pequeño con −/+ (por ejemplo N sesiones para subir peso). */
export function NumberStepper({ value, min, max, onChange }: Props) {
  return (
    <View style={styles.row}>
      <IconButton icon="remove" label="Menos" onPress={() => onChange(value - 1)} disabled={value <= min} size={34} />
      <AppText variant="subtitle" style={styles.value}>
        {value}
      </AppText>
      <IconButton icon="add" label="Más" onPress={() => onChange(value + 1)} disabled={value >= max} size={34} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  value: { minWidth: 24, textAlign: 'center' },
});
