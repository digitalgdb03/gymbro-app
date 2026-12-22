import { Pressable, StyleSheet, View } from 'react-native';

import { Radius } from '@/constants/Colors';
import { useTheme } from '@/hooks/useTheme';

import { AppText } from './AppText';
import { Icon, type IconName } from './Icon';

type Props = {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: IconName;
  dashed?: boolean;
};

export function Chip({ label, selected, onPress, icon, dashed }: Props) {
  const theme = useTheme();
  const fg = selected ? theme.onPrimary : dashed ? theme.primary : theme.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? theme.primary : dashed ? 'transparent' : theme.surfaceAlt,
          borderColor: selected ? theme.primary : dashed ? theme.primary : theme.border,
          borderStyle: dashed ? 'dashed' : 'solid',
          opacity: pressed ? 0.75 : 1,
        },
      ]}>
      <View style={styles.row}>
        {icon ? <Icon name={icon} color={fg} size={14} /> : null}
        <AppText variant="label" style={{ color: fg }}>
          {label}
        </AppText>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: Radius.pill, borderWidth: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
