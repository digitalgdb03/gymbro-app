import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Spacing } from '@/constants/Colors';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  children: ReactNode;
  /** Contenido fijo debajo del scroll (por ejemplo un botón "Guardar"). */
  footer?: ReactNode;
  scroll?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
};

/**
 * Contenedor de pantalla con el fondo del tema, márgenes y scroll.
 * Deja libre la barra de navegación del celular (atrás / inicio) para que los botones no queden debajo.
 */
export function Screen({ children, footer, scroll = true, contentStyle }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const bottomSpace = footer ? undefined : { paddingBottom: Spacing.xl * 2 + insets.bottom };
  return (
    <View style={[styles.root, { backgroundColor: theme.background }]}>
      {scroll ? (
        <ScrollView
          contentContainerStyle={[styles.content, bottomSpace, contentStyle]}
          keyboardShouldPersistTaps="handled">
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.content, styles.fill, bottomSpace, contentStyle]}>{children}</View>
      )}
      {footer ? (
        <View
          style={[
            styles.footer,
            { borderTopColor: theme.border, backgroundColor: theme.background, paddingBottom: Spacing.lg + insets.bottom },
          ]}>
          {footer}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  fill: { flex: 1 },
  content: { padding: Spacing.lg, gap: Spacing.md, paddingBottom: Spacing.xl * 2 },
  footer: { padding: Spacing.lg, borderTopWidth: StyleSheet.hairlineWidth, gap: Spacing.sm },
});
