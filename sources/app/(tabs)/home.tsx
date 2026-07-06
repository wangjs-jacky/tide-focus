import { router } from 'expo-router';
import React, { memo, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { sceneImages } from '@/data/assets';
import { momentSuggestions, sceneById, sleepRecents, type ExperienceCard } from '@/data/catalog';
import { useTide } from '@/state/AppState';
import {
  GlassPill,
  ImmersiveScreen,
  MediaShelf,
  RecentRow,
  SectionHeader,
  SoftIcon,
  SuggestionCard,
  experienceColors,
} from '@/components/experience';

function greetingForHour(hour: number) {
  if (hour < 5) return '夜深了';
  if (hour < 11) return '早上好';
  if (hour < 18) return '慢慢来';
  if (hour < 22) return '晚上好';
  return '夜深了';
}

function HomeScreen() {
  const { state, dispatch } = useTide();
  const scene = sceneById(state.preferences.selectedSceneId);
  const hour = new Date().getHours();
  const title = useMemo(() => greetingForHour(hour), [hour]);
  const weekdays = ['今', '二', '三', '四', '五', '六', '日'];

  const startItem = (item: ExperienceCard) => {
    const next = sceneById(item.sceneId);
    dispatch({ type: 'setSelectedScene', sceneId: next.id, layers: next.layers });
    dispatch({ type: 'setAudioEnabled', enabled: true });
    if (item.kind === 'focus') {
      router.push({ pathname: '/focus', params: { template: item.templateId || item.id, seed: String(Date.now()) } });
    }
    else if (item.kind === 'meditation') router.push('/meditate');
    else if (item.kind === 'sleep') router.push('/sleep');
    else router.push('/sounds');
  };

  return (
    <ImmersiveScreen
      background={sceneImages[scene.id]}
      overlay={['rgba(4,10,16,0.04)', 'rgba(4,10,16,0.28)', 'rgba(4,10,16,0.86)']}
      contentStyle={styles.content}
    >
      <View style={styles.topBar}>
        <View style={styles.topActions}>
          <Pressable
            accessibilityRole="button"
            style={styles.iconButton}
            onPress={() => dispatch({ type: 'setAudioEnabled', enabled: !state.audio.enabled })}
          >
            <SoftIcon name={state.audio.enabled ? 'volume-high-outline' : 'volume-mute-outline'} size={23} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            style={styles.iconButton}
            onPress={() => router.push('/sounds')}
          >
            <SoftIcon name="grid-outline" size={22} />
          </Pressable>
        </View>
      </View>

      <View style={styles.heroCopy}>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.weekRow}>
          {weekdays.map((day, index) => (
            <View key={`${day}-${index}`} style={styles.weekItem}>
              <Text style={[styles.weekText, index === 0 && styles.weekTextActive]}>{day}</Text>
              {index === 0 ? <View style={styles.weekDot} /> : null}
            </View>
          ))}
        </View>
      </View>

      <View style={styles.bottomArea}>
        <SectionHeader title="此刻建议" />
        <MediaShelf>
          {momentSuggestions.map((item) => (
            <SuggestionCard key={item.id} item={item} onPress={() => startItem(item)} />
          ))}
        </MediaShelf>

        <View style={styles.continueBlock}>
          <SectionHeader title="最近继续" action="查看全部 ›" onActionPress={() => router.push('/sounds')} />
          <RecentRow item={sleepRecents[0]} onPress={() => startItem(sleepRecents[0])} />
        </View>

        <View style={styles.sceneLine}>
          <GlassPill label={`${scene.title} · ${scene.tone}`} icon="pulse-outline" active compact onPress={() => router.push('/sounds')} />
        </View>
      </View>

    </ImmersiveScreen>
  );
}

export default memo(HomeScreen);

const styles = StyleSheet.create({
  content: {
    justifyContent: 'space-between',
  },
  topBar: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.13)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: experienceColors.hairline,
  },
  heroCopy: {
    marginTop: 72,
  },
  title: {
    color: experienceColors.ink,
    fontSize: 58,
    lineHeight: 66,
    fontWeight: '900',
  },
  weekRow: {
    marginTop: 22,
    flexDirection: 'row',
    justifyContent: 'space-between',
    maxWidth: 342,
  },
  weekItem: {
    minWidth: 22,
    alignItems: 'center',
    gap: 10,
  },
  weekText: {
    color: experienceColors.faint,
    fontSize: 17,
    fontWeight: '800',
  },
  weekTextActive: {
    color: experienceColors.ink,
  },
  weekDot: {
    width: 22,
    height: 4,
    borderRadius: 2,
    backgroundColor: experienceColors.ink,
  },
  bottomArea: {
    gap: 16,
    marginTop: 46,
  },
  continueBlock: {
    gap: 12,
  },
  sceneLine: {
    alignItems: 'flex-start',
    paddingBottom: 8,
  },
});
