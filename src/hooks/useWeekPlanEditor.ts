import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useState } from 'react';

import type { MuscleGroupRow } from '@/db/types';
import type { Weekday } from '@/lib/dates';
import { matchGroupName, type PlanTextDay } from '@/lib/planText';
import { createMuscleGroup, listMuscleGroups } from '@/services/muscleGroupService';
import { emptyWeekPlan, getWeekPlan, saveWeekPlan, type WeekPlan } from '@/services/planService';

/** Estado del editor del plan semanal (onboarding y Ajustes). */
export function useWeekPlanEditor() {
  const db = useSQLiteContext();
  const [groups, setGroups] = useState<MuscleGroupRow[]>([]);
  const [plan, setPlan] = useState<WeekPlan>(emptyWeekPlan());
  const [loading, setLoading] = useState(true);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    Promise.all([listMuscleGroups(db), getWeekPlan(db)]).then(([g, p]) => {
      setGroups(g);
      setPlan(p);
      setLoading(false);
    });
  }, [db]);

  const toggleGroup = useCallback((weekday: Weekday, groupId: number) => {
    setPlan((prev) => {
      const current = prev[weekday];
      const next = current.includes(groupId) ? current.filter((id) => id !== groupId) : [...current, groupId];
      return { ...prev, [weekday]: next };
    });
    setDirty(true);
  }, []);

  const addGroup = useCallback(
    async (name: string) => {
      const id = await createMuscleGroup(db, name);
      setGroups(await listMuscleGroups(db));
      return id;
    },
    [db],
  );

  /** Aplica un plan pegado como texto: cambia solo los días que aparecen; crea los grupos que falten. */
  const applyPlanText = useCallback(
    async (days: PlanTextDay[]) => {
      let current = await listMuscleGroups(db);
      const resolved: Partial<WeekPlan> = {};
      for (const day of days) {
        const ids: number[] = [];
        for (const name of day.groups) {
          let group = matchGroupName(name, current);
          if (!group) {
            await createMuscleGroup(db, name);
            current = await listMuscleGroups(db);
            group = matchGroupName(name, current);
          }
          if (group && !ids.includes(group.id)) ids.push(group.id);
        }
        resolved[day.weekday] = ids;
      }
      setGroups(current);
      setPlan((prev) => ({ ...prev, ...resolved }));
      setDirty(true);
    },
    [db],
  );

  const save = useCallback(async () => {
    await saveWeekPlan(db, plan);
    setDirty(false);
  }, [db, plan]);

  return { groups, plan, loading, dirty, toggleGroup, addGroup, applyPlanText, save };
}
