import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import * as Updates from 'expo-updates';
import React, { memo, useMemo, useState } from 'react';
import { Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { sceneById } from '@/data/catalog';
import { useStats } from '@/hooks/useStats';
import { useTide } from '@/state/AppState';
import { formatMinutes, kindLabel } from '@/utils/time';
import { Card, PageHeader, PrimaryButton, Screen, SectionTitle, StatTile, Stepper, colors } from '@/components/ui';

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
    <Screen>
      <PageHeader
        eyebrow="Stats"
        title="统计与设置"
        subtitle="这里管理目标、提醒、OTA、历史记录和本地数据。"
      />

      <View style={styles.statRow}>
        <StatTile label="完成次数" value={`${stats.completedCount}`} icon="checkmark-circle" />
        <StatTile label="连续天数" value={`${stats.streak}`} icon="flame" />
        <StatTile label="累计时间" value={formatMinutes(stats.totalSeconds)} icon="hourglass" />
      </View>

      <Card>
        <Text style={styles.cardTitle}>最近 7 天</Text>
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
      </Card>

      <SectionTitle title="目标设置" />
      <Card style={styles.settingStack}>
        <Stepper
          label="每日专注目标"
          value={state.preferences.dailyFocusGoalMinutes}
          unit="分钟"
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
        <Stepper
          label="每日冥想目标"
          value={state.preferences.dailyMeditationGoalMinutes}
          unit="分钟"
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
        <Stepper
          label="睡前提醒时间"
          value={`${String(state.preferences.bedtimeHour).padStart(2, '0')}:${String(state.preferences.bedtimeMinute).padStart(2, '0')}`}
          onMinus={() => dispatch({
            type: 'setPreference',
            key: 'bedtimeHour',
            value: (state.preferences.bedtimeHour + 23) % 24,
          })}
          onPlus={() => dispatch({
            type: 'setPreference',
            key: 'bedtimeHour',
            value: (state.preferences.bedtimeHour + 1) % 24,
          })}
        />
        <PrimaryButton
          label={state.preferences.reminderEnabled ? '关闭每日提醒' : '开启每日提醒'}
          icon={state.preferences.reminderEnabled ? 'notifications-off' : 'notifications'}
          tone={state.preferences.reminderEnabled ? 'ghost' : 'primary'}
          onPress={toggleReminder}
        />
      </Card>

      <SectionTitle title="OTA 与版本" />
      <Card style={styles.settingStack}>
        <InfoRow label="runtimeVersion" value={Updates.runtimeVersion || 'unknown'} />
        <InfoRow label="updateId" value={Updates.updateId || 'embedded'} />
        <InfoRow label="channel" value={(Updates.channel || 'embedded') as string} />
        <PrimaryButton label="检查热更新" icon="cloud-download" onPress={checkOta} />
        <PrimaryButton label="重载已下载更新" icon="reload" tone="ghost" onPress={() => Updates.reloadAsync()} />
        {status ? <Text style={styles.statusText}>{status}</Text> : null}
      </Card>

      <SectionTitle title="历史记录" action={<PrimaryButton label="导出" icon="share" tone="light" onPress={exportData} />} />
      <View style={styles.recordList}>
        {recentRecords.length === 0 ? (
          <Card>
            <Text style={styles.emptyTitle}>还没有记录</Text>
            <Text style={styles.emptyText}>完成一次专注、睡眠或冥想后，这里会出现历史记录。</Text>
          </Card>
        ) : recentRecords.map((record) => (
          <Card key={record.id} style={styles.recordCard}>
            <View style={styles.recordIcon}>
              <Ionicons
                name={record.kind === 'focus' ? 'timer' : record.kind === 'sleep' ? 'moon' : 'leaf'}
                size={18}
                color={colors.primary}
              />
            </View>
            <View style={styles.recordBody}>
              <Text style={styles.recordTitle}>{kindLabel(record.kind)} · {record.title}</Text>
              <Text style={styles.recordMeta}>
                {formatMinutes(record.durationSeconds)} · {sceneById(record.sceneId).title} · {new Date(record.startedAt).toLocaleString()}
              </Text>
              {record.note ? <Text style={styles.recordNote}>{record.note}</Text> : null}
            </View>
            <Pressable style={styles.deleteButton} onPress={() => dispatch({ type: 'deleteRecord', id: record.id })}>
              <Ionicons name="trash-outline" size={18} color={colors.danger} />
            </Pressable>
          </Card>
        ))}
      </View>

      <Card style={styles.settingStack}>
        <Text style={styles.cardTitle}>危险操作</Text>
        <Text style={styles.muted}>只会清空本机潮汐专注数据，不会影响 OTA、GitHub 或其他服务。</Text>
        <PrimaryButton label="重置本机数据" icon="warning" tone="danger" onPress={() => dispatch({ type: 'resetData' })} />
      </Card>
    </Screen>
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
  statRow: {
    flexDirection: 'row',
    gap: 10,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: colors.ink,
    marginBottom: 12,
  },
  chart: {
    height: 160,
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
    borderRadius: 8,
    backgroundColor: '#E5EFF5',
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  barFill: {
    width: '100%',
    backgroundColor: colors.primary,
    borderRadius: 8,
  },
  barLabel: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '800',
  },
  settingStack: {
    gap: 16,
  },
  statusText: {
    color: colors.primary,
    fontWeight: '800',
    lineHeight: 20,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  infoLabel: {
    color: colors.muted,
    fontWeight: '800',
  },
  infoValue: {
    flex: 1,
    textAlign: 'right',
    color: colors.ink,
    fontWeight: '800',
  },
  recordList: {
    gap: 10,
  },
  recordCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  recordIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#E6F3F4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordBody: {
    flex: 1,
    gap: 3,
  },
  recordTitle: {
    color: colors.ink,
    fontWeight: '900',
  },
  recordMeta: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
  },
  recordNote: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '800',
  },
  deleteButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyTitle: {
    color: colors.ink,
    fontWeight: '900',
    fontSize: 17,
  },
  emptyText: {
    marginTop: 6,
    color: colors.muted,
    lineHeight: 20,
  },
  muted: {
    color: colors.muted,
    lineHeight: 20,
  },
});

