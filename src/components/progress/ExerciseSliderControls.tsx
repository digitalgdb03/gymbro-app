import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Icon } from '@/components/ui/Icon';
import { IconButton } from '@/components/ui/IconButton';
import { Radius } from '@/constants/Colors';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  name: string;
  index: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  onOpenSelect: () => void;
};

/** Parte fija de la tarjeta: ‹ [select de máquina ▾] › con el contador. */
export function ExerciseSliderControls({ name, index, total, onPrev, onNext, onOpenSelect }: Props) {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      <IconButton icon="chevronLeft" label="Máquina anterior" onPress={onPrev} disabled={index === 0} size={40} />
      <Pressable
        onPress={onOpenSelect}
        accessibilityRole="button"
        accessibilityLabel={`Máquina: ${name}. Cambiar`}
        style={({ pressed }) => [
          styles.select,
          { backgroundColor: theme.surfaceAlt, borderColor: theme.border, opacity: pressed ? 0.75 : 1 },
        ]}>
        <View style={styles.text}>
          <AppText variant="subtitle" numberOfLines={1}>
            {name}
          </AppText>
          <AppText variant="caption" tone="muted">
            {index + 1} de {total}
          </AppText>
        </View>
        <Icon name="chevronDown" color={theme.textMuted} size={20} />
      </Pressable>
      <IconButton icon="chevronRight" label="Máquina siguiente" onPress={onNext} disabled={index >= total - 1} size={40} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  select: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: Radius.md,
    borderWidth: 1,
  },
  text: { flex: 1 },
});
