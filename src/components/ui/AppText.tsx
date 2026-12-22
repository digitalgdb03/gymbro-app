import { StyleSheet, Text, type TextProps } from 'react-native';

import { useTheme } from '@/hooks/useTheme';

type Variant = 'display' | 'title' | 'subtitle' | 'body' | 'label' | 'caption';
type Tone = 'default' | 'muted' | 'primary' | 'success' | 'danger' | 'onPrimary';

type Props = TextProps & { variant?: Variant; tone?: Tone; bold?: boolean };

/** Texto con la tipografía y los colores del tema. */
export function AppText({ variant = 'body', tone = 'default', bold, style, ...rest }: Props) {
  const theme = useTheme();
  const color = {
    default: theme.text,
    muted: theme.textMuted,
    primary: theme.primary,
    success: theme.success,
    danger: theme.danger,
    onPrimary: theme.onPrimary,
  }[tone];
  return <Text style={[styles[variant], { color }, bold && styles.bold, style]} {...rest} />;
}

const styles = StyleSheet.create({
  display: { fontSize: 30, fontWeight: '800', letterSpacing: -0.5 },
  title: { fontSize: 22, fontWeight: '700' },
  subtitle: { fontSize: 17, fontWeight: '600' },
  body: { fontSize: 15 },
  label: { fontSize: 13, fontWeight: '600' },
  caption: { fontSize: 12 },
  bold: { fontWeight: '700' },
});
