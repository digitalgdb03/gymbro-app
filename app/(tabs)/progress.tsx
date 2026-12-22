import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { ExerciseProgressSlide } from '@/components/progress/ExerciseProgressSlide';
import { ExerciseSliderControls } from '@/components/progress/ExerciseSliderControls';
import { OverallProgressCard } from '@/components/progress/OverallProgressCard';
import { ProgressRecordList } from '@/components/progress/ProgressRecordList';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Carousel } from '@/components/ui/Carousel';
import { EmptyState } from '@/components/ui/EmptyState';
import { OptionPickerSheet } from '@/components/ui/OptionPickerSheet';
import { Screen } from '@/components/ui/Screen';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { useFocusData } from '@/hooks/useFocusData';
import { getProgressOverview } from '@/services/progressService';

export default function ProgressScreen() {
  const db = useSQLiteContext();
  const [index, setIndex] = useState(0);
  const [selecting, setSelecting] = useState(false);
  const [showRecords, setShowRecords] = useState(false);
  const { data: overview } = useFocusData(() => getProgressOverview(db));

  if (!overview) return <Screen>{null}</Screen>;

  const { exercises } = overview;
  if (exercises.length === 0) {
    return (
      <Screen>
        <EmptyState
          icon="trendingUp"
          title="Aún no hay progreso que mostrar"
          message="Cuando registres pesos verás aquí cómo suben con el tiempo."
        />
      </Screen>
    );
  }

  const safeIndex = Math.min(index, exercises.length - 1);
  const current = exercises[safeIndex];

  return (
    <Screen>
      <OverallProgressCard overview={overview} />

      <SectionHeader title={`Por máquina (${exercises.length})`} />
      <Card style={styles.sliderCard}>
        <ExerciseSliderControls
          name={current.name}
          index={safeIndex}
          total={exercises.length}
          onPrev={() => setIndex(Math.max(0, safeIndex - 1))}
          onNext={() => setIndex(Math.min(exercises.length - 1, safeIndex + 1))}
          onOpenSelect={() => setSelecting(true)}
        />
        <Carousel
          items={exercises}
          keyOf={(p) => p.id}
          index={safeIndex}
          onIndexChange={setIndex}
          renderItem={(p) => <ExerciseProgressSlide progress={p} />}
        />
      </Card>

      <Button
        title={showRecords ? 'Ocultar registros' : `Ver registros de ${current.name} (${current.points.length})`}
        icon={showRecords ? 'chevronDown' : 'chevronRight'}
        variant="ghost"
        small
        onPress={() => setShowRecords((s) => !s)}
      />
      {showRecords ? (
        <Card>
          <ProgressRecordList points={current.points} />
        </Card>
      ) : null}

      <OptionPickerSheet
        visible={selecting}
        title="Elegir máquina"
        options={exercises.map((p, i) => ({
          id: i,
          label: p.name,
          subtitle: `${p.points.length} ${p.points.length === 1 ? 'registro' : 'registros'}`,
        }))}
        onClose={() => setSelecting(false)}
        onPick={(option) => setIndex(option.id)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  sliderCard: { gap: 12 },
});
