import * as Haptics from 'expo-haptics';
import { useLocalSearchParams } from 'expo-router';
import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { sceneImages } from '@/data/assets';
import { focusTemplates, sceneById, type FocusTemplate, type TimerMode } from '@/data/catalog';
import { usePracticeTimer } from '@/hooks/usePracticeTimer';
import { useTide } from '@/state/AppState';
import { formatDuration } from '@/utils/time';
import { Card, Chip, PageHeader, PrimaryButton, ProgressRing, SceneHero, Screen, SectionTitle, Stepper, colors } from '@/components/ui';

function FocusScreen() {
  const { state, dispatch, addRecord } = useTide();
  const params = useLocalSearchParams<{ template?: string; seed?: string }>();
  const requestedTemplateId = typeof params.template === 'string' ? params.template : undefined;
  const requestedSeed = typeof params.seed === 'string' ? params.seed : undefined;
  const appliedQuickEntryRef = useRef<string | undefined>(requestedSeed);
  const [template, setTemplate] = useState<FocusTemplate>(() => (
    focusTemplates.find((item) => item.id === requestedTemplateId) || focusTemplates[0]
  ));
  const [minutes, setMinutes] = useState(template.minutes || 30);
  const [mode, setMode] = useState<TimerMode>(template.mode);
  const [intent, setIntent] = useState('只完成当前这一件事');
  const recordedRef = useRef(false);

  const scene = sceneById(state.preferences.selectedSceneId);
  const durationSeconds = mode === 'countup' ? 0 : minutes * 60;

  const commitRecord = useCallback((elapsedSeconds: number) => {
    if (recordedRef.current) return;
    recordedRef.current = true;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    addRecord({
      kind: 'focus',
      title: mode === 'pomodoro' ? '番茄专注' : template.title,
      sceneId: scene.id,
      durationSeconds: Math.max(60, elapsedSeconds),
      completed: true,
      note: intent,
    });
  }, [addRecord, intent, mode, scene.id, template.title]);

  const timer = usePracticeTimer({
    durationSeconds,
    mode,
    onComplete: commitRecord,
  });

  useEffect(() => {
    if (!requestedSeed || appliedQuickEntryRef.current === requestedSeed) return;
    if (!requestedTemplateId) return;
    const nextTemplate = focusTemplates.find((item) => item.id === requestedTemplateId);
    if (!nextTemplate) return;
    appliedQuickEntryRef.current = requestedSeed;
    setTemplate(nextTemplate);
    setMode(nextTemplate.mode);
    setMinutes(nextTemplate.minutes || 30);
    recordedRef.current = false;
    timer.reset();
  }, [requestedTemplateId, requestedSeed]);

  const displayTime = mode === 'countup'
    ? formatDuration(timer.elapsedSeconds)
    : formatDuration(timer.remainingSeconds || durationSeconds);

  const helper = useMemo(() => {
    if (timer.running) return '专注中，环境声会持续播放。';
    if (timer.completed) return '已完成，本轮已经写入统计。';
    if (mode === 'pomodoro') return '番茄模式会记录本轮 25 分钟专注。';
    if (mode === 'countup') return '正计时适合开放式沉浸。';
    return '开始后保持当前 App 或锁屏听声音。';
  }, [mode, timer.completed, timer.running]);

  return (
    <Screen>
      <PageHeader
        eyebrow="Focus"
        title="专注模式"
        subtitle="从场景、时长、意图到记录闭环，完整复刻潮汐类专注工作流。"
      />

      <SceneHero image={sceneImages[scene.id]} title={scene.title} subtitle={scene.subtitle} palette={scene.palette}>
        <View style={styles.modeRow}>
          <Chip label="倒计时" active={mode === 'countdown'} onPress={() => setMode('countdown')} />
          <Chip label="正计时" active={mode === 'countup'} onPress={() => setMode('countup')} />
          <Chip label="番茄钟" active={mode === 'pomodoro'} onPress={() => { setMode('pomodoro'); setMinutes(25); }} />
        </View>
      </SceneHero>

      <Card style={styles.timerCard}>
        <ProgressRing progress={mode === 'countup' ? timer.progress : timer.progress} value={displayTime} label={helper} size={230} />
        <View style={styles.controls}>
          {!timer.running ? (
            <PrimaryButton
              label={timer.elapsedSeconds > 0 ? '继续' : '开始专注'}
              icon="play"
              onPress={() => {
                recordedRef.current = false;
                dispatch({ type: 'setAudioEnabled', enabled: true });
                timer.start();
              }}
            />
          ) : (
            <PrimaryButton label="暂停" icon="pause" tone="ghost" onPress={timer.pause} />
          )}
          <View style={styles.controlRow}>
            <PrimaryButton label="完成并记录" icon="checkmark" tone="light" onPress={timer.finish} disabled={timer.elapsedSeconds < 30} />
            <PrimaryButton
              label="重置"
              icon="refresh"
              tone="ghost"
              onPress={() => {
                recordedRef.current = false;
                timer.reset();
              }}
            />
          </View>
        </View>
      </Card>

      <Card>
        <Stepper
          label="专注时长"
          value={mode === 'countup' ? '开放' : minutes}
          unit={mode === 'countup' ? undefined : '分钟'}
          onMinus={() => setMinutes((value) => Math.max(5, value - 5))}
          onPlus={() => setMinutes((value) => Math.min(180, value + 5))}
        />
      </Card>

      <Card>
        <Text style={styles.cardTitle}>本轮意图</Text>
        <View style={styles.intentList}>
          {['只完成当前这一件事', '关闭聊天与短视频', '先完成最难的 20 分钟', '写完再评价质量'].map((item) => (
            <Pressable key={item} style={[styles.intentItem, intent === item && styles.intentItemActive]} onPress={() => setIntent(item)}>
              <Text style={[styles.intentText, intent === item && styles.intentTextActive]}>{item}</Text>
            </Pressable>
          ))}
        </View>
      </Card>

      <SectionTitle title="专注模板" />
      <View style={styles.templateList}>
        {focusTemplates.map((item) => (
          <Pressable
            key={item.id}
            style={[styles.templateCard, item.id === template.id && styles.templateActive]}
            onPress={() => {
              setTemplate(item);
              setMode(item.mode);
              setMinutes(item.minutes || 30);
              recordedRef.current = false;
              timer.reset();
              const nextScene = sceneById(item.sceneId);
              dispatch({ type: 'setSelectedScene', sceneId: item.sceneId, layers: nextScene.layers });
            }}
          >
            <Text style={[styles.templateTitle, item.id === template.id && styles.templateTitleActive]}>{item.title}</Text>
            <Text style={[styles.templateMeta, item.id === template.id && styles.templateMetaActive]}>
              {item.mode === 'countup' ? '开放时长' : `${item.minutes} 分钟`} · {sceneById(item.sceneId).title}
            </Text>
            <Text style={[styles.templateDesc, item.id === template.id && styles.templateMetaActive]}>{item.description}</Text>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

export default memo(FocusScreen);

const styles = StyleSheet.create({
  modeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timerCard: {
    alignItems: 'center',
    gap: 18,
  },
  controls: {
    width: '100%',
    gap: 10,
  },
  controlRow: {
    flexDirection: 'row',
    gap: 10,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: colors.ink,
    marginBottom: 12,
  },
  intentList: {
    gap: 8,
  },
  intentItem: {
    padding: 13,
    borderRadius: 8,
    backgroundColor: '#EFF6F8',
  },
  intentItemActive: {
    backgroundColor: colors.primary,
  },
  intentText: {
    color: colors.primary,
    fontWeight: '800',
  },
  intentTextActive: {
    color: '#FFFFFF',
  },
  templateList: {
    gap: 10,
  },
  templateCard: {
    padding: 16,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE7EF',
    gap: 6,
  },
  templateActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  templateTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: colors.ink,
  },
  templateTitleActive: {
    color: '#FFFFFF',
  },
  templateMeta: {
    color: colors.primary,
    fontWeight: '800',
  },
  templateMetaActive: {
    color: 'rgba(255,255,255,0.82)',
  },
  templateDesc: {
    color: colors.muted,
    lineHeight: 20,
  },
});
