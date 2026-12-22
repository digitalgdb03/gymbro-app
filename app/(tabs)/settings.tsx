import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';

import { ThemePicker } from '@/components/settings/ThemePicker';
import { Card } from '@/components/ui/Card';
import { ListRow } from '@/components/ui/ListRow';
import { NumberStepper } from '@/components/ui/NumberStepper';
import { Screen } from '@/components/ui/Screen';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { SETTING_KEYS } from '@/constants/settings';
import { useDataActions } from '@/hooks/useDataActions';
import { getNumberSetting, setSetting } from '@/services/settingsService';

export default function SettingsScreen() {
  const db = useSQLiteContext();
  const data = useDataActions();
  const [progressionN, setProgressionN] = useState(2);

  useEffect(() => {
    getNumberSetting(db, SETTING_KEYS.progressionSessions).then(setProgressionN);
  }, [db]);

  const changeN = (n: number) => {
    setProgressionN(n);
    setSetting(db, SETTING_KEYS.progressionSessions, n);
  };

  return (
    <Screen>
      <SectionHeader title="Entrenamiento" />
      <Card style={styles.list}>
        <ListRow icon="calendar" title="Plan semanal" subtitle="Grupos musculares de cada día" chevron onPress={() => router.push('/settings/plan')} />
        <ListRow icon="dumbbell" title="Ejercicios" subtitle="Renombrar, fusionar, incrementos, archivar" chevron onPress={() => router.push('/settings/exercises')} />
        <ListRow icon="edit" title="Grupos musculares" subtitle="Crear, renombrar, ordenar, fusionar" chevron onPress={() => router.push('/settings/groups')} />
        <ListRow
          icon="trendingUp"
          title="Sugerir subir peso"
          subtitle={`Tras ${progressionN} ${progressionN === 1 ? 'sesión' : 'sesiones seguidas'} con el mismo peso`}
          right={<NumberStepper value={progressionN} min={1} max={6} onChange={changeN} />}
        />
      </Card>

      <SectionHeader title="Apariencia" />
      <ThemePicker />

      <SectionHeader title="Datos" />
      <Card style={styles.list}>
        <ListRow icon="download" title="Importar notas del block" chevron onPress={() => router.push('/import')} />
        <ListRow icon="upload" title="Exportar respaldo" subtitle="Archivo JSON con todos tus datos" onPress={data.busy ? undefined : data.exportData} />
        <ListRow icon="archive" title="Restaurar respaldo" subtitle="Reemplaza los datos actuales" onPress={data.busy ? undefined : data.restoreData} />
        <ListRow icon="trash" title="Borrar todos los datos" danger onPress={data.busy ? undefined : data.clearData} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  list: { paddingVertical: 4 },
});
