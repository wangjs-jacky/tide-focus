import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import React, { memo, useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { sceneImages } from '@/data/assets';
import { sceneById, sleepCategories, sleepRecents, sleepTools, type ExperienceCard } from '@/data/catalog';
import { useTide } from '@/state/AppState';
import {
  DarkShelfScreen,
  GlassPill,
  MediaShelf,
  MiniPlayer,
  RecentRow,
  SectionHeader,
  ToolCard,
  experienceColors,
} from '@/components/experience';

function SleepScreen() {
  const { state, dispatch } = useTide();
  const [activeCategory, setActiveCategory] = useState(sleepCategories[0].id);
  const [activeTab, setActiveTab] = useState<'recent' | 'favorite'>('recent');
  const currentScene = sceneById(state.preferences.selectedSceneId);
  const visibleTools = useMemo(() => sleepItemsForCategory(activeCategory), [activeCategory]);

  const startItem = (item: ExperienceCard) => {
    const scene = sceneById(item.sceneId);
    dispatch({ type: 'setSelectedScene', sceneId: scene.id, layers: scene.layers });
    dispatch({ type: 'setAudioEnabled', enabled: true });
  };

  return (
    <DarkShelfScreen>
      <MediaShelf>
        {sleepCategories.map((item) => (
          <GlassPill
            key={item.id}
            label={item.title}
            icon={item.icon}
            active={item.id === activeCategory}
            onPress={() => setActiveCategory(item.id)}
          />
        ))}
      </MediaShelf>

      <Pressable accessibilityRole="button" style={styles.hero} onPress={() => startItem(sleepRecents[2])}>
        <Image source={sceneImages.night} style={styles.heroImage} resizeMode="cover" />
        <LinearGradient colors={['rgba(0,0,0,0.10)', 'rgba(0,0,0,0.80)']} style={StyleSheet.absoluteFill} />
        <MoonPhases />
        <View style={styles.heroFooter}>
          <Text style={styles.heroTitle}>月相呼吸，轻松进入深度睡眠</Text>
          <View style={styles.heroDots}>
            <View style={styles.heroDotActive} />
            <View style={styles.heroDot} />
            <View style={styles.heroDot} />
            <View style={styles.heroDot} />
          </View>
        </View>
      </Pressable>

      <SectionHeader title="睡眠工具" />
      <MediaShelf>
        {visibleTools.map((item) => (
          <ToolCard key={item.id} item={item} onPress={() => startItem(item)} />
        ))}
      </MediaShelf>

      <View style={styles.switchRow}>
        <Pressable onPress={() => setActiveTab('recent')} style={styles.switchItem}>
          <Text style={[styles.switchText, activeTab === 'recent' && styles.switchTextActive]}>最近</Text>
          {activeTab === 'recent' ? <View style={styles.switchUnderline} /> : null}
        </Pressable>
        <Pressable onPress={() => setActiveTab('favorite')} style={styles.switchItem}>
          <Text style={[styles.switchText, activeTab === 'favorite' && styles.switchTextActive]}>收藏</Text>
          {activeTab === 'favorite' ? <View style={styles.switchUnderline} /> : null}
        </Pressable>
      </View>

      <View style={styles.list}>
        {(activeTab === 'recent' ? sleepRecents : sleepRecents.slice().reverse()).map((item) => (
          <RecentRow key={item.id} item={item} onPress={() => startItem(item)} />
        ))}
      </View>

      <MiniPlayer
        sceneId={currentScene.id}
        playing={state.audio.enabled}
        onToggle={() => dispatch({ type: 'setAudioEnabled', enabled: !state.audio.enabled })}
        onMenu={() => router.push('/sounds')}
      />
    </DarkShelfScreen>
  );
}

function MoonPhases() {
  return (
    <View style={styles.moonStrip}>
      {[0.28, 0.42, 0.56, 0.72, 0.88, 0.72, 0.56].map((scale, index) => (
        <View key={index} style={[styles.moon, { transform: [{ scale }] }]}>
          {index !== 3 ? <View style={[styles.moonMask, index < 3 ? styles.moonMaskLeft : styles.moonMaskRight]} /> : null}
        </View>
      ))}
    </View>
  );
}

export default memo(SleepScreen);

function sleepItemsForCategory(category: string) {
  if (category === 'meditation') return [sleepTools[0], sleepTools[2]];
  if (category === 'stories') return [sleepTools[2], sleepTools[0]];
  if (category === 'nature') return [sleepTools[1], sleepTools[0]];
  return sleepTools;
}

const styles = StyleSheet.create({
  hero: {
    height: 275,
    borderRadius: 28,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: experienceColors.line,
    backgroundColor: '#101010',
  },
  heroImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
    opacity: 0.58,
  },
  moonStrip: {
    marginTop: 58,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  moon: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: '#F2D2A0',
    shadowColor: '#F2D2A0',
    shadowOpacity: 0.35,
    shadowRadius: 18,
  },
  moonMask: {
    position: 'absolute',
    top: -2,
    width: 58,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#030405',
  },
  moonMaskLeft: {
    right: -2,
  },
  moonMaskRight: {
    left: -2,
  },
  heroFooter: {
    position: 'absolute',
    left: 24,
    right: 24,
    bottom: 22,
    gap: 22,
  },
  heroTitle: {
    color: experienceColors.ink,
    fontSize: 27,
    lineHeight: 34,
    fontWeight: '900',
  },
  heroDots: {
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 7,
  },
  heroDotActive: {
    width: 20,
    height: 7,
    borderRadius: 4,
    backgroundColor: experienceColors.ink,
  },
  heroDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.28)',
  },
  switchRow: {
    flexDirection: 'row',
    gap: 36,
    marginTop: 2,
  },
  switchItem: {
    minHeight: 46,
    justifyContent: 'center',
    gap: 8,
  },
  switchText: {
    color: experienceColors.faint,
    fontSize: 23,
    fontWeight: '900',
  },
  switchTextActive: {
    color: experienceColors.ink,
  },
  switchUnderline: {
    width: 46,
    height: 4,
    borderRadius: 2,
    backgroundColor: experienceColors.ink,
  },
  list: {
    gap: 12,
  },
});
