import { useContext } from 'react';

import type { ThemeColors } from '@/constants/Colors';
import { ThemeContext } from '@/components/providers/AppThemeProvider';

/** Colores del tema elegido por el usuario. */
export function useTheme(): ThemeColors {
  return useContext(ThemeContext).theme.colors;
}

/** Tema completo + cambiarlo (para Ajustes y el layout raíz). */
export function useAppTheme() {
  return useContext(ThemeContext);
}
