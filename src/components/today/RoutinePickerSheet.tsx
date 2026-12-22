import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';

import { ListRow } from '@/components/ui/ListRow';
import { Sheet } from '@/components/ui/Sheet';
import type { MuscleGroupRow } from '@/db/types';
import type { Weekday } from '@/lib/dates';
import { WEEKDAYS } from '@/lib/weekdays';
import { listMuscleGroups } from '@/services/muscleGroupService';
import { getWeekPlan, type WeekPlan } from '@/services/planService';

type Props = {
  visible: boolean;
  current: Weekday;
  onClose: () => void;
  onPick: (weekday: Weekday) => void;
};

/** Elegir la rutina de cualquier día para entrenarla hoy. */
export function RoutinePickerSheet({ visible, current, onClose, onPick }: Props) {
  const db = useSQLiteContext();
  const [plan, setPlan] = useState<WeekPlan | null>(null);
  const [groups, setGroups] = useState<MuscleGroupRow[]>([]);

  useEffect(() => {
    if (!visible) return;
    Promise.all([getWeekPlan(db), listMuscleGroups(db)]).then(([p, g]) => {
      setPlan(p);
      setGroups(g);
    });
  }, [visible, db]);

  const groupNames = (weekday: Weekday) =>
    (plan?.[weekday] ?? []).map((id) => groups.find((g) => g.id === id)?.name).filter(Boolean).join(' · ');

  return (
    <Sheet visible={visible} onClose={onClose} title="¿Qué rutina vas a hacer?">
      {WEEKDAYS.map((day) => (
        <ListRow
          key={day.value}
          icon={day.value === current ? 'check' : 'calendar'}
          title={day.name}
          subtitle={groupNames(day.value) || 'Descanso'}
          onPress={() => {
            onPick(day.value);
            onClose();
          }}
        />
      ))}
    </Sheet>
  );
}
