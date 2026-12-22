import { DarkTheme, DefaultTheme, Stack, ThemeProvider, type Theme } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo } from 'react';
import 'react-native-reanimated';

import { AppFrame } from '@/components/layout/AppFrame';
import { AppThemeProvider } from '@/components/providers/AppThemeProvider';
import { DATABASE_NAME, initDatabase } from '@/db/database';
import { useAppTheme } from '@/hooks/useTheme';

export {
  // Captura errores lanzados por el layout.
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  anchor: '(tabs)',
};

// La pantalla de carga se mantiene hasta que la base de datos y el tema estén listos.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <SQLiteProvider databaseName={DATABASE_NAME} onInit={initDatabase}>
      <AppThemeProvider>
        <RootNavigator />
      </AppThemeProvider>
    </SQLiteProvider>
  );
}

function RootNavigator() {
  const { theme, ready } = useAppTheme();
  const c = theme.colors;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  const navigationTheme = useMemo<Theme>(() => {
    const base = theme.dark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: c.primary,
        background: c.background,
        card: c.surface,
        text: c.text,
        border: c.border,
        notification: c.primary,
      },
    };
  }, [theme, c]);

  if (!ready) return null;

  return (
    <ThemeProvider value={navigationTheme}>
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      <AppFrame>
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: c.surface },
            headerTintColor: c.text,
            headerTitleStyle: { fontWeight: '700' },
            contentStyle: { backgroundColor: c.background },
          }}>
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="onboarding" options={{ headerShown: false }} />
          <Stack.Screen name="session/[id]" options={{ title: 'Sesión' }} />
          <Stack.Screen name="import" options={{ title: 'Importar notas' }} />
          <Stack.Screen name="settings/plan" options={{ title: 'Plan semanal' }} />
          <Stack.Screen name="settings/exercises" options={{ title: 'Ejercicios' }} />
          <Stack.Screen name="settings/groups" options={{ title: 'Grupos musculares' }} />
        </Stack>
      </AppFrame>
    </ThemeProvider>
  );
}
