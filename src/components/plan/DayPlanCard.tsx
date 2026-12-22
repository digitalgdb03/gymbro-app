import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Icon } from '@/components/ui/Icon';
import type { MuscleGroupRow } from '@/db/types';
import type { Weekday } from '@/lib/dates';
import { weekdayName } from '@/lib/weekdays';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  weekday: Weekday;
  groups: MuscleGroupRow[];
  selectedIds: number[];
  onToggle: (groupId: number) => void;
  onAddGroup: () => void;
  initiallyOpen?: boolean;
};

/** Un día del plan: resumen de grupos; al tocarlo se abren los chips para elegir. */
export function DayPlanCard({ weekday, groups, selectedIds, onToggle, onAddGroup, initiallyOpen }: Props) {
  const theme = useTheme();
  const [open, setOpen] = useState(!!initiallyOpen);
  const selectedNames = groups.filter((g) => selectedIds.includes(g.id)).map((g) => g.name);

  return (
    <Card highlighted={open} style={styles.card}>
      <Pressable onPress={() => setOpen((o) => !o)} style={styles.header} accessibilityRole="button">
        <View style={styles.headerText}>
          <AppText variant="subtitle">{weekdayName(weekday)}</AppText>
          <AppText variant="caption" tone={selectedNames.length ? 'primary' : 'muted'} numberOfLines={open ? 3 : 1}>
            {selectedNames.length ? selectedNames.join(' · ') : 'Descanso'}
          </AppText>
        </View>
        <Icon name={open ? 'chevronDown' : 'chevronRight'} color={theme.textMuted} size={20} />
      </Pressable>
      {open ? (
        <View style={styles.chips}>
          {groups.map((g) => (
            <Chip key={g.id} label={g.name} selected={selectedIds.includes(g.id)} onPress={() => onToggle(g.id)} />
          ))}
          <Chip label="Nuevo grupo" icon="add" dashed onPress={onAddGroup} />
        </View>
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { paddingVertical: 12 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerText: { flex: 1, gap: 2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
});
