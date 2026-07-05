import * as Haptics from 'expo-haptics';
import React, { memo, useCallback, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { sceneImages } from '@/data/assets';
import { sceneById, sleepPrograms, type SleepProgram } from '@/data/catalog';
import { usePracticeTimer } from '@/hooks/usePracticeTimer';
import { useTide } from '@/state/AppState';
import { formatDuration } from '@/utils/time';
import { Card, Chip, PageHeader, PrimaryButton, ProgressRing, SceneHero, Screen, SectionTitle, Stepper, colors } from '@/components/ui';

function SleepScreen() {
  const { state, dispatch, addRecord } = useTide();
  const [program, setProgram] = useState<SleepProgram>(sleepPrograms[0]);
  const [minutes, setMinutes] = useState(program.minutes);
  const [checkedStages, setCheckedStages] = useState<string[]>([]);
  const recordedRef = useRef(false);
  const scene = sceneById(program.sceneId);

  const complete = useCallback((elapsedSeconds: number) => {
    if (recordedRef.current) return;
    recordedRef.current = true;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    addRecord({
      kind: 'sleep',
      title: program.title,
      sceneId: scene.id,
      durationSeconds: Math.max(60, elapsedSeconds),
      completed: true,
      note: `${checkedStages.length}/${program.stages.length} 阶段完成`,
    });
  }, [addRecord, checkedStages.length, program.stages.length, program.title, scene.id]);

  const timer = usePracticeTimer({
    durationSeconds: minutes * 60,
    mode: 'countdown',
    onComplete: complete,
  });

  return (
    <Screen>
      <PageHeader
        eyebrow="Sleep"
        title="睡眠模式"
        subtitle="从睡前收束、阶段提示到环境声陪伴，形成完整入睡流程。"
      />

      <SceneHero image={sceneImages[scene.id]} title={program.title} subtitle={program.description} palette={scene.palette}>
        <View style={styles.chips}>
          <Chip label={`${minutes} 分钟`} active />
          <Chip label={scene.title} />
          <Chip label={state.audio.enabled ? '声音播放中' : '未播放'} icon={state.audio.enabled ? 'volume-high' : 'volume-mute'} />
        </View>
      </SceneHero>

      <Card style={styles.timerCard}>
        <ProgressRing
          progress={timer.progress}
          value={formatDuration(timer.remainingSeconds || minutes * 60)}
          label={timer.running ? '正在执行睡前流程' : timer.completed ? '流程已记录' : '准备进入睡前收束'}
          size={230}
        />
        <View style={styles.buttonStack}>
          {!timer.running ? (
            <PrimaryButton
              label={timer.elapsedSeconds > 0 ? '继续流程' : '开始睡前流程'}
              icon="moon"
              onPress={() => {
                recordedRef.current = false;
                dispatch({ type: 'setSelectedScene', sceneId: scene.id, layers: scene.layers });
                dispatch({ type: 'setAudioEnabled', enabled: true });
                timer.start();
              }}
            />
          ) : (
            <PrimaryButton label="暂停流程" icon="pause" tone="ghost" onPress={timer.pause} />
          )}
          <View style={styles.row}>
            <PrimaryButton label="我已入睡/结束" icon="checkmark" tone="light" onPress={timer.finish} />
            <PrimaryButton
              label="重置"
              icon="refresh"
              tone="ghost"
              onPress={() => {
                recordedRef.current = false;
                setCheckedStages([]);
                timer.reset();
              }}
            />
          </View>
        </View>
      </Card>

      <Card>
        <Stepper
          label="流程时长"
          value={minutes}
          unit="分钟"
          onMinus={() => setMinutes((value) => Math.max(10, value - 5))}
          onPlus={() => setMinutes((value) => Math.min(120, value + 5))}
        />
      </Card>

      <SectionTitle title="睡前阶段" />
      <View style={styles.stageList}>
        {program.stages.map((stage, index) => {
          const active = checkedStages.includes(stage);
          return (
            <Pressable
              key={stage}
              style={[styles.stageItem, active && styles.stageItemActive]}
              onPress={() => {
                setCheckedStages((items) => active ? items.filter((item) => item !== stage) : [...items, stage]);
              }}
            >
              <Text style={[styles.stageIndex, active && styles.stageIndexActive]}>{index + 1}</Text>
              <Text style={[styles.stageText, active && styles.stageTextActive]}>{stage}</Text>
            </Pressable>
          );
        })}
      </View>

      <SectionTitle title="睡眠方案" />
      <View style={styles.programList}>
        {sleepPrograms.map((item) => (
          <Pressable
            key={item.id}
            style={[styles.programCard, item.id === program.id && styles.programActive]}
            onPress={() => {
              setProgram(item);
              setMinutes(item.minutes);
              setCheckedStages([]);
              recordedRef.current = false;
              timer.reset();
            }}
          >
            <Text style={[styles.programTitle, item.id === program.id && styles.programTitleActive]}>{item.title}</Text>
            <Text style={[styles.programMeta, item.id === program.id && styles.programMetaActive]}>
              {item.minutes} 分钟 · {sceneById(item.sceneId).title}
            </Text>
            <Text style={[styles.programDesc, item.id === program.id && styles.programDescActive]}>{item.description}</Text>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}

export default memo(SleepScreen);

const styles = StyleSheet.create({
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  timerCard: {
    alignItems: 'center',
    gap: 18,
  },
  buttonStack: {
    width: '100%',
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  stageList: {
    gap: 10,
  },
  stageItem: {
    minHeight: 56,
    padding: 14,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE7EF',
  },
  stageItemActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  stageIndex: {
    width: 28,
    height: 28,
    borderRadius: 14,
    textAlign: 'center',
    lineHeight: 28,
    backgroundColor: '#E6F3F4',
    color: colors.primary,
    fontWeight: '900',
  },
  stageIndexActive: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    color: '#FFFFFF',
  },
  stageText: {
    flex: 1,
    color: colors.ink,
    fontWeight: '800',
  },
  stageTextActive: {
    color: '#FFFFFF',
  },
  programList: {
    gap: 10,
  },
  programCard: {
    padding: 16,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE7EF',
    gap: 6,
  },
  programActive: {
    backgroundColor: colors.primaryDark,
  },
  programTitle: {
    fontSize: 17,
    fontWeight: '900',
    color: colors.ink,
  },
  programTitleActive: {
    color: '#FFFFFF',
  },
  programMeta: {
    color: colors.primary,
    fontWeight: '800',
  },
  programMetaActive: {
    color: 'rgba(255,255,255,0.80)',
  },
  programDesc: {
    color: colors.muted,
    lineHeight: 20,
  },
  programDescActive: {
    color: 'rgba(255,255,255,0.76)',
  },
});

