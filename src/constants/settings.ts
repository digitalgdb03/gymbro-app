/** Claves de la tabla `settings` y sus valores por defecto (siempre texto). */
export const SETTING_KEYS = {
  /** N: sesiones seguidas con el mismo peso para sugerir subir. */
  progressionSessions: 'progression_sessions',
  /** Último tiempo de descanso usado, en segundos. */
  restSeconds: 'rest_seconds',
  /** '1' cuando el usuario terminó el onboarding. */
  onboardingDone: 'onboarding_done',
  /** Tema elegido (ver THEMES en constants/Colors). */
  theme: 'theme',
  /** Sesión en curso sin guardar (JSON), para no perderla al salir de la pantalla. '' = ninguna. */
  activeSession: 'active_session',
  /** Estado del temporizador de descanso (JSON), para que siga al salir de la pantalla. '' = parado. */
  restTimer: 'rest_timer',
} as const;

export type SettingKey = (typeof SETTING_KEYS)[keyof typeof SETTING_KEYS];

export const DEFAULT_SETTINGS: Record<SettingKey, string> = {
  progression_sessions: '2',
  rest_seconds: '90',
  onboarding_done: '0',
  theme: 'modern-athletic',
  active_session: '',
  rest_timer: '',
};
