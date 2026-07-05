import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import type { TimerMode } from '@/data/catalog';

export type PracticeTimer = {
  running: boolean;
  completed: boolean;
  elapsedSeconds: number;
  remainingSeconds: number;
  progress: number;
  start: () => void;
  pause: () => void;
  reset: () => void;
  finish: () => void;
};

type Options = {
  durationSeconds: number;
  mode: TimerMode;
  onComplete?: (elapsedSeconds: number) => void;
};

export function usePracticeTimer({ durationSeconds, mode, onComplete }: Options): PracticeTimer {
  const [running, setRunning] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const completedRef = useRef(false);

  useEffect(() => {
    const tag = 'tide-focus-practice';
    if (running) {
      activateKeepAwakeAsync(tag).catch(() => undefined);
      return () => {
        deactivateKeepAwake(tag);
      };
    }
    deactivateKeepAwake(tag);
    return undefined;
  }, [running]);

  useEffect(() => {
    if (!running) return undefined;
    const interval = setInterval(() => {
      setElapsedSeconds((value) => value + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [running]);

  useEffect(() => {
    if (mode === 'countup') return;
    if (durationSeconds <= 0) return;
    if (elapsedSeconds < durationSeconds) return;
    if (completedRef.current) return;
    completedRef.current = true;
    setRunning(false);
    setCompleted(true);
    onComplete?.(durationSeconds);
  }, [durationSeconds, elapsedSeconds, mode, onComplete]);

  const start = useCallback(() => {
    setCompleted(false);
    completedRef.current = false;
    setRunning(true);
  }, []);

  const pause = useCallback(() => {
    setRunning(false);
  }, []);

  const reset = useCallback(() => {
    setRunning(false);
    setCompleted(false);
    completedRef.current = false;
    setElapsedSeconds(0);
  }, []);

  const finish = useCallback(() => {
    const elapsed = mode === 'countup' ? elapsedSeconds : Math.min(elapsedSeconds || durationSeconds, durationSeconds);
    setRunning(false);
    setCompleted(true);
    completedRef.current = true;
    onComplete?.(Math.max(1, elapsed));
  }, [durationSeconds, elapsedSeconds, mode, onComplete]);

  const remainingSeconds = Math.max(0, mode === 'countup' ? 0 : durationSeconds - elapsedSeconds);
  const progress = useMemo(() => {
    if (mode === 'countup') return Math.min(1, elapsedSeconds / Math.max(1, 3600));
    return Math.min(1, elapsedSeconds / Math.max(1, durationSeconds));
  }, [durationSeconds, elapsedSeconds, mode]);

  return {
    running,
    completed,
    elapsedSeconds,
    remainingSeconds,
    progress,
    start,
    pause,
    reset,
    finish,
  };
}
