import { Alert, Platform } from 'react-native';

/** Alert de React Native no hace nada en web: ahí se usan los diálogos del navegador. */

export function showMessage(title: string, message?: string): void {
  if (Platform.OS === 'web') {
    window.alert(message ? `${title}\n\n${message}` : title);
    return;
  }
  Alert.alert(title, message);
}

export function showError(error: unknown): void {
  showMessage('Ups', error instanceof Error ? error.message : String(error));
}

/** Pide confirmación. Resuelve true si el usuario acepta. */
export function confirm(title: string, message: string, confirmLabel = 'Aceptar', destructive = false): Promise<boolean> {
  if (Platform.OS === 'web') {
    return Promise.resolve(window.confirm(`${title}\n\n${message}`));
  }
  return new Promise((resolve) => {
    Alert.alert(
      title,
      message,
      [
        { text: 'Cancelar', style: 'cancel', onPress: () => resolve(false) },
        { text: confirmLabel, style: destructive ? 'destructive' : 'default', onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}
