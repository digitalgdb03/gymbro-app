import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Icon } from '@/components/ui/Icon';
import { formatSeconds, splitSeconds } from '@/lib/timer';
import { useRestTimer } from '@/hooks/useRestTimer';
import { useTheme } from '@/hooks/useTheme';

import { WheelPicker } from './WheelPicker';

const MINUTES = Array.from({ length: 31 }, (_, i) => i);
const SECONDS = Array.from({ length: 60 }, (_, i) => i);

/** Temporizador de descanso dentro de la sesión. */
export function RestTimerCard() {
  const theme = useTheme();
  const timer = useRestTimer();
  const [open, setOpen] = useState(false);
  const { minutes, seconds } = splitSeconds(timer.duration);
  const active = timer.status === 'running' || timer.status === 'paused';

  return (
    <Card highlighted={active || timer.status === 'finished'} style={styles.card}>
      <Pressable style={styles.header} onPress={() => setOpen((o) => !o)} accessibilityRole="button">
        <Icon name="timer" color={theme.primary} size={22} />
        <AppText variant="subtitle" style={styles.flex}>
          Descanso
        </AppText>
        <AppText variant="title" tone={timer.status === 'finished' ? 'success' : active ? 'primary' : 'default'}>
          {timer.status === 'finished' ? '¡Listo!' : formatSeconds(active ? timer.remaining : timer.duration)}
        </AppText>
        <Icon name={open ? 'chevronDown' : 'chevronRight'} color={theme.textMuted} size={20} />
      </Pressable>

      {open && timer.status === 'idle' ? (
        <View style={styles.wheels}>
          <WheelPicker label="min" values={MINUTES} value={minutes} onChange={(m) => timer.setDuration(m * 60 + seconds)} />
          <AppText variant="title">:</AppText>
          <WheelPicker label="seg" values={SECONDS} value={seconds} onChange={(s) => timer.setDuration(minutes * 60 + s)} />
        </View>
      ) : null}

      {open && active ? (
        <AppText variant="display" tone="primary" style={styles.big}>
          {formatSeconds(timer.remaining)}
        </AppText>
      ) : null}

      <View style={styles.actions}>
        {timer.status === 'idle' || timer.status === 'finished' ? (
          <Button
            title={timer.status === 'finished' ? 'Otra vez' : 'Iniciar'}
            icon="play"
            small
            onPress={timer.status === 'finished' ? () => { timer.reset(); timer.start(); } : timer.start}
            style={styles.flex}
          />
        ) : null}
        {timer.status === 'running' ? (
          <Button title="Pausar" icon="pause" small variant="secondary" onPress={timer.pause} style={styles.flex} />
        ) : null}
        {timer.status === 'paused' ? (
          <Button title="Seguir" icon="play" small onPress={timer.resume} style={styles.flex} />
        ) : null}
        {timer.status !== 'idle' ? (
          <Button title="Reiniciar" icon="reset" small variant="secondary" onPress={timer.reset} style={styles.flex} />
        ) : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: 12 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  flex: { flex: 1 },
  wheels: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12 },
  big: { textAlign: 'center', fontSize: 52 },
  actions: { flexDirection: 'row', gap: 8 },
});
