import * as Haptics from 'expo-haptics';
import { useLocalSearchParams } from 'expo-router';
import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { focusTemplates, sceneById, type FocusTemplate, type TimerMode } from '@/data/catalog';
import { usePracticeTimer } from '@/hooks/usePracticeTimer';
import { useTide } from '@/state/AppState';
import { formatDuration } from '@/utils/time';
import {
  ActionButton,
  GlassPanel,
  GlassPill,
  ImmersiveScreen,
  SectionHeader,
  SoftIcon,
  experienceColors,
} from '@/components/experience';
import { sceneImages } from '@/data/assets';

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
  const resetTimer = timer.reset;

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
    resetTimer();
  }, [requestedTemplateId, requestedSeed, resetTimer]);

  const displayTime = mode === 'countup'
    ? formatDuration(timer.elapsedSeconds)
    : formatDuration(timer.remainingSeconds || durationSeconds);

  const helper = useMemo(() => {
    if (timer.running) return '专注中，声音会持续播放';
    if (timer.completed) return '已完成，本轮已写入统计';
    if (mode === 'pomodoro') return '25 分钟专注，然后短暂休息';
    if (mode === 'countup') return '开放式沉浸，结束时手动记录';
    return '开始后保持当前 App 或锁屏听声';
  }, [mode, timer.completed, timer.running]);

  const chooseTemplate = (item: FocusTemplate) => {
    const nextScene = sceneById(item.sceneId);
    setTemplate(item);
    setMode(item.mode);
    setMinutes(item.minutes || 30);
    recordedRef.current = false;
    resetTimer();
    dispatch({ type: 'setSelectedScene', sceneId: item.sceneId, layers: nextScene.layers });
  };

  return (
    <ImmersiveScreen
      background={sceneImages[scene.id]}
      overlay={['rgba(4,8,10,0.12)', 'rgba(4,8,10,0.54)', 'rgba(4,8,10,0.94)']}
      contentStyle={styles.content}
    >
      <View style={styles.header}>
        <View style={styles.headerCopy}>
          <Text style={styles.kicker}>FOCUS</Text>
          <Text style={styles.title}>专注模式</Text>
          <Text style={styles.subtitle}>{scene.subtitle}</Text>
        </View>
        <View style={styles.statusPill}>
          <SoftIcon name={timer.running ? 'activity' : 'clock'} size={17} />
          <Text style={styles.statusText}>{timer.running ? '进行中' : modeLabel(mode)}</Text>
        </View>
      </View>

      <GlassPanel style={styles.heroPanel}>
        <View style={styles.modeRow}>
          <GlassPill label="倒计时" active={mode === 'countdown'} compact onPress={() => setMode('countdown')} />
          <GlassPill label="正计时" active={mode === 'countup'} compact onPress={() => setMode('countup')} />
          <GlassPill label="番茄钟" active={mode === 'pomodoro'} compact onPress={() => { setMode('pomodoro'); setMinutes(25); }} />
        </View>

        <FocusRing progress={timer.progress} value={displayTime} label={helper} />

        <View style={styles.primaryControls}>
          {!timer.running ? (
            <ActionButton
              label={timer.elapsedSeconds > 0 ? '继续专注' : '开始专注'}
              icon="play"
              onPress={() => {
                recordedRef.current = false;
                dispatch({ type: 'setAudioEnabled', enabled: true });
                timer.start();
              }}
            />
          ) : (
            <ActionButton label="暂停" icon="pause" tone="quiet" onPress={timer.pause} />
          )}
          <View style={styles.controlRow}>
            <ActionButton label="完成并记录" icon="check" tone="quiet" disabled={timer.elapsedSeconds < 30} onPress={timer.finish} />
            <ActionButton
              label="重置"
              icon="rotate-cw"
              tone="quiet"
              onPress={() => {
                recordedRef.current = false;
                resetTimer();
              }}
            />
          </View>
        </View>
      </GlassPanel>

      <GlassPanel style={styles.durationPanel}>
        <Text style={styles.panelTitle}>专注时长</Text>
        <DurationStepper
          value={mode === 'countup' ? '开放' : `${minutes} 分钟`}
          onMinus={() => setMinutes((value) => Math.max(5, value - 5))}
          onPlus={() => setMinutes((value) => Math.min(180, value + 5))}
          disabled={mode === 'countup'}
        />
      </GlassPanel>

      <GlassPanel style={styles.intentPanel}>
        <Text style={styles.panelTitle}>本轮意图</Text>
        <View style={styles.intentList}>
          {['只完成当前这一件事', '关闭聊天与短视频', '先完成最难的 20 分钟', '写完再评价质量'].map((item) => (
            <Pressable key={item} style={[styles.intentItem, intent === item && styles.intentItemActive]} onPress={() => setIntent(item)}>
              <Text style={[styles.intentText, intent === item && styles.intentTextActive]}>{item}</Text>
            </Pressable>
          ))}
        </View>
      </GlassPanel>

      <View style={styles.templateBlock}>
        <SectionHeader title="专注模板" />
        <View style={styles.templateList}>
          {focusTemplates.map((item) => (
            <TemplateRow key={item.id} item={item} active={item.id === template.id} onPress={() => chooseTemplate(item)} />
          ))}
        </View>
      </View>
    </ImmersiveScreen>
  );
}

function modeLabel(mode: TimerMode) {
  if (mode === 'countup') return '正计时';
  if (mode === 'pomodoro') return '番茄钟';
  return '倒计时';
}

function FocusRing({
  progress,
  value,
  label,
}: {
  progress: number;
  value: string;
  label: string;
}) {
  const size = 244;
  const stroke = 10;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - Math.max(0, Math.min(1, progress)));

  return (
    <View style={styles.ringWrap}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="rgba(255,255,255,0.18)"
          strokeWidth={stroke}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={experienceColors.active}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={offset}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <Text style={styles.ringValue}>{value}</Text>
      <Text style={styles.ringLabel}>{label}</Text>
    </View>
  );
}

function DurationStepper({
  value,
  onMinus,
  onPlus,
  disabled,
}: {
  value: string;
  onMinus: () => void;
  onPlus: () => void;
  disabled?: boolean;
}) {
  return (
    <View style={styles.stepperRow}>
      <Pressable accessibilityRole="button" disabled={disabled} style={[styles.stepperButton, disabled && styles.disabled]} onPress={onMinus}>
        <SoftIcon name="minus" size={22} />
      </Pressable>
      <Text style={styles.stepperValue}>{value}</Text>
      <Pressable accessibilityRole="button" disabled={disabled} style={[styles.stepperButton, disabled && styles.disabled]} onPress={onPlus}>
        <SoftIcon name="plus" size={22} />
      </Pressable>
    </View>
  );
}

function TemplateRow({
  item,
  active,
  onPress,
}: {
  item: FocusTemplate;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable style={({ pressed }) => [styles.templateRow, active && styles.templateRowActive, pressed && styles.pressed]} onPress={onPress}>
      <View style={styles.templateIcon}>
        <SoftIcon name={item.mode === 'pomodoro' ? 'clock' : item.mode === 'countup' ? 'activity' : 'timer'} size={20} />
      </View>
      <View style={styles.templateText}>
        <Text style={styles.templateTitle}>{item.title}</Text>
        <Text style={styles.templateMeta}>
          {item.mode === 'countup' ? '开放时长' : `${item.minutes} 分钟`} · {sceneById(item.sceneId).title}
        </Text>
      </View>
      {active ? <SoftIcon name="check" size={20} color={experienceColors.active} /> : null}
    </Pressable>
  );
}

export default memo(FocusScreen);

const styles = StyleSheet.create({
  content: {
    gap: 18,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 14,
  },
  headerCopy: {
    flex: 1,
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
    fontSize: 44,
    lineHeight: 50,
    fontWeight: '900',
  },
  subtitle: {
    color: experienceColors.muted,
    fontSize: 16,
    lineHeight: 23,
    fontWeight: '700',
  },
  statusPill: {
    minHeight: 42,
    borderRadius: 21,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: experienceColors.hairline,
  },
  statusText: {
    color: experienceColors.ink,
    fontSize: 13,
    fontWeight: '800',
  },
  heroPanel: {
    gap: 18,
  },
  modeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  ringWrap: {
    width: 244,
    height: 244,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  ringValue: {
    color: experienceColors.ink,
    fontSize: 48,
    lineHeight: 56,
    fontWeight: '900',
  },
  ringLabel: {
    marginTop: 8,
    maxWidth: 176,
    textAlign: 'center',
    color: experienceColors.muted,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '800',
  },
  primaryControls: {
    gap: 10,
  },
  controlRow: {
    flexDirection: 'row',
    gap: 10,
  },
  durationPanel: {
    gap: 14,
  },
  panelTitle: {
    color: experienceColors.ink,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '900',
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 16,
  },
  stepperButton: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: experienceColors.lineSoft,
  },
  disabled: {
    opacity: 0.35,
  },
  stepperValue: {
    color: experienceColors.ink,
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '900',
  },
  intentPanel: {
    gap: 12,
  },
  intentList: {
    gap: 9,
  },
  intentItem: {
    minHeight: 46,
    borderRadius: 23,
    paddingHorizontal: 16,
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: experienceColors.lineSoft,
  },
  intentItemActive: {
    backgroundColor: experienceColors.active,
    borderColor: 'rgba(255,255,255,0.62)',
  },
  intentText: {
    color: experienceColors.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  intentTextActive: {
    color: experienceColors.activeText,
  },
  templateBlock: {
    gap: 12,
  },
  templateList: {
    gap: 10,
  },
  templateRow: {
    minHeight: 76,
    borderRadius: 24,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(8,13,15,0.58)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: experienceColors.lineSoft,
  },
  templateRowActive: {
    borderColor: 'rgba(244,242,234,0.46)',
    backgroundColor: 'rgba(255,255,255,0.13)',
  },
  templateIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  templateText: {
    flex: 1,
    gap: 4,
  },
  templateTitle: {
    color: experienceColors.ink,
    fontSize: 17,
    fontWeight: '900',
  },
  templateMeta: {
    color: experienceColors.faint,
    fontSize: 13,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.84,
    transform: [{ scale: 0.985 }],
  },
});
