import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DateStepper } from '@/components/ui/DateStepper';
import { Screen } from '@/components/ui/Screen';
import { TextField } from '@/components/ui/TextField';
import { todayISO } from '@/lib/dates';
import type { ImportWizard } from '@/hooks/useImportWizard';
import { showError } from '@/services/dialogService';

const EXAMPLE = `Lunes
Prensa 70
Sumo 15
Extensión 35
Martes
Remo 24
Jalón al pecho 60`;

/** Paso 1: pegar las notas y decir la fecha de la última entrada. */
export function ImportTextStep({ wizard }: { wizard: ImportWizard }) {
  const [busy, setBusy] = useState(false);

  const analyze = async () => {
    setBusy(true);
    try {
      await wizard.analyze();
    } catch (e) {
      showError(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Screen
      footer={
        <Button title="Analizar notas" icon="search" onPress={analyze} loading={busy} disabled={!wizard.text.trim()} />
      }>
      <AppText tone="muted">
        Copia las notas de tu block y pégalas aquí. Cada sesión empieza con el día de la semana y debajo una línea por
        máquina con su peso. Las notas deben estar en orden, de la más vieja a la más nueva.
      </AppText>
      <TextField
        placeholder={EXAMPLE}
        value={wizard.text}
        onChangeText={wizard.setText}
        multiline
        style={styles.input}
        autoCorrect={false}
      />
      <Card style={styles.card}>
        <AppText variant="label">¿Qué fecha es tu última entrada?</AppText>
        <AppText variant="caption" tone="muted">
          Con esta fecha se calculan las fechas de las demás sesiones. Después podrás corregirlas.
        </AppText>
        <DateStepper value={wizard.reference} onChange={wizard.setReference} max={todayISO()} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  input: { minHeight: 240, fontFamily: undefined },
  card: { gap: 8 },
});
