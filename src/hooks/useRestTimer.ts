import { useAudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, Vibration } from 'react-native';

import { SETTING_KEYS } from '@/constants/settings';
import { remainingSeconds } from '@/lib/timer';
import { getRestTimerState, saveRestTimerState } from '@/services/restTimerStateService';
import { getNumberSetting, setSetting } from '@/services/settingsService';
import {
  cancelRestEnd,
  prepareTimerNotifications,
  scheduleRestEnd,
} from '@/services/timerNotificationService';

const ALARM = require('../../assets/sounds/timer-done.wav');

export type TimerStatus = 'idle' | 'running' | 'paused' | 'finished';

/**
 * Temporizador de descanso: cuenta con la hora de fin (sigue bien aunque la app
 * pase a segundo plano), avisa con vibración + sonido y deja programada una
 * notificación para cuando la pantalla está bloqueada. Recuerda el último tiempo.
 * Su estado se guarda en el celular: si sales de la pantalla y vuelves, sigue igual.
 */
export function useRestTimer() {
  const db = useSQLiteContext();
  const player = useAudioPlayer(ALARM);
  const [duration, setDurationState] = useState(90);
  const [status, setStatus] = useState<TimerStatus>('idle');
  const [remaining, setRemaining] = useState(90);
  const endAtRef = useRef<number | null>(null);
  const notificationRef = useRef<string | null>(null);

  useEffect(() => {
    (async () => {
      const seconds = await getNumberSetting(db, SETTING_KEYS.restSeconds);
      setDurationState(seconds);
      setRemaining(seconds);
      // Retoma el temporizador si se dejó corriendo o en pausa.
      const saved = await getRestTimerState(db);
      if (saved?.status === 'running') {
        if (saved.endAt > Date.now()) {
          endAtRef.current = saved.endAt;
          notificationRef.current = saved.notificationId;
          setRemaining(remainingSeconds(saved.endAt, Date.now()));
          setStatus('running');
        } else {
          await saveRestTimerState(db, null); // terminó mientras no estabas (ya avisó la notificación)
        }
      } else if (saved?.status === 'paused') {
        setRemaining(saved.remaining);
        setStatus('paused');
      }
    })().catch(() => {});
  }, [db]);

  const alarm = useCallback(() => {
    if (Platform.OS !== 'web') {
      Vibration.vibrate([0, 400, 200, 400, 200, 400]);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
    try {
      player.seekTo(0);
      player.play();
    } catch {
      // sin audio disponible
    }
  }, [player]);

  useEffect(() => {
    if (status !== 'running') return;
    const id = setInterval(() => {
      const left = remainingSeconds(endAtRef.current ?? 0, Date.now());
      setRemaining(left);
      if (left <= 0) {
        endAtRef.current = null;
        notificationRef.current = null;
        setStatus('finished');
        saveRestTimerState(db, null).catch(() => {});
        alarm();
      }
    }, 250);
    return () => clearInterval(id);
  }, [status, alarm, db]);

  const runFor = useCallback(
    async (seconds: number) => {
      const endAt = Date.now() + seconds * 1000;
      endAtRef.current = endAt;
      setRemaining(seconds);
      setStatus('running');
      await cancelRestEnd(notificationRef.current);
      await prepareTimerNotifications();
      notificationRef.current = await scheduleRestEnd(seconds);
      await saveRestTimerState(db, { status: 'running', endAt, notificationId: notificationRef.current });
    },
    [db],
  );

  const start = useCallback(() => {
    if (duration <= 0) return;
    setSetting(db, SETTING_KEYS.restSeconds, duration).catch(() => {});
    runFor(duration).catch(() => {});
  }, [db, duration, runFor]);

  const pause = useCallback(() => {
    const left = remainingSeconds(endAtRef.current ?? 0, Date.now());
    setRemaining(left);
    endAtRef.current = null;
    setStatus('paused');
    cancelRestEnd(notificationRef.current);
    notificationRef.current = null;
    saveRestTimerState(db, { status: 'paused', remaining: left }).catch(() => {});
  }, [db]);

  const resume = useCallback(() => {
    runFor(remaining).catch(() => {});
  }, [remaining, runFor]);

  const reset = useCallback(() => {
    endAtRef.current = null;
    cancelRestEnd(notificationRef.current);
    notificationRef.current = null;
    setRemaining(duration);
    setStatus('idle');
    saveRestTimerState(db, null).catch(() => {});
  }, [db, duration]);

  const setDuration = useCallback((seconds: number) => {
    setDurationState(seconds);
    setRemaining(seconds);
  }, []);

  // Al salir de la pantalla NO se cancela: el aviso llega igual y al volver sigue contando.

  return { duration, remaining, status, start, pause, resume, reset, setDuration };
}
