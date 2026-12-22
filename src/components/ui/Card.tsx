import { Pressable, StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';

import { Radius, Spacing } from '@/constants/Colors';
import { useTheme } from '@/hooks/useTheme';

type Props = ViewProps & {
  onPress?: () => void;
  highlighted?: boolean;
  style?: StyleProp<ViewStyle>;
};

/** Tarjeta: superficie redondeada con borde suave. Si recibe onPress es presionable. */
export function Card({ onPress, highlighted, style, children, ...rest }: Props) {
  const theme = useTheme();
  const cardStyle = [
    styles.card,
    { backgroundColor: theme.surface, borderColor: highlighted ? theme.primary : theme.border },
    style,
  ];
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [cardStyle, pressed && { opacity: 0.85 }]} {...rest}>
        {children}
      </Pressable>
    );
  }
  return (
    <View style={cardStyle} {...rest}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: Radius.lg, borderWidth: 1, padding: Spacing.lg },
});
