import { Ionicons } from '@expo/vector-icons';
import React, { memo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { sceneById, sleepRecents, soundCategories, soundscapeCards, type ExperienceCard } from '@/data/catalog';
import { useTide } from '@/state/AppState';
import {
  DarkShelfScreen,
  GlassPill,
  MediaShelf,
  MiniPlayer,
  RecentRow,
  SceneCard,
  SectionHeader,
  experienceColors,
} from '@/components/experience';

function SoundsScreen() {
  const { state, dispatch } = useTide();
  const [category, setCategory] = useState(soundCategories[0].id);
  const currentScene = sceneById(state.preferences.selectedSceneId);

  const playScene = (item: ExperienceCard) => {
    const scene = sceneById(item.sceneId);
    dispatch({ type: 'setSelectedScene', sceneId: scene.id, layers: scene.layers });
    dispatch({ type: 'setAudioEnabled', enabled: true });
  };

  return (
    <DarkShelfScreen contentStyle={styles.content}>
      <Text style={styles.title}>声音</Text>

      <Pressable accessibilityRole="search" style={styles.search}>
        <Text style={styles.searchText}>搜索海浪、雨声、故事</Text>
        <Ionicons name="search" size={25} color={experienceColors.faint} />
      </Pressable>

      <MediaShelf>
        {soundCategories.map((item) => (
          <GlassPill
            key={item.id}
            label={item.title}
            icon={item.icon}
            active={item.id === category}
            compact
            onPress={() => setCategory(item.id)}
          />
        ))}
      </MediaShelf>

      <View style={styles.block}>
        <SectionHeader title="正在流行" action="查看全部 ›" />
        <MediaShelf>
          {soundscapeCards.map((item) => (
            <SceneCard key={item.id} item={item} onPress={() => playScene(item)} wide />
          ))}
        </MediaShelf>
      </View>

      <View style={styles.block}>
        <SectionHeader title="最近播放" action="查看全部 ›" />
        <RecentRow
          item={{ ...sleepRecents[0], title: '图书馆 · 纸页声', subtitle: '28:45 · 自然' }}
          onPress={() => playScene(sleepRecents[0])}
          trailing="ellipsis-vertical"
        />
      </View>

      <View style={styles.block}>
        <SectionHeader title="为你推荐" action="查看全部 ›" />
        <MediaShelf>
          {sleepRecents.map((item) => (
            <SceneCard key={item.id} item={item} onPress={() => playScene(item)} />
          ))}
        </MediaShelf>
      </View>

      <View style={styles.playerWrap}>
        <MiniPlayer
          sceneId={currentScene.id}
          playing={state.audio.enabled}
          onToggle={() => dispatch({ type: 'setAudioEnabled', enabled: !state.audio.enabled })}
        />
      </View>
    </DarkShelfScreen>
  );
}

export default memo(SoundsScreen);

const styles = StyleSheet.create({
  content: {
    gap: 22,
  },
  title: {
    color: experienceColors.ink,
    fontSize: 40,
    lineHeight: 48,
    fontWeight: '900',
  },
  search: {
    minHeight: 58,
    borderRadius: 29,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.09)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: experienceColors.lineSoft,
  },
  searchText: {
    color: experienceColors.faint,
    fontSize: 17,
    fontWeight: '800',
  },
  block: {
    gap: 14,
  },
  playerWrap: {
    marginTop: 6,
    marginBottom: 8,
  },
});
