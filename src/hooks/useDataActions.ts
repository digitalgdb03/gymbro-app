import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';

import { backupFileName, clearAllData, exportBackup, restoreBackup } from '@/services/backupService';
import { pickBackupText, shareBackupFile } from '@/services/backupFiles';
import { confirm, showError, showMessage } from '@/services/dialogService';

import { useAppTheme } from './useTheme';

/** Exportar / restaurar respaldo JSON y borrar todos los datos. */
export function useDataActions() {
  const db = useSQLiteContext();
  const { reload: reloadTheme } = useAppTheme();
  const [busy, setBusy] = useState(false);

  const run = async (action: () => Promise<void>) => {
    setBusy(true);
    try {
      await action();
    } catch (e) {
      showError(e);
    } finally {
      setBusy(false);
    }
  };

  const exportData = () =>
    run(async () => {
      const backup = await exportBackup(db);
      await shareBackupFile(JSON.stringify(backup, null, 2), backupFileName());
    });

  const restoreData = () =>
    run(async () => {
      const text = await pickBackupText();
      if (text === null) return;
      const ok = await confirm(
        'Restaurar respaldo',
        'Se reemplazarán TODOS los datos actuales por los del respaldo.',
        'Restaurar',
        true,
      );
      if (!ok) return;
      const { sessions } = await restoreBackup(db, text);
      await reloadTheme();
      showMessage('Respaldo restaurado', `${sessions} sesiones recuperadas.`);
      router.replace('/');
    });

  const clearData = () =>
    run(async () => {
      const ok = await confirm(
        'Borrar todos los datos',
        'Se borrarán sesiones, ejercicios y tu plan. Exporta un respaldo antes si quieres conservarlos.',
        'Borrar todo',
        true,
      );
      if (!ok) return;
      await clearAllData(db);
      router.replace('/onboarding');
    });

  return { busy, exportData, restoreData, clearData };
}
