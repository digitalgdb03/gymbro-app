/**
 * Temas de GymBestie (paletas elegibles en Ajustes). Por defecto: 02 Modern Athletic.
 * Usar siempre a través de `useTheme()`; no escribir colores sueltos en las pantallas.
 */
export type ThemeColors = {
  background: string;
  /** Fondo detrás de la columna en web (pantallas anchas). */
  backdrop: string;
  surface: string;
  surfaceAlt: string;
  border: string;
  text: string;
  textMuted: string;
  primary: string;
  onPrimary: string;
  primarySoft: string;
  success: string;
  successSoft: string;
  danger: string;
  dangerSoft: string;
};

export type ThemeId = 'dark-energy' | 'modern-athletic' | 'minimalist-clean' | 'power-crimson';

export type AppTheme = {
  id: ThemeId;
  name: string;
  description: string;
  dark: boolean;
  /** Los 4 colores de la paleta, para mostrar la muestra en Ajustes. */
  swatch: [string, string, string, string];
  colors: ThemeColors;
};

export const THEMES: AppTheme[] = [
  {
    id: 'dark-energy',
    name: '01 · Dark Energy',
    description: 'Oscuro con acento verde lima',
    dark: true,
    swatch: ['#0D0E12', '#21262D', '#CCFF00', '#FFFFFF'],
    colors: {
      background: '#0D0E12',
      backdrop: '#060709',
      surface: '#171A20',
      surfaceAlt: '#21262D',
      border: '#2E343D',
      text: '#FFFFFF',
      textMuted: '#9AA3AE',
      primary: '#CCFF00',
      onPrimary: '#0D0E12',
      primarySoft: '#283300',
      success: '#4ADE80',
      successSoft: '#12301F',
      danger: '#FF6B6B',
      dangerSoft: '#3A1C1F',
    },
  },
  {
    id: 'modern-athletic',
    name: '02 · Modern Athletic',
    description: 'Azul marino con acento coral',
    dark: true,
    swatch: ['#121C34', '#3A5278', '#FF5335', '#F0F4FB'],
    colors: {
      background: '#121C34',
      backdrop: '#0A1122',
      surface: '#1A2742',
      surfaceAlt: '#243452',
      border: '#3A5278',
      text: '#F0F4FB',
      textMuted: '#A3B2CB',
      primary: '#FF5335',
      onPrimary: '#FFFFFF',
      primarySoft: '#40253A',
      success: '#4ADE80',
      successSoft: '#163A33',
      danger: '#FF7A8A',
      dangerSoft: '#40223A',
    },
  },
  {
    id: 'minimalist-clean',
    name: '03 · Minimalist Clean',
    description: 'Claro con acento azul cobalto',
    dark: false,
    swatch: ['#FFFFFF', '#E8ECEF', '#1E56FF', '#14171A'],
    colors: {
      background: '#E8ECEF',
      backdrop: '#D8DDE1',
      surface: '#FFFFFF',
      surfaceAlt: '#F2F4F6',
      border: '#D3D9DE',
      text: '#14171A',
      textMuted: '#5D6670',
      primary: '#1E56FF',
      onPrimary: '#FFFFFF',
      primarySoft: '#DCE5FF',
      success: '#16A34A',
      successSoft: '#DCF5E5',
      danger: '#DC2626',
      dangerSoft: '#FCE2E2',
    },
  },
  {
    id: 'power-crimson',
    name: '04 · Power Crimson',
    description: 'Negro mate con acento carmesí',
    dark: true,
    swatch: ['#151518', '#33363B', '#DC143C', '#D2D6DC'],
    colors: {
      background: '#151518',
      backdrop: '#0B0B0D',
      surface: '#1F2024',
      surfaceAlt: '#2A2C31',
      border: '#3D4047',
      text: '#E6E9ED',
      textMuted: '#9A9FA8',
      primary: '#DC143C',
      onPrimary: '#FFFFFF',
      primarySoft: '#3B141E',
      success: '#4ADE80',
      successSoft: '#143022',
      danger: '#FF6B6B',
      dangerSoft: '#3A1C1F',
    },
  },
];

export const DEFAULT_THEME_ID: ThemeId = 'modern-athletic';

export function getTheme(id: string | null | undefined): AppTheme {
  return THEMES.find((t) => t.id === id) ?? THEMES.find((t) => t.id === DEFAULT_THEME_ID)!;
}

export const Radius = { sm: 8, md: 12, lg: 16, xl: 22, pill: 999 } as const;
export const Spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 } as const;
/** Ancho máximo de la app en web: se ve como un celular centrado. */
export const MAX_APP_WIDTH = 520;
