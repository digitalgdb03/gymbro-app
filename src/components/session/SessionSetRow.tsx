import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import type { SetDraft } from '@/hooks/useSessionEditor';
import type { SetValues } from '@/lib/sets';

import { RepsStepper } from './RepsStepper';
import { WeightStepper } from './WeightStepper';

type Props = {
  index: number;
  set: SetDraft;
  step: number;
  onChange: (changes: Partial<SetValues>) => void;
};

/** Una serie: número, peso (−/+) y repeticiones (−/+). */
export function SessionSetRow({ index, set, step, onChange }: Props) {
  return (
    <View style={styles.row}>
      <AppText variant="caption" tone="muted" bold style={styles.number}>
        {index + 1}
      </AppText>
      <View style={styles.weight}>
        <WeightStepper compact value={set.weight} step={step} onChange={(weight) => onChange({ weight })} />
      </View>
      <RepsStepper value={set.reps} onChange={(reps) => onChange({ reps })} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  number: { width: 16, textAlign: 'center' },
  weight: { flex: 1 },
});
