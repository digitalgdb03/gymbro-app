import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { WeekPlanEditor } from '@/components/plan/WeekPlanEditor';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { SETTING_KEYS } from '@/constants/settings';
import { useTheme } from '@/hooks/useTheme';
import { useWeekPlanEditor } from '@/hooks/useWeekPlanEditor';
import { showError } from '@/services/dialogService';
import { setSetting } from '@/services/settingsService';

const LOGO = require('../assets/images/logo-original.png');

export default function OnboardingScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const editor = useWeekPlanEditor();
  const [saving, setSaving] = useState(false);

  const finish = async (thenImport: boolean) => {
    setSaving(true);
    try {
      await editor.save();
      await setSetting(db, SETTING_KEYS.onboardingDone, '1');
      router.replace('/');
      if (thenImport) router.push('/import');
    } catch (e) {
      showError(e);
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <Screen
        footer={
          <>
            <Button title="Guardar y empezar" icon="check" onPress={() => finish(false)} loading={saving} />
            <Button
              title="Guardar e importar mis notas"
              variant="secondary"
              icon="download"
              onPress={() => finish(true)}
              disabled={saving}
            />
          </>
        }>
        <View style={styles.hero}>
          <Image source={LOGO} style={styles.logo} resizeMode="contain" accessibilityLabel="Logo de GymBestie" />
          <AppText variant="display">GymBestie</AppText>
          <AppText tone="muted" style={styles.center}>
            Te dice qué toca hoy, con qué peso fue la última vez y cuándo subir. Todo queda en tu celular.
          </AppText>
        </View>
        <AppText variant="subtitle">Arma tu plan semanal</AppText>
        <AppText tone="muted">
          Toca cada día y elige los grupos musculares que entrenas. Los días sin grupos son de descanso. Puedes
          cambiarlo cuando quieras en Ajustes.
        </AppText>
        {editor.loading ? null : (
          <WeekPlanEditor
            groups={editor.groups}
            plan={editor.plan}
            onToggle={editor.toggleGroup}
            onAddGroup={editor.addGroup}
            onApplyText={editor.applyPlanText}
          />
        )}
      </Screen>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  hero: { alignItems: 'center', gap: 10, paddingVertical: 16 },
  logo: { width: 180, height: 120 },
  center: { textAlign: 'center' },
});
