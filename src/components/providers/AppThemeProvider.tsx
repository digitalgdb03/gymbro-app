import { useSQLiteContext } from 'expo-sqlite';
import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

import { DEFAULT_THEME_ID, getTheme, type AppTheme, type ThemeId } from '@/constants/Colors';
import { SETTING_KEYS } from '@/constants/settings';
import { getSetting, setSetting } from '@/services/settingsService';

type ThemeContextValue = {
  theme: AppTheme;
  setThemeId: (id: ThemeId) => void;
  /** Vuelve a leer el tema guardado (tras restaurar un respaldo). */
  reload: () => Promise<void>;
  /** false mientras se lee el tema guardado. */
  ready: boolean;
};

export const ThemeContext = createContext<ThemeContextValue>({
  theme: getTheme(DEFAULT_THEME_ID),
  setThemeId: () => {},
  reload: async () => {},
  ready: false,
});

/** Carga el tema elegido (tabla settings) y lo comparte con toda la app. */
export function AppThemeProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const [themeId, setThemeIdState] = useState<string>(DEFAULT_THEME_ID);
  const [ready, setReady] = useState(false);

  const reload = useCallback(async () => {
    try {
      setThemeIdState(await getSetting(db, SETTING_KEYS.theme));
    } finally {
      setReady(true);
    }
  }, [db]);

  useEffect(() => {
    reload();
  }, [reload]);

  const setThemeId = useCallback(
    (id: ThemeId) => {
      setThemeIdState(id);
      setSetting(db, SETTING_KEYS.theme, id).catch(() => {});
    },
    [db],
  );

  const value = useMemo(
    () => ({ theme: getTheme(themeId), setThemeId, reload, ready }),
    [themeId, setThemeId, reload, ready],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
