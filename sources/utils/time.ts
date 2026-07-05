import type { PracticeKind } from '@/data/catalog';

export function formatDuration(seconds: number) {
  const safe = Math.max(0, Math.floor(seconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hours > 0) return `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  return `${minutes}:${String(secs).padStart(2, '0')}`;
}

export function formatMinutes(totalSeconds: number) {
  const minutes = Math.round(totalSeconds / 60);
  if (minutes < 60) return `${minutes} 分钟`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} 小时` : `${h} 小时 ${m} 分钟`;
}

export function startOfDay(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
}

export function isToday(iso: string) {
  const t = new Date(iso).getTime();
  const start = startOfDay();
  return t >= start && t < start + 24 * 3600 * 1000;
}

export function dayKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function kindLabel(kind: PracticeKind) {
  if (kind === 'focus') return '专注';
  if (kind === 'sleep') return '睡眠';
  return '冥想';
}

