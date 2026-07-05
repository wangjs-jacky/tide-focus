import React, { memo, useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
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
  SoftIcon,
  experienceColors,
} from '@/components/experience';

function SoundsScreen() {
  const { state, dispatch } = useTide();
  const [category, setCategory] = useState(soundCategories[0].id);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [query, setQuery] = useState('');
  const currentScene = sceneById(state.preferences.selectedSceneId);
  const allSoundItems = useMemo(() => dedupeCards([...soundscapeCards, ...sleepRecents]), []);
  const categoryItems = useMemo(() => itemsForCategory(category, allSoundItems), [allSoundItems, category]);

  const playScene = (item: ExperienceCard) => {
    const scene = sceneById(item.sceneId);
    dispatch({ type: 'setSelectedScene', sceneId: scene.id, layers: scene.layers });
    dispatch({ type: 'setAudioEnabled', enabled: true });
  };

  const openLibrary = () => {
    setQuery('');
    setLibraryOpen(true);
  };

  return (
    <DarkShelfScreen contentStyle={styles.content}>
      <Text style={styles.title}>声音</Text>

      <Pressable accessibilityRole="search" style={styles.search} onPress={openLibrary}>
        <Text style={styles.searchText}>搜索海浪、雨声、故事</Text>
        <SoftIcon name="search" size={23} color={experienceColors.faint} />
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
        <SectionHeader title="正在流行" action="查看全部 ›" onActionPress={openLibrary} />
        <MediaShelf>
          {categoryItems.map((item) => (
            <SceneCard key={item.id} item={item} onPress={() => playScene(item)} wide />
          ))}
        </MediaShelf>
      </View>

      <View style={styles.block}>
        <SectionHeader title="最近播放" action="查看全部 ›" onActionPress={openLibrary} />
        <RecentRow
          item={{ ...sleepRecents[0], title: '图书馆 · 纸页声', subtitle: '28:45 · 自然' }}
          onPress={() => playScene(sleepRecents[0])}
          trailing="ellipsis-vertical"
        />
      </View>

      <View style={styles.block}>
        <SectionHeader title="为你推荐" action="查看全部 ›" onActionPress={openLibrary} />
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

      <SoundLibrarySheet
        visible={libraryOpen}
        query={query}
        items={allSoundItems}
        onChangeQuery={setQuery}
        onClose={() => setLibraryOpen(false)}
        onPlay={(item) => {
          playScene(item);
          setLibraryOpen(false);
        }}
      />
    </DarkShelfScreen>
  );
}

export default memo(SoundsScreen);

function dedupeCards(items: ExperienceCard[]) {
  const byId = new Map<string, ExperienceCard>();
  items.forEach((item) => byId.set(item.id, item));
  return [...byId.values()];
}

function itemsForCategory(category: string, items: ExperienceCard[]) {
  const allowedSceneIds: Record<string, string[]> = {
    nature: ['ocean', 'rain', 'forest', 'night'],
    noise: ['rain', 'library'],
    focus: ['library', 'rain', 'forest'],
    bedtime: ['night', 'rain', 'ocean'],
  };
  const sceneIds = allowedSceneIds[category];
  if (!sceneIds) return soundscapeCards;
  return items.filter((item) => sceneIds.includes(item.sceneId));
}

function SoundLibrarySheet({
  visible,
  query,
  items,
  onChangeQuery,
  onClose,
  onPlay,
}: {
  visible: boolean;
  query: string;
  items: ExperienceCard[];
  onChangeQuery: (query: string) => void;
  onClose: () => void;
  onPlay: (item: ExperienceCard) => void;
}) {
  const normalizedQuery = query.trim().toLowerCase();
  const results = normalizedQuery
    ? items.filter((item) => `${item.title} ${item.subtitle} ${sceneById(item.sceneId).title}`.toLowerCase().includes(normalizedQuery))
    : items;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.librarySheet}>
          <View style={styles.sheetHandle} />
          <View style={styles.sheetHeader}>
            <View>
              <Text style={styles.sheetTitle}>声音库</Text>
              <Text style={styles.sheetSubtitle}>搜索后点按任意声音即可播放</Text>
            </View>
            <Pressable accessibilityRole="button" style={styles.closeButton} onPress={onClose}>
              <SoftIcon name="x" size={21} />
            </Pressable>
          </View>

          <View style={styles.searchField}>
            <TextInput
              value={query}
              onChangeText={onChangeQuery}
              placeholder="搜索海浪、雨声、故事"
              placeholderTextColor={experienceColors.faint}
              style={styles.searchInput}
              autoFocus
              returnKeyType="search"
            />
            <SoftIcon name="search" size={21} color={experienceColors.faint} />
          </View>

          <ScrollView style={styles.resultScroll} contentContainerStyle={styles.resultList} showsVerticalScrollIndicator={false}>
            {results.map((item) => (
              <RecentRow
                key={item.id}
                item={{ ...item, subtitle: `${item.subtitle} · ${sceneById(item.sceneId).title}` }}
                onPress={() => onPlay(item)}
              />
            ))}
            {results.length === 0 ? (
              <View style={styles.emptyState}>
                <Text style={styles.emptyTitle}>没有找到声音</Text>
                <Text style={styles.emptyText}>换一个关键词试试，比如海浪、雨声或图书馆。</Text>
              </View>
            ) : null}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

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
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.56)',
  },
  librarySheet: {
    maxHeight: '78%',
    marginHorizontal: 14,
    marginBottom: 16,
    borderRadius: 32,
    padding: 18,
    gap: 16,
    backgroundColor: 'rgba(8,12,13,0.98)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: experienceColors.hairline,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 46,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.28)',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 14,
  },
  sheetTitle: {
    color: experienceColors.ink,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '900',
  },
  sheetSubtitle: {
    marginTop: 4,
    color: experienceColors.faint,
    fontSize: 13,
    fontWeight: '800',
  },
  closeButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.09)',
  },
  searchField: {
    minHeight: 56,
    borderRadius: 28,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(255,255,255,0.09)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: experienceColors.lineSoft,
  },
  searchInput: {
    flex: 1,
    color: experienceColors.ink,
    fontSize: 17,
    fontWeight: '800',
  },
  resultScroll: {
    maxHeight: 420,
  },
  resultList: {
    gap: 12,
    paddingBottom: 8,
  },
  emptyState: {
    minHeight: 130,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: experienceColors.lineSoft,
  },
  emptyTitle: {
    color: experienceColors.ink,
    fontSize: 18,
    fontWeight: '900',
  },
  emptyText: {
    color: experienceColors.faint,
    fontSize: 13,
    fontWeight: '800',
  },
});
