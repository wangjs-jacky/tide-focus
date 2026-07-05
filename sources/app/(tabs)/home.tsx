import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { memo, useMemo } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { sceneImages } from '@/data/assets';
import { dailyRituals, focusTemplates, scenes, sceneById } from '@/data/catalog';
import { useStats } from '@/hooks/useStats';
import { useTide } from '@/state/AppState';
import { formatMinutes } from '@/utils/time';
import { Card, Chip, PageHeader, PrimaryButton, ProgressRing, Screen, SectionTitle, StatTile, colors } from '@/components/ui';

function HomeScreen() {
  const { state, dispatch } = useTide();
  const stats = useStats();
  const scene = sceneById(state.preferences.selectedSceneId);
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 6) return '夜深了，保持轻声';
    if (hour < 11) return '早上好，先稳定节奏';
    if (hour < 18) return '下午好，给注意力一个边界';
    return '晚上好，把今天慢慢收束';
  }, []);
  const ritual = dailyRituals[new Date().getDate() % dailyRituals.length];
  const focusGoalSeconds = state.preferences.dailyFocusGoalMinutes * 60;

  return (
    <Screen>
      <PageHeader
        eyebrow="Tide Focus"
        title={greeting}
        subtitle="完整的专注、睡眠、冥想和声音空间已经准备好。"
        right={
          <Pressable
            style={styles.audioToggle}
            onPress={() => dispatch({ type: 'setAudioEnabled', enabled: !state.audio.enabled })}
          >
            <Ionicons name={state.audio.enabled ? 'volume-high' : 'volume-mute'} size={22} color="#FFFFFF" />
          </Pressable>
        }
      />

      <View style={styles.hero}>
        <Image source={sceneImages[scene.id]} style={styles.heroImage} resizeMode="cover" />
        <View style={styles.heroShade} />
        <View style={styles.heroContent}>
          <Text style={styles.heroSmall}>当前声音场景</Text>
          <Text style={styles.heroTitle}>{scene.title}</Text>
          <Text style={styles.heroText}>{scene.subtitle}</Text>
          <View style={styles.heroActions}>
            <PrimaryButton
              label={state.audio.enabled ? '暂停环境声' : '播放环境声'}
              icon={state.audio.enabled ? 'pause' : 'play'}
              onPress={() => dispatch({ type: 'setAudioEnabled', enabled: !state.audio.enabled })}
            />
            <PrimaryButton label="换场景" icon="shuffle" tone="light" onPress={() => router.push('/sounds')} />
          </View>
        </View>
      </View>

      <View style={styles.statRow}>
        <StatTile label="今日专注" value={formatMinutes(stats.todayFocusSeconds)} icon="timer" />
        <StatTile label="连续完成" value={`${stats.streak} 天`} icon="flame" />
        <StatTile label="总练习" value={formatMinutes(stats.totalSeconds)} icon="stats-chart" />
      </View>

      <Card style={styles.goalCard}>
        <ProgressRing
          progress={stats.todayFocusSeconds / Math.max(1, focusGoalSeconds)}
          label={`目标 ${state.preferences.dailyFocusGoalMinutes} 分钟`}
          value={formatMinutes(stats.todayFocusSeconds)}
          size={188}
        />
        <View style={styles.goalCopy}>
          <Text style={styles.cardTitle}>今日建议</Text>
          <Text style={styles.bodyText}>{ritual}</Text>
          <View style={styles.quickChips}>
            {focusTemplates.slice(0, 3).map((item) => (
              <Chip
                key={item.id}
                label={`${item.title} · ${item.minutes || '开放'}${item.minutes ? 'm' : ''}`}
                onPress={() => {
                  dispatch({ type: 'setSelectedScene', sceneId: item.sceneId, layers: sceneById(item.sceneId).layers });
                  router.push('/focus');
                }}
              />
            ))}
          </View>
        </View>
      </Card>

      <SectionTitle title="推荐场景" />
      <View style={styles.sceneGrid}>
        {scenes.slice(0, 4).map((item) => (
          <Pressable
            key={item.id}
            style={styles.sceneCard}
            onPress={() => {
              dispatch({ type: 'setSelectedScene', sceneId: item.id, layers: item.layers });
              dispatch({ type: 'setAudioEnabled', enabled: true });
            }}
          >
            <Image source={sceneImages[item.id]} style={styles.sceneImage} resizeMode="cover" />
            <View style={styles.sceneOverlay} />
            <Text style={styles.sceneTitle}>{item.title}</Text>
            <Text style={styles.sceneTone}>{item.tone}</Text>
          </Pressable>
        ))}
      </View>

      <Card>
        <View style={styles.planRow}>
          <Ionicons name="calendar" size={22} color={colors.primary} />
          <View style={styles.planText}>
            <Text style={styles.cardTitle}>今晚睡前计划</Text>
            <Text style={styles.bodyText}>
              {String(state.preferences.bedtimeHour).padStart(2, '0')}:
              {String(state.preferences.bedtimeMinute).padStart(2, '0')} 开始收束，默认播放夜空或雨声。
            </Text>
          </View>
        </View>
        <PrimaryButton label="进入睡眠流程" icon="moon" tone="ghost" onPress={() => router.push('/sleep')} />
      </Card>
    </Screen>
  );
}

export default memo(HomeScreen);

const styles = StyleSheet.create({
  audioToggle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hero: {
    height: 260,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: colors.primaryDark,
  },
  heroImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  heroShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(5,22,36,0.38)',
  },
  heroContent: {
    flex: 1,
    padding: 18,
    justifyContent: 'flex-end',
    gap: 8,
  },
  heroSmall: {
    color: 'rgba(255,255,255,0.78)',
    fontWeight: '800',
  },
  heroTitle: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 38,
  },
  heroText: {
    color: 'rgba(255,255,255,0.86)',
    fontWeight: '600',
  },
  heroActions: {
    marginTop: 12,
    gap: 10,
  },
  statRow: {
    flexDirection: 'row',
    gap: 10,
  },
  goalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },
  goalCopy: {
    flex: 1,
    gap: 10,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: colors.ink,
  },
  bodyText: {
    color: colors.muted,
    lineHeight: 21,
  },
  quickChips: {
    gap: 8,
  },
  sceneGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  sceneCard: {
    width: '48.5%',
    height: 132,
    borderRadius: 8,
    overflow: 'hidden',
    justifyContent: 'flex-end',
    padding: 12,
    backgroundColor: colors.primaryDark,
  },
  sceneImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  sceneOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.26)',
  },
  sceneTitle: {
    color: '#FFFFFF',
    fontWeight: '900',
    fontSize: 18,
  },
  sceneTone: {
    color: 'rgba(255,255,255,0.80)',
    marginTop: 3,
    fontWeight: '700',
  },
  planRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 14,
  },
  planText: {
    flex: 1,
    gap: 5,
  },
});

