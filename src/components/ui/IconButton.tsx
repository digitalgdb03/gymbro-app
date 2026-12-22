import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { Radius } from '@/constants/Colors';
import { useTheme } from '@/hooks/useTheme';

import { Icon, type IconName } from './Icon';

type Props = {
  icon: IconName;
  onPress: () => void;
  label: string;
  tone?: 'default' | 'primary' | 'danger';
  filled?: boolean;
  size?: number;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function IconButton({ icon, onPress, label, tone = 'default', filled, size = 40, disabled, style }: Props) {
  const theme = useTheme();
  const color = filled
    ? theme.onPrimary
    : { default: theme.textMuted, primary: theme.primary, danger: theme.danger }[tone];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      disabled={disabled}
      hitSlop={6}
      style={({ pressed }) => [
        styles.base,
        {
          width: size,
          height: size,
          backgroundColor: filled ? theme.primary : theme.surfaceAlt,
          borderColor: filled ? theme.primary : theme.border,
          opacity: disabled ? 0.4 : pressed ? 0.7 : 1,
        },
        style,
      ]}>
      <Icon name={icon} color={color} size={Math.round(size * 0.5)} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: Radius.md, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
