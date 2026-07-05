import * as Notifications from 'expo-notifications';
import * as Updates from 'expo-updates';
import React, { memo, useMemo, useState } from 'react';
import { Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { sceneById } from '@/data/catalog';
import { useStats } from '@/hooks/useStats';
import { useTide } from '@/state/AppState';
import { formatMinutes, kindLabel } from '@/utils/time';
import {
  ActionButton,
  DarkShelfScreen,
  GlassPanel,
  MetricCard,
  SectionHeader,
  SoftIcon,
  experienceColors,
} from '@/components/experience';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

function StatsScreen() {
  const { state, dispatch } = useTide();
  const stats = useStats();
  const [status, setStatus] = useState('');
  const maxWeek = Math.max(1, ...stats.weekBuckets.map((bucket) => bucket.seconds));
  const recentRecords = useMemo(() => state.records.slice(0, 18), [state.records]);

  async function toggleReminder() {
    const next = !state.preferences.reminderEnabled;
    dispatch({ type: 'setPreference', key: 'reminderEnabled', value: next });
    if (!next) {
      await Notifications.cancelAllScheduledNotificationsAsync().catch(() => undefined);
      setStatus('已关闭睡前提醒');
      return;
    }
    const permission = await Notifications.requestPermissionsAsync();
    if (!permission.granted) {
      dispatch({ type: 'setPreference', key: 'reminderEnabled', value: false });
      setStatus('通知权限未开启，无法设置提醒');
      return;
    }
    await Notifications.cancelAllScheduledNotificationsAsync().catch(() => undefined);
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '该收束了',
        body: '打开潮汐专注，进入睡前流程或播放夜间声音。',
      },
      trigger: {
        hour: state.preferences.bedtimeHour,
        minute: state.preferences.bedtimeMinute,
        repeats: true,
      } as any,
    });
    setStatus('已设置每日睡前提醒');
  }

  async function checkOta() {
    try {
      if (!Updates.isEnabled) {
        setStatus('当前构建未启用 OTA');
        return;
      }
      setStatus('正在检查 OTA...');
      const result = await Updates.checkForUpdateAsync();
      if (!result.isAvailable) {
        setStatus('已是最新版本');
        return;
      }
      setStatus('发现更新，正在下载...');
      await Updates.fetchUpdateAsync();
      setStatus('更新已下载，点击重载生效');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'OTA 检查失败');
    }
  }

  async function exportData() {
    const payload = JSON.stringify({
      exportedAt: new Date().toISOString(),
      preferences: state.preferences,
      records: state.records,
    }, null, 2);
    await Share.share({ title: '潮汐专注数据导出', message: payload });
  }

  return (
    <DarkShelfScreen contentStyle={styles.content}>
      <View style={styles.header}>
        <Text style={styles.kicker}>SYSTEM</Text>
        <Text style={styles.title}>统计与设置</Text>
        <Text style={styles.subtitle}>目标、提醒、OTA、历史记录和本地数据都在这里。</Text>
      </View>

      <View style={styles.statRow}>
        <MetricCard label="完成次数" value={`${stats.completedCount}`} icon="check" />
        <MetricCard label="连续天数" value={`${stats.streak}`} icon="zap" />
        <MetricCard label="累计时间" value={formatMinutes(stats.totalSeconds)} icon="clock" />
      </View>

      <GlassPanel style={styles.panel}>
        <Text style={styles.panelTitle}>最近 7 天</Text>
        <View style={styles.chart}>
          {stats.weekBuckets.map((bucket) => (
            <View key={bucket.key} style={styles.barWrap}>
              <View style={styles.barTrack}>
                <View style={[styles.barFill, { height: `${Math.max(6, (bucket.seconds / maxWeek) * 100)}%` }]} />
              </View>
              <Text style={styles.barLabel}>{bucket.label}</Text>
            </View>
          ))}
        </View>
      </GlassPanel>

      <View style={styles.block}>
        <SectionHeader title="目标设置" />
        <GlassPanel style={styles.settingStack}>
          <SettingStepper
            label="每日专注目标"
            value={`${state.preferences.dailyFocusGoalMinutes} 分钟`}
            onMinus={() => dispatch({
              type: 'setPreference',
              key: 'dailyFocusGoalMinutes',
              value: Math.max(30, state.preferences.dailyFocusGoalMinutes - 15),
            })}
            onPlus={() => dispatch({
              type: 'setPreference',
              key: 'dailyFocusGoalMinutes',
              value: Math.min(480, state.preferences.dailyFocusGoalMinutes + 15),
            })}
          />
          <SettingStepper
            label="每日冥想目标"
            value={`${state.preferences.dailyMeditationGoalMinutes} 分钟`}
            onMinus={() => dispatch({
              type: 'setPreference',
              key: 'dailyMeditationGoalMinutes',
              value: Math.max(5, state.preferences.dailyMeditationGoalMinutes - 5),
            })}
            onPlus={() => dispatch({
              type: 'setPreference',
              key: 'dailyMeditationGoalMinutes',
              value: Math.min(90, state.preferences.dailyMeditationGoalMinutes + 5),
            })}
          />
          <SettingStepper
            label="睡前提醒时间"
            value={`${String(state.preferences.bedtimeHour).padStart(2, '0')}:${String(state.preferences.bedtimeMinute).padStart(2, '0')}`}
            onMinus={() => dispatch({ type: 'setPreference', key: 'bedtimeHour', value: (state.preferences.bedtimeHour + 23) % 24 })}
            onPlus={() => dispatch({ type: 'setPreference', key: 'bedtimeHour', value: (state.preferences.bedtimeHour + 1) % 24 })}
          />
          <ActionButton
            label={state.preferences.reminderEnabled ? '关闭每日提醒' : '开启每日提醒'}
            icon={state.preferences.reminderEnabled ? 'bell-off' : 'bell'}
            tone={state.preferences.reminderEnabled ? 'quiet' : 'primary'}
            onPress={toggleReminder}
          />
        </GlassPanel>
      </View>

      <View style={styles.block}>
        <SectionHeader title="OTA 与版本" />
        <GlassPanel style={styles.settingStack}>
          <InfoRow label="runtimeVersion" value={Updates.runtimeVersion || 'unknown'} />
          <InfoRow label="updateId" value={Updates.updateId || 'embedded'} />
          <InfoRow label="channel" value={(Updates.channel || 'embedded') as string} />
          <ActionButton label="检查热更新" icon="download-cloud" onPress={checkOta} />
          <ActionButton label="重载已下载更新" icon="refresh-cw" tone="quiet" onPress={() => Updates.reloadAsync()} />
          {status ? <Text style={styles.statusText}>{status}</Text> : null}
        </GlassPanel>
      </View>

      <View style={styles.block}>
        <SectionHeader title="历史记录" action="导出" onActionPress={exportData} />
        <View style={styles.recordList}>
          {recentRecords.length === 0 ? (
            <GlassPanel>
              <Text style={styles.emptyTitle}>还没有记录</Text>
              <Text style={styles.emptyText}>完成一次专注、睡眠或冥想后，这里会出现历史记录。</Text>
            </GlassPanel>
          ) : recentRecords.map((record) => (
            <View key={record.id} style={styles.recordCard}>
              <View style={styles.recordIcon}>
                <SoftIcon name={record.kind === 'focus' ? 'clock' : record.kind === 'sleep' ? 'moon' : 'feather'} size={18} />
              </View>
              <View style={styles.recordBody}>
                <Text style={styles.recordTitle}>{kindLabel(record.kind)} · {record.title}</Text>
                <Text style={styles.recordMeta}>
                  {formatMinutes(record.durationSeconds)} · {sceneById(record.sceneId).title} · {new Date(record.startedAt).toLocaleString()}
                </Text>
                {record.note ? <Text style={styles.recordNote}>{record.note}</Text> : null}
              </View>
              <Pressable accessibilityRole="button" style={styles.deleteButton} onPress={() => dispatch({ type: 'deleteRecord', id: record.id })}>
                <SoftIcon name="trash-2" size={18} color="#F0A090" />
              </Pressable>
            </View>
          ))}
        </View>
      </View>

      <GlassPanel style={styles.settingStack}>
        <Text style={styles.panelTitle}>危险操作</Text>
        <Text style={styles.muted}>只会清空本机潮汐专注数据，不会影响 OTA、GitHub 或其他服务。</Text>
        <ActionButton label="重置本机数据" icon="alert-triangle" tone="danger" onPress={() => dispatch({ type: 'resetData' })} />
      </GlassPanel>
    </DarkShelfScreen>
  );
}

function SettingStepper({
  label,
  value,
  onMinus,
  onPlus,
}: {
  label: string;
  value: string;
  onMinus: () => void;
  onPlus: () => void;
}) {
  return (
    <View style={styles.stepperRow}>
      <View style={styles.stepperText}>
        <Text style={styles.stepperLabel}>{label}</Text>
        <Text style={styles.stepperValue}>{value}</Text>
      </View>
      <View style={styles.stepperButtons}>
        <Pressable accessibilityRole="button" style={styles.smallButton} onPress={onMinus}>
          <SoftIcon name="minus" size={18} />
        </Pressable>
        <Pressable accessibilityRole="button" style={styles.smallButton} onPress={onPlus}>
          <SoftIcon name="plus" size={18} />
        </Pressable>
      </View>
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue} numberOfLines={1}>{value}</Text>
    </View>
  );
}

export default memo(StatsScreen);

const styles = StyleSheet.create({
  content: {
    gap: 20,
  },
  header: {
    gap: 8,
  },
  kicker: {
    color: experienceColors.sea,
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0,
  },
  title: {
    color: experienceColors.ink,
    fontSize: 42,
    lineHeight: 48,
    fontWeight: '900',
  },
  subtitle: {
    color: experienceColors.muted,
    fontSize: 16,
    lineHeight: 24,
    fontWeight: '700',
  },
  statRow: {
    flexDirection: 'row',
    gap: 10,
  },
  panel: {
    gap: 14,
  },
  panelTitle: {
    color: experienceColors.ink,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '900',
  },
  chart: {
    height: 150,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
  },
  barWrap: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  barTrack: {
    flex: 1,
    width: '100%',
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.10)',
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  barFill: {
    width: '100%',
    backgroundColor: experienceColors.active,
    borderRadius: 999,
  },
  barLabel: {
    color: experienceColors.faint,
    fontSize: 11,
    fontWeight: '800',
  },
  block: {
    gap: 12,
  },
  settingStack: {
    gap: 14,
  },
  stepperRow: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
  },
  stepperText: {
    flex: 1,
    gap: 5,
  },
  stepperLabel: {
    color: experienceColors.faint,
    fontSize: 13,
    fontWeight: '800',
  },
  stepperValue: {
    color: experienceColors.ink,
    fontSize: 22,
    lineHeight: 27,
    fontWeight: '900',
  },
  stepperButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  smallButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: experienceColors.lineSoft,
  },
  infoRow: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  infoLabel: {
    color: experienceColors.faint,
    fontSize: 13,
    fontWeight: '800',
  },
  infoValue: {
    flex: 1,
    textAlign: 'right',
    color: experienceColors.ink,
    fontSize: 13,
    fontWeight: '800',
  },
  statusText: {
    color: experienceColors.sea,
    lineHeight: 20,
    fontWeight: '800',
  },
  recordList: {
    gap: 10,
  },
  recordCard: {
    minHeight: 82,
    borderRadius: 24,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(8,13,15,0.58)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: experienceColors.lineSoft,
  },
  recordIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  recordBody: {
    flex: 1,
    gap: 4,
  },
  recordTitle: {
    color: experienceColors.ink,
    fontSize: 15,
    fontWeight: '900',
  },
  recordMeta: {
    color: experienceColors.faint,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '700',
  },
  recordNote: {
    color: experienceColors.sea,
    fontSize: 12,
    fontWeight: '800',
  },
  deleteButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    color: experienceColors.ink,
    fontWeight: '900',
    fontSize: 17,
  },
  emptyText: {
    marginTop: 6,
    color: experienceColors.muted,
    lineHeight: 20,
    fontWeight: '700',
  },
  muted: {
    color: experienceColors.muted,
    lineHeight: 20,
    fontWeight: '700',
  },
});
