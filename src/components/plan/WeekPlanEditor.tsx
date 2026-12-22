import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { PromptSheet } from '@/components/ui/PromptSheet';
import type { MuscleGroupRow } from '@/db/types';
import type { Weekday } from '@/lib/dates';
import type { PlanTextDay } from '@/lib/planText';
import { WEEKDAYS } from '@/lib/weekdays';
import type { WeekPlan } from '@/services/planService';

import { DayPlanCard } from './DayPlanCard';
import { PlanTextImportSheet } from './PlanTextImportSheet';

type Props = {
  groups: MuscleGroupRow[];
  plan: WeekPlan;
  onToggle: (weekday: Weekday, groupId: number) => void;
  onAddGroup: (name: string) => Promise<number>;
  onApplyText: (days: PlanTextDay[]) => Promise<void>;
};

/** Los 7 días con sus grupos musculares: se arma tocando cada día o pegando el plan como texto. */
export function WeekPlanEditor({ groups, plan, onToggle, onAddGroup, onApplyText }: Props) {
  const [addingFor, setAddingFor] = useState<Weekday | null>(null);
  const [pasting, setPasting] = useState(false);

  return (
    <View style={styles.list}>
      <Button title="Pegar plan desde texto" icon="note" variant="secondary" small onPress={() => setPasting(true)} />
      {WEEKDAYS.map((day) => (
        <DayPlanCard
          key={day.value}
          weekday={day.value}
          groups={groups}
          selectedIds={plan[day.value]}
          onToggle={(groupId) => onToggle(day.value, groupId)}
          onAddGroup={() => setAddingFor(day.value)}
        />
      ))}
      <PromptSheet
        visible={addingFor !== null}
        title="Nuevo grupo muscular"
        placeholder="Ej. Antebrazo"
        confirmLabel="Crear"
        onClose={() => setAddingFor(null)}
        onSubmit={async (name) => {
          const id = await onAddGroup(name);
          if (addingFor) onToggle(addingFor, id);
        }}
      />
      <PlanTextImportSheet visible={pasting} groups={groups} onClose={() => setPasting(false)} onApply={onApplyText} />
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 10 },
});
