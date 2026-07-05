import { useMemo } from 'react';
import type { PracticeKind } from '@/data/catalog';
import { dayKey, isToday, startOfDay } from '@/utils/time';
import { useTide } from '@/state/AppState';

export function useStats() {
  const { state } = useTide();

  return useMemo(() => {
    const todayRecords = state.records.filter((record) => isToday(record.startedAt));
    const totalToday = (kind: PracticeKind) =>
      todayRecords
        .filter((record) => record.kind === kind && record.completed)
        .reduce((sum, record) => sum + record.durationSeconds, 0);

    const weekStart = startOfDay() - 6 * 24 * 3600 * 1000;
    const weekRecords = state.records.filter((record) => new Date(record.startedAt).getTime() >= weekStart);
    const weekBuckets = Array.from({ length: 7 }, (_, index) => {
      const date = new Date(weekStart + index * 24 * 3600 * 1000);
      const key = dayKey(date);
      const seconds = weekRecords
        .filter((record) => dayKey(new Date(record.startedAt)) === key && record.completed)
        .reduce((sum, record) => sum + record.durationSeconds, 0);
      return { key, label: `${date.getMonth() + 1}/${date.getDate()}`, seconds };
    });

    let streak = 0;
    for (let offset = 0; offset < 90; offset++) {
      const date = new Date(startOfDay() - offset * 24 * 3600 * 1000);
      const key = dayKey(date);
      const hasDay = state.records.some((record) => dayKey(new Date(record.startedAt)) === key && record.completed);
      if (!hasDay) break;
      streak += 1;
    }

    return {
      todayFocusSeconds: totalToday('focus'),
      todaySleepSeconds: totalToday('sleep'),
      todayMeditationSeconds: totalToday('meditation'),
      weekBuckets,
      streak,
      completedCount: state.records.filter((record) => record.completed).length,
      totalSeconds: state.records
        .filter((record) => record.completed)
        .reduce((sum, record) => sum + record.durationSeconds, 0),
    };
  }, [state.records]);
}

