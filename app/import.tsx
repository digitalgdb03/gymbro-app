import { router } from 'expo-router';

import { ImportPreviewStep } from '@/components/import/ImportPreviewStep';
import { ImportTextStep } from '@/components/import/ImportTextStep';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';
import { useImportWizard } from '@/hooks/useImportWizard';

export default function ImportScreen() {
  const wizard = useImportWizard();

  if (wizard.step === 'text') return <ImportTextStep wizard={wizard} />;
  if (wizard.step === 'preview') return <ImportPreviewStep wizard={wizard} />;

  const r = wizard.result;
  return (
    <Screen>
      <EmptyState
        icon="check"
        title="¡Notas importadas!"
        message={
          r
            ? `${r.sessions} sesiones, ${r.entries} registros y ${r.newExercises} ejercicios nuevos.`
            : undefined
        }
        action={<Button title="Ir a Hoy" onPress={() => router.replace('/')} />}
      />
      <Button title="Importar otras notas" variant="ghost" onPress={wizard.restart} />
    </Screen>
  );
}
