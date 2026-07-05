import { router } from 'expo-router';
import React, { memo, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { sceneImages } from '@/data/assets';
import { meditationCards, meditationTopics, sceneById, type ExperienceCard } from '@/data/catalog';
import { useTide } from '@/state/AppState';
import {
  GlassPill,
  ImmersiveScreen,
  MediaShelf,
  MiniPlayer,
  RecentRow,
  SceneCard,
  SectionHeader,
  SoftIcon,
  experienceColors,
} from '@/components/experience';

function MeditateScreen() {
  const { state, dispatch } = useTide();
  const [topic, setTopic] = useState(meditationTopics[0].id);
  const currentScene = sceneById(state.preferences.selectedSceneId);
  const visibleCards = useMemo(() => meditationItemsForTopic(topic), [topic]);

  const startItem = (item: ExperienceCard) => {
    const scene = sceneById(item.sceneId);
    dispatch({ type: 'setSelectedScene', sceneId: scene.id, layers: scene.layers });
    dispatch({ type: 'setAudioEnabled', enabled: true });
  };

  return (
    <ImmersiveScreen
      background={sceneImages.forest}
      overlay={['rgba(4,15,10,0.08)', 'rgba(4,15,10,0.38)', 'rgba(4,15,10,0.88)']}
      contentStyle={styles.content}
    >
      <View style={styles.header}>
        <Text style={styles.brand}>潮汐</Text>
        <Pressable accessibilityRole="button" style={styles.searchButton} onPress={() => router.push('/sounds')}>
          <SoftIcon name="search" size={22} />
        </Pressable>
      </View>

      <View style={styles.hero}>
        <Text style={styles.title}>把思绪放轻</Text>
        <Text style={styles.subtitle}>听一段声音，让注意力慢慢回来。</Text>
      </View>

      <MediaShelf style={styles.topicShelf}>
        {meditationTopics.map((item) => (
          <GlassPill
            key={item.id}
            label={item.title}
            icon={item.icon}
            active={item.id === topic}
            compact
            onPress={() => setTopic(item.id)}
          />
        ))}
      </MediaShelf>

      <View style={styles.mainContent}>
        <SectionHeader title="今日适合" />
        <MediaShelf>
          {visibleCards.map((item) => (
            <SceneCard key={item.id} item={item} onPress={() => startItem(item)} />
          ))}
        </MediaShelf>

        <View style={styles.recent}>
          <SectionHeader title="最近练习" />
          <RecentRow item={{ ...meditationCards[0], title: '5 分钟呼吸', subtitle: '5 分钟 · 初学' }} onPress={() => startItem(meditationCards[0])} trailing="ellipsis-vertical" />
        </View>

        <MiniPlayer
          sceneId={currentScene.id}
          playing={state.audio.enabled}
          onToggle={() => dispatch({ type: 'setAudioEnabled', enabled: !state.audio.enabled })}
          onMenu={() => router.push('/sounds')}
        />
      </View>
    </ImmersiveScreen>
  );
}

export default memo(MeditateScreen);

function meditationItemsForTopic(topic: string) {
  if (topic === 'stress') return [meditationCards[1], meditationCards[0]];
  if (topic === 'commute') return [meditationCards[0], meditationCards[2]];
  if (topic === 'bedtime') return [meditationCards[1], meditationCards[2]];
  return meditationCards;
}

const styles = StyleSheet.create({
  content: {
    paddingBottom: 132,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brand: {
    color: experienceColors.ink,
    fontSize: 27,
    fontWeight: '900',
  },
  searchButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: experienceColors.line,
  },
  hero: {
    marginTop: 64,
    gap: 12,
  },
  title: {
    color: experienceColors.ink,
    fontSize: 50,
    lineHeight: 59,
    fontWeight: '900',
  },
  subtitle: {
    color: experienceColors.muted,
    fontSize: 19,
    lineHeight: 28,
    fontWeight: '700',
  },
  topicShelf: {
    marginTop: 28,
  },
  mainContent: {
    marginTop: 42,
    gap: 18,
  },
  recent: {
    gap: 14,
  },
});
