import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { sceneImages } from '@/data/assets';
import { scenes } from '@/data/catalog';
import { useTide } from '@/state/AppState';
import { GlassPill, ImmersiveScreen, MediaShelf, experienceColors } from './experience';

export function OnboardingGate({ children }: { children: React.ReactNode }) {
  const { state, dispatch } = useTide();
  const [goal, setGoal] = useState<'focus' | 'sleep' | 'meditation'>('sleep');

  if (!state.hydrated) {
    return (
      <View style={styles.loading}>
        <Text style={styles.loadingTitle}>潮汐</Text>
        <Text style={styles.loadingText}>正在准备你的声音空间</Text>
      </View>
    );
  }

  if (state.preferences.onboardingComplete) return <>{children}</>;

  const selectedScene = scenes.find((scene) => scene.id === state.preferences.selectedSceneId) || scenes[0];
  return (
    <ImmersiveScreen
      background={sceneImages[selectedScene.id]}
      overlay={['rgba(4,10,16,0.04)', 'rgba(4,10,16,0.38)', 'rgba(4,10,16,0.90)']}
      contentStyle={styles.content}
    >
      <View style={styles.header}>
        <Text style={styles.brand}>潮汐</Text>
        <Text style={styles.title}>从一处声音开始</Text>
        <Text style={styles.copy}>睡眠、冥想和自然声会根据你的状态出现在首页，不需要先学会一套复杂工具。</Text>
      </View>

      <View style={styles.group}>
        <Text style={styles.groupTitle}>今晚想要什么状态？</Text>
        <View style={styles.goalGrid}>
          <GoalButton icon="moon-outline" label="更好睡" active={goal === 'sleep'} onPress={() => setGoal('sleep')} />
          <GoalButton icon="leaf-outline" label="更平静" active={goal === 'meditation'} onPress={() => setGoal('meditation')} />
          <GoalButton icon="pulse-outline" label="更专注" active={goal === 'focus'} onPress={() => setGoal('focus')} />
        </View>
      </View>

      <View style={styles.group}>
        <Text style={styles.groupTitle}>选择第一处声音</Text>
        <MediaShelf>
          {scenes.map((scene) => (
            <GlassPill
              key={scene.id}
              label={scene.title}
              active={scene.id === state.preferences.selectedSceneId}
              onPress={() => dispatch({ type: 'setSelectedScene', sceneId: scene.id, layers: scene.layers })}
              compact
            />
          ))}
        </MediaShelf>
      </View>

      <Pressable
        accessibilityRole="button"
        style={styles.primary}
        onPress={() => {
          if (goal === 'sleep') {
            dispatch({ type: 'setPreference', key: 'nightlySleepGoalMinutes', value: 450 });
          }
          if (goal === 'meditation') {
            dispatch({ type: 'setPreference', key: 'dailyMeditationGoalMinutes', value: 15 });
          }
          dispatch({ type: 'setPreference', key: 'onboardingComplete', value: true });
        }}
      >
        <Text style={styles.primaryText}>好的</Text>
      </Pressable>
    </ImmersiveScreen>
  );
}

function GoalButton({
  icon,
  label,
  active,
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable style={[styles.goalButton, active && styles.goalButtonActive]} onPress={onPress}>
      <Ionicons name={icon} size={24} color={active ? experienceColors.activeText : experienceColors.ink} />
      <Text style={[styles.goalText, active && styles.goalTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: experienceColors.pageDark,
  },
  loadingTitle: {
    color: experienceColors.ink,
    fontSize: 38,
    fontWeight: '900',
  },
  loadingText: {
    marginTop: 10,
    color: experienceColors.muted,
    fontWeight: '700',
  },
  content: {
    justifyContent: 'space-between',
    gap: 28,
  },
  header: {
    marginTop: 28,
    gap: 14,
  },
  brand: {
    color: experienceColors.ink,
    fontSize: 24,
    fontWeight: '900',
  },
  title: {
    color: experienceColors.ink,
    fontSize: 52,
    lineHeight: 60,
    fontWeight: '900',
  },
  copy: {
    color: experienceColors.muted,
    fontSize: 18,
    lineHeight: 28,
    fontWeight: '700',
  },
  group: {
    gap: 16,
  },
  groupTitle: {
    color: experienceColors.ink,
    fontSize: 23,
    fontWeight: '900',
  },
  goalGrid: {
    gap: 12,
  },
  goalButton: {
    minHeight: 72,
    borderRadius: 26,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: experienceColors.line,
  },
  goalButtonActive: {
    backgroundColor: experienceColors.active,
  },
  goalText: {
    color: experienceColors.ink,
    fontSize: 18,
    fontWeight: '900',
  },
  goalTextActive: {
    color: experienceColors.activeText,
  },
  primary: {
    minHeight: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: experienceColors.active,
  },
  primaryText: {
    color: experienceColors.activeText,
    fontSize: 19,
    fontWeight: '900',
  },
});
