import type { SymbolViewProps } from 'expo-symbols';

export type TabConfig = {
  /** Nombre del archivo de ruta dentro de app/(tabs). */
  name: 'index' | 'history' | 'progress' | 'settings';
  title: string;
  icon: SymbolViewProps['name'];
};

export const TABS: TabConfig[] = [
  {
    name: 'index',
    title: 'Hoy',
    icon: { ios: 'calendar', android: 'today', web: 'today' },
  },
  {
    name: 'history',
    title: 'Historial',
    icon: { ios: 'clock.arrow.circlepath', android: 'history', web: 'history' },
  },
  {
    name: 'progress',
    title: 'Progreso',
    icon: { ios: 'chart.line.uptrend.xyaxis', android: 'show_chart', web: 'show_chart' },
  },
  {
    name: 'settings',
    title: 'Ajustes',
    icon: { ios: 'gearshape', android: 'settings', web: 'settings' },
  },
];
