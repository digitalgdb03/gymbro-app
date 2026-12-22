import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

/**
 * Notificación local al terminar el descanso: así avisa aunque la pantalla esté bloqueada.
 * En web no hay notificaciones: las funciones no hacen nada.
 */

const CHANNEL_ID = 'rest-timer';
const isNative = Platform.OS !== 'web';
let prepared = false;

if (isNative) {
  // Con la app abierta, el sonido lo pone la propia app (evita sonar dos veces).
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

/** Crea el canal de Android y pide permiso de notificaciones (una vez). */
export async function prepareTimerNotifications(): Promise<boolean> {
  if (!isNative) return false;
  try {
    if (!prepared && Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
        name: 'Temporizador de descanso',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 400, 200, 400, 200, 400],
        enableVibrate: true,
        sound: 'default',
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      });
    }
    prepared = true;
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return true;
    const requested = await Notifications.requestPermissionsAsync();
    return requested.granted;
  } catch {
    return false;
  }
}

/** Programa el aviso de fin de descanso. Devuelve su id (o null si no se pudo). */
export async function scheduleRestEnd(seconds: number): Promise<string | null> {
  if (!isNative || seconds <= 0) return null;
  try {
    return await Notifications.scheduleNotificationAsync({
      content: { title: '¡Descanso terminado!', body: 'A la siguiente serie 💪', sound: 'default' },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
        seconds: Math.max(1, Math.round(seconds)),
        channelId: CHANNEL_ID,
      },
    });
  } catch {
    return null;
  }
}

export async function cancelRestEnd(id: string | null): Promise<void> {
  if (!isNative || !id) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(id);
  } catch {
    // ya se disparó o no existe
  }
}
