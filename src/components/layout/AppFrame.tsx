import type { ReactNode } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { MAX_APP_WIDTH } from '@/constants/Colors';
import { useTheme } from '@/hooks/useTheme';

/**
 * En web centra la app en una columna con ancho de celular.
 * En el celular no cambia nada.
 */
export function AppFrame({ children }: { children: ReactNode }) {
  const theme = useTheme();
  if (Platform.OS !== 'web') return <>{children}</>;
  return (
    <View style={[styles.backdrop, { backgroundColor: theme.backdrop }]}>
      <View style={[styles.column, { backgroundColor: theme.background, borderColor: theme.border }]}>
        {children}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, alignItems: 'center' },
  column: {
    flex: 1,
    width: '100%',
    maxWidth: MAX_APP_WIDTH,
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderRightWidth: StyleSheet.hairlineWidth,
    overflow: 'hidden',
  },
});
