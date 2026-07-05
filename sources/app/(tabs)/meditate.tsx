import * as Haptics from 'expo-haptics';
import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { sceneImages } from '@/data/assets';
import { meditationPrograms, sceneById, type MeditationProgram } from '@/data/catalog';
import { usePracticeTimer } from '@/hooks/usePracticeTimer';
import { useTide } from '@/state/AppState';
import { formatDuration } from '@/utils/time';
import { Card, Chip, PageHeader, PrimaryButton, ProgressRing, SceneHero, Screen, SectionTitle, colors } from '@/components/ui';

function MeditateScreen() {
  const { dispatch, addRecord } = useTide();
  const [program, setProgram] = useState<MeditationProgram>(meditationPrograms[0]);
  const recordedRef = useRef(false);
  const breath = useRef(new Animated.Value(0)).current;
  const scene = sceneById(program.sceneId);

  const complete = useCallback((elapsedSeconds: number) => {
    if (recordedRef.current) return;
    recordedRef.current = true;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
    addRecord({
      kind: 'meditation',
      title: program.title,
      sceneId: scene.id,
      durationSeconds: Math.max(60, elapsedSeconds),
      completed: true,
      note: program.breathPattern,
    });
  }, [addRecord, program.breathPattern, program.title, scene.id]);

  const timer = usePracticeTimer({
    durationSeconds: program.minutes * 60,
    mode: 'countdown',
    onComplete: complete,
  });

  useEffect(() => {
    if (!timer.running) return undefined;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breath, { toValue: 1, duration: 4200, useNativeDriver: true }),
        Animated.timing(breath, { toValue: 0.35, duration: 6200, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [breath, timer.running]);

  const scale = breath.interpolate({ inputRange: [0, 1], outputRange: [0.82, 1.18] });
  const step = useMemo(() => {
    const index = Math.min(program.guide.length - 1, Math.floor(timer.progress * program.guide.length));
    return program.guide[index] || program.guide[0];
  }, [program.guide, timer.progress]);

  return (
    <Screen>
      <PageHeader
        eyebrow="Meditation"
        title="冥想模式"
        subtitle="用声音、呼吸节律和分段提示，把放松练习做成可记录的日常流程。"
      />

      <SceneHero image={sceneImages[scene.id]} title={program.title} subtitle={program.description} palette={scene.palette}>
        <View style={styles.chips}>
          <Chip label={`${program.minutes} 分钟`} active />
          <Chip label={program.breathPattern} />
        </View>
      </SceneHero>

      <Card style={styles.practiceCard}>
        <Animated.View style={[styles.breathOrb, { transform: [{ scale }] }]}>
          <Text style={styles.breathText}>{timer.running ? '呼吸' : '准备'}</Text>
        </Animated.View>
        <Text style={styles.currentStep}>{step}</Text>
        <ProgressRing
          progress={timer.progress}
          value={formatDuration(timer.remainingSeconds || program.minutes * 60)}
          label={timer.running ? '跟随呼吸节律' : timer.completed ? '练习已记录' : '准备开始'}
          size={190}
        />
        <View style={styles.buttonStack}>
          {!timer.running ? (
            <PrimaryButton
              label={timer.elapsedSeconds > 0 ? '继续冥想' : '开始冥想'}
              icon="leaf"
              onPress={() => {
                recordedRef.current = false;
                dispatch({ type: 'setSelectedScene', sceneId: scene.id, layers: scene.layers });
                dispatch({ type: 'setAudioEnabled', enabled: true });
                timer.start();
              }}
            />
          ) : (
            <PrimaryButton label="暂停" icon="pause" tone="ghost" onPress={timer.pause} />
          )}
          <View style={styles.row}>
            <PrimaryButton label="完成" icon="checkmark" tone="light" onPress={timer.finish} />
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

      <SectionTitle title="引导步骤" />
      <View style={styles.guideList}>
        {program.guide.map((item, index) => {
          const active = item === step;
          return (
            <View key={`${item}-${index}`} style={[styles.guideItem, active && styles.guideItemActive]}>
              <Text style={[styles.guideIndex, active && styles.guideIndexActive]}>{index + 1}</Text>
              <Text style={[styles.guideText, active && styles.guideTextActive]}>{item}</Text>
            </View>
          );
        })}
      </View>

      <SectionTitle title="练习库" />
      <View style={styles.programList}>
        {meditationPrograms.map((item) => (
          <Pressable
            key={item.id}
            style={[styles.programCard, item.id === program.id && styles.programActive]}
            onPress={() => {
              setProgram(item);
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

export default memo(MeditateScreen);

const styles = StyleSheet.create({
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  practiceCard: {
    alignItems: 'center',
    gap: 16,
  },
  breathOrb: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: '#DDF2EE',
    borderWidth: 14,
    borderColor: '#B2DCD5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  breathText: {
    fontSize: 24,
    fontWeight: '900',
    color: colors.primary,
  },
  currentStep: {
    fontSize: 20,
    fontWeight: '900',
    color: colors.ink,
  },
  buttonStack: {
    width: '100%',
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  guideList: {
    gap: 10,
  },
  guideItem: {
    minHeight: 54,
    borderRadius: 8,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE7EF',
  },
  guideItemActive: {
    backgroundColor: '#E6F3F4',
    borderColor: '#AED4D8',
  },
  guideIndex: {
    color: colors.primary,
    fontWeight: '900',
    width: 24,
  },
  guideIndexActive: {
    color: colors.primaryDark,
  },
  guideText: {
    color: colors.ink,
    fontWeight: '800',
    flex: 1,
  },
  guideTextActive: {
    color: colors.primaryDark,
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
    backgroundColor: colors.primary,
  },
  programTitle: {
    color: colors.ink,
    fontWeight: '900',
    fontSize: 17,
  },
  programTitleActive: {
    color: '#FFFFFF',
  },
  programMeta: {
    color: colors.primary,
    fontWeight: '800',
  },
  programMetaActive: {
    color: 'rgba(255,255,255,0.82)',
  },
  programDesc: {
    color: colors.muted,
    lineHeight: 20,
  },
  programDescActive: {
    color: 'rgba(255,255,255,0.78)',
  },
});

