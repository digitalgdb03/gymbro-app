import { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Sheet } from '@/components/ui/Sheet';
import { TextField } from '@/components/ui/TextField';
import type { MuscleGroupRow } from '@/db/types';
import { matchGroupName, parsePlanText, type PlanTextDay } from '@/lib/planText';
import { weekdayName } from '@/lib/weekdays';
import { showError } from '@/services/dialogService';

const EXAMPLE = `Lunes: Cuádriceps, Aductores, Pantorrilla
Martes: Espalda, Bíceps, Tríceps, Abdominales
Miércoles: Glúteo, Femoral, Pantorrilla
Jueves: Pecho, Hombros, Abdominales
Viernes: Cuádriceps, Aductores, Glúteo
Sábado: descanso`;

type Props = {
  visible: boolean;
  groups: MuscleGroupRow[];
  onClose: () => void;
  onApply: (days: PlanTextDay[]) => Promise<void>;
};

/** Pegar el plan semanal como texto, con vista previa antes de aplicarlo. */
export function PlanTextImportSheet({ visible, groups, onClose, onApply }: Props) {
  const [text, setText] = useState('');
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    if (visible) setText('');
  }, [visible]);

  const parsed = useMemo(() => parsePlanText(text), [text]);

  const apply = async () => {
    setApplying(true);
    try {
      await onApply(parsed.days);
      onClose();
    } catch (e) {
      showError(e);
    } finally {
      setApplying(false);
    }
  };

  return (
    <Sheet
      visible={visible}
      title="Pegar plan desde texto"
      onClose={onClose}
      footer={
        <Button
          title={parsed.days.length ? `Aplicar ${parsed.days.length} días` : 'Aplicar'}
          icon="check"
          onPress={apply}
          loading={applying}
          disabled={parsed.days.length === 0}
        />
      }>
      <AppText variant="caption" tone="muted">
        Una línea por día. Separa los grupos con comas, "+", "/" o "y". Solo cambian los días que escribas.
      </AppText>
      <TextField placeholder={EXAMPLE} value={text} onChangeText={setText} multiline style={styles.input} autoCorrect={false} />

      {parsed.days.map((day, i) => (
        <View key={`${day.weekday}-${i}`} style={styles.day}>
          <AppText variant="label">{weekdayName(day.weekday)}</AppText>
          <View style={styles.chips}>
            {day.groups.length === 0 ? (
              <AppText variant="caption" tone="muted">
                Descanso
              </AppText>
            ) : (
              day.groups.map((name) => {
                const match = matchGroupName(name, groups);
                return match ? (
                  <Chip key={name} label={match.name} selected />
                ) : (
                  <Chip key={name} label={`${name} (nuevo)`} icon="add" dashed />
                );
              })
            )}
          </View>
        </View>
      ))}

      {parsed.ignored.length ? (
        <AppText variant="caption" tone="muted">
          No reconocí el día en: {parsed.ignored.join(' · ')}
        </AppText>
      ) : null}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  input: { minHeight: 150 },
  day: { gap: 6 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
});
