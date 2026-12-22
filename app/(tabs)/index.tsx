import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';

import { RestDayCard } from '@/components/today/RestDayCard';
import { RoutinePickerSheet } from '@/components/today/RoutinePickerSheet';
import { TodayHeader } from '@/components/today/TodayHeader';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';
import { todayISO, type Weekday } from '@/lib/dates';
import { weekdayName } from '@/lib/weekdays';
import { useFocusData } from '@/hooks/useFocusData';
import { getTodayView } from '@/services/todayService';

export default function TodayScreen() {
  const db = useSQLiteContext();
  const [routine, setRoutine] = useState<Weekday | undefined>(undefined);
  const [pickingRoutine, setPickingRoutine] = useState(false);
  const { data: view } = useFocusData(() => getTodayView(db, todayISO(), routine), [routine]);

  if (!view) return <Screen>{null}</Screen>;

  const startSession = () =>
    router.push({ pathname: '/session/[id]', params: { id: 'new', weekday: String(view.weekday) } });

  const routinePicker = (
    <RoutinePickerSheet
      visible={pickingRoutine}
      current={view.weekday}
      onClose={() => setPickingRoutine(false)}
      onPick={setRoutine}
    />
  );

  const active = view.activeSession;
  const continueSession = active ? (
    <Button
      title={`Continuar sesión del ${weekdayName(active.weekday).toLowerCase()} (${active.machines} ${
        active.machines === 1 ? 'máquina' : 'máquinas'
      })`}
      icon="play"
      onPress={() =>
        router.push({ pathname: '/session/[id]', params: { id: 'new', weekday: String(active.weekday) } })
      }
    />
  ) : null;

  if (view.isRestDay) {
    return (
      <Screen>
        {continueSession}
        <RestDayCard today={view.today} nextGymDay={view.nextGymDay} onChooseRoutine={() => setPickingRoutine(true)} />
        {routinePicker}
      </Screen>
    );
  }

  const day = weekdayName(view.weekday).toLowerCase();

  return (
    <Screen>
      <TodayHeader
        today={view.today}
        weekday={view.weekday}
        groups={view.groups}
        onChangeRoutine={() => setPickingRoutine(true)}
        onBack={routine !== undefined ? () => setRoutine(undefined) : undefined}
      />

      {continueSession ?? (
        <>
          <EmptyState
            icon="dumbbell"
            title="¿Listo para entrenar?"
            message={
              view.suggestedCount > 0
                ? `Al iniciar te muestro las ${view.suggestedCount} máquinas que has hecho los ${day} con su último peso, y vas eligiendo cuáles haces.`
                : 'Al iniciar eliges las máquinas que vas a hacer. La próxima vez te las sugiero con su último peso.'
            }
          />
          <Button title="Iniciar sesión" icon="play" onPress={startSession} />
        </>
      )}

      {view.todaySessionId ? (
        <Button
          title="Ver la sesión de hoy"
          variant="secondary"
          icon="edit"
          onPress={() => router.push({ pathname: '/session/[id]', params: { id: String(view.todaySessionId) } })}
        />
      ) : null}

      {routinePicker}
    </Screen>
  );
}
