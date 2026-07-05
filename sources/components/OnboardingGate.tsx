import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { sceneImages } from '@/data/assets';
import { scenes } from '@/data/catalog';
import { useTide } from '@/state/AppState';
import { Card, Chip, PrimaryButton, Screen, colors } from './ui';

export function OnboardingGate({ children }: { children: React.ReactNode }) {
  const { state, dispatch } = useTide();
  const [goal, setGoal] = useState<'focus' | 'sleep' | 'meditation'>('focus');

  if (!state.hydrated) {
    return (
      <View style={styles.loading}>
        <Text style={styles.loadingTitle}>潮汐专注</Text>
        <Text style={styles.loadingText}>正在准备你的声音空间</Text>
      </View>
    );
  }

  if (state.preferences.onboardingComplete) return <>{children}</>;

  const selectedScene = scenes.find((scene) => scene.id === state.preferences.selectedSceneId) || scenes[0];
  return (
    <Screen>
      <View style={styles.brandRow}>
        <View style={styles.brandMark}>
          <Ionicons name="water" size={28} color="#FFFFFF" />
        </View>
        <View>
          <Text style={styles.brand}>潮汐专注</Text>
          <Text style={styles.brandSub}>Focus · Sleep · Meditation · Sound</Text>
        </View>
      </View>

      <Image source={sceneImages[selectedScene.id]} style={styles.heroImage} resizeMode="cover" />

      <Card>
        <Text style={styles.cardTitle}>先设定你的第一目标</Text>
        <Text style={styles.copy}>这会决定首页建议、默认时长和声音推荐。之后可以在统计页随时调整。</Text>
        <View style={styles.goalGrid}>
          <GoalButton icon="flash" label="更专注" active={goal === 'focus'} onPress={() => setGoal('focus')} />
          <GoalButton icon="moon" label="更好睡" active={goal === 'sleep'} onPress={() => setGoal('sleep')} />
          <GoalButton icon="leaf" label="更平静" active={goal === 'meditation'} onPress={() => setGoal('meditation')} />
        </View>
      </Card>

      <Card>
        <Text style={styles.cardTitle}>选择默认场景</Text>
        <View style={styles.sceneChips}>
          {scenes.map((scene) => (
            <Chip
              key={scene.id}
              label={scene.title}
              active={scene.id === state.preferences.selectedSceneId}
              onPress={() => dispatch({ type: 'setSelectedScene', sceneId: scene.id, layers: scene.layers })}
            />
          ))}
        </View>
      </Card>

      <PrimaryButton
        label="进入潮汐专注"
        icon="arrow-forward"
        onPress={() => {
          if (goal === 'sleep') {
            dispatch({ type: 'setPreference', key: 'nightlySleepGoalMinutes', value: 450 });
          }
          if (goal === 'meditation') {
            dispatch({ type: 'setPreference', key: 'dailyMeditationGoalMinutes', value: 15 });
          }
          dispatch({ type: 'setPreference', key: 'onboardingComplete', value: true });
        }}
      />
    </Screen>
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
      <Ionicons name={icon} size={20} color={active ? '#FFFFFF' : colors.primary} />
      <Text style={[styles.goalText, active && styles.goalTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.page,
  },
  loadingTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.ink,
  },
  loadingText: {
    marginTop: 8,
    color: colors.muted,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  brandMark: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    fontSize: 28,
    fontWeight: '900',
    color: colors.ink,
  },
  brandSub: {
    marginTop: 2,
    color: colors.muted,
    fontWeight: '700',
  },
  heroImage: {
    width: '100%',
    height: 220,
    borderRadius: 8,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: colors.ink,
  },
  copy: {
    marginTop: 8,
    color: colors.muted,
    lineHeight: 21,
  },
  goalGrid: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  goalButton: {
    flex: 1,
    minHeight: 86,
    borderRadius: 8,
    backgroundColor: '#EFF6F8',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 8,
  },
  goalButtonActive: {
    backgroundColor: colors.primary,
  },
  goalText: {
    color: colors.primary,
    fontWeight: '900',
  },
  goalTextActive: {
    color: '#FFFFFF',
  },
  sceneChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },
});

