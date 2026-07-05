import { Ionicons } from '@expo/vector-icons';
import React, { memo } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { sceneImages } from '@/data/assets';
import { scenes, sceneById, type SceneId } from '@/data/catalog';
import { useTide } from '@/state/AppState';
import { Card, Chip, PageHeader, PrimaryButton, Screen, SectionTitle, Stepper, colors } from '@/components/ui';

function SoundsScreen() {
  const { state, dispatch } = useTide();
  const current = sceneById(state.preferences.selectedSceneId);

  return (
    <Screen>
      <PageHeader
        eyebrow="Sound"
        title="声音空间"
        subtitle="本地环境声混音器，支持场景预设、收藏、最多四层同时播放和独立音量。"
      />

      <View style={styles.nowCard}>
        <Image source={sceneImages[current.id]} style={styles.nowImage} resizeMode="cover" />
        <View style={styles.nowShade} />
        <View style={styles.nowContent}>
          <Text style={styles.nowSmall}>正在使用</Text>
          <Text style={styles.nowTitle}>{current.title}</Text>
          <Text style={styles.nowText}>{state.audio.activeLayerIds.map((id) => sceneById(id).title).join(' + ')}</Text>
          <View style={styles.nowActions}>
            <PrimaryButton
              label={state.audio.enabled ? '暂停' : '播放'}
              icon={state.audio.enabled ? 'pause' : 'play'}
              onPress={() => dispatch({ type: 'setAudioEnabled', enabled: !state.audio.enabled })}
            />
            <PrimaryButton
              label={state.favoriteSceneIds.includes(current.id) ? '已收藏' : '收藏'}
              icon={state.favoriteSceneIds.includes(current.id) ? 'heart' : 'heart-outline'}
              tone="light"
              onPress={() => dispatch({ type: 'toggleFavorite', sceneId: current.id })}
            />
          </View>
        </View>
      </View>

      <Card>
        <Stepper
          label="全局音量"
          value={Math.round(state.preferences.ambientVolume * 100)}
          unit="%"
          onMinus={() => dispatch({
            type: 'setPreference',
            key: 'ambientVolume',
            value: Math.max(0, state.preferences.ambientVolume - 0.1),
          })}
          onPlus={() => dispatch({
            type: 'setPreference',
            key: 'ambientVolume',
            value: Math.min(1, state.preferences.ambientVolume + 0.1),
          })}
        />
      </Card>

      <SectionTitle title="场景库" />
      <View style={styles.sceneList}>
        {scenes.map((scene) => {
          const active = scene.id === state.preferences.selectedSceneId;
          const favorite = state.favoriteSceneIds.includes(scene.id);
          return (
            <Pressable
              key={scene.id}
              style={[styles.sceneRow, active && styles.sceneRowActive]}
              onPress={() => {
                dispatch({ type: 'setSelectedScene', sceneId: scene.id, layers: scene.layers });
                dispatch({ type: 'setAudioEnabled', enabled: true });
              }}
            >
              <Image source={sceneImages[scene.id]} style={styles.sceneThumb} resizeMode="cover" />
              <View style={styles.sceneText}>
                <Text style={[styles.sceneTitle, active && styles.sceneTitleActive]}>{scene.title}</Text>
                <Text style={[styles.sceneSubtitle, active && styles.sceneSubtitleActive]}>{scene.subtitle}</Text>
                <View style={styles.layerPreview}>
                  {scene.layers.map((layer) => <Chip key={layer} label={sceneById(layer).title} active={active && state.audio.activeLayerIds.includes(layer)} />)}
                </View>
              </View>
              <Pressable
                style={styles.favoriteButton}
                onPress={() => dispatch({ type: 'toggleFavorite', sceneId: scene.id })}
              >
                <Ionicons name={favorite ? 'heart' : 'heart-outline'} size={22} color={favorite ? '#F26D6D' : active ? '#FFFFFF' : colors.primary} />
              </Pressable>
            </Pressable>
          );
        })}
      </View>

      <SectionTitle title="混音层" action={<Text style={styles.hint}>最多 4 层</Text>} />
      <View style={styles.mixerList}>
        {scenes.map((scene) => {
          const active = state.audio.activeLayerIds.includes(scene.id);
          const volume = state.audio.layerVolumes[scene.id];
          return (
            <Card key={scene.id} style={styles.mixerCard}>
              <View style={styles.mixerHeader}>
                <Pressable
                  style={[styles.layerSwitch, active && styles.layerSwitchActive]}
                  onPress={() => dispatch({ type: 'toggleLayer', layerId: scene.id })}
                >
                  <Ionicons name={active ? 'checkmark' : 'add'} size={18} color={active ? '#FFFFFF' : colors.primary} />
                </Pressable>
                <View style={styles.mixerTitleWrap}>
                  <Text style={styles.mixerTitle}>{scene.title}</Text>
                  <Text style={styles.mixerSub}>{scene.tone}</Text>
                </View>
              </View>
              <View style={styles.volumeRow}>
                <Pressable
                  style={styles.volumeButton}
                  onPress={() => dispatch({ type: 'setLayerVolume', layerId: scene.id, volume: volume - 0.1 })}
                >
                  <Ionicons name="remove" size={16} color={colors.primary} />
                </Pressable>
                <View style={styles.volumeTrack}>
                  <View style={[styles.volumeFill, { width: `${Math.round(volume * 100)}%` }]} />
                </View>
                <Pressable
                  style={styles.volumeButton}
                  onPress={() => dispatch({ type: 'setLayerVolume', layerId: scene.id, volume: volume + 0.1 })}
                >
                  <Ionicons name="add" size={16} color={colors.primary} />
                </Pressable>
                <Text style={styles.volumeText}>{Math.round(volume * 100)}%</Text>
              </View>
            </Card>
          );
        })}
      </View>
    </Screen>
  );
}

export default memo(SoundsScreen);

const styles = StyleSheet.create({
  nowCard: {
    height: 260,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: colors.primaryDark,
  },
  nowImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  nowShade: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.38)',
  },
  nowContent: {
    flex: 1,
    padding: 18,
    justifyContent: 'flex-end',
    gap: 7,
  },
  nowSmall: {
    color: 'rgba(255,255,255,0.75)',
    fontWeight: '800',
  },
  nowTitle: {
    color: '#FFFFFF',
    fontSize: 38,
    fontWeight: '900',
  },
  nowText: {
    color: 'rgba(255,255,255,0.84)',
    fontWeight: '700',
  },
  nowActions: {
    marginTop: 12,
    flexDirection: 'row',
    gap: 10,
  },
  sceneList: {
    gap: 10,
  },
  sceneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DCE7EF',
  },
  sceneRowActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  sceneThumb: {
    width: 76,
    height: 76,
    borderRadius: 8,
  },
  sceneText: {
    flex: 1,
    gap: 4,
  },
  sceneTitle: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: '900',
  },
  sceneTitleActive: {
    color: '#FFFFFF',
  },
  sceneSubtitle: {
    color: colors.muted,
    lineHeight: 18,
  },
  sceneSubtitleActive: {
    color: 'rgba(255,255,255,0.76)',
  },
  layerPreview: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  favoriteButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hint: {
    color: colors.muted,
    fontWeight: '800',
  },
  mixerList: {
    gap: 10,
  },
  mixerCard: {
    gap: 14,
  },
  mixerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  layerSwitch: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E6F3F4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  layerSwitchActive: {
    backgroundColor: colors.primary,
  },
  mixerTitleWrap: {
    flex: 1,
  },
  mixerTitle: {
    color: colors.ink,
    fontWeight: '900',
    fontSize: 16,
  },
  mixerSub: {
    color: colors.muted,
    marginTop: 2,
  },
  volumeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  volumeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#E6F3F4',
    alignItems: 'center',
    justifyContent: 'center',
  },
  volumeTrack: {
    flex: 1,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#D7E8EF',
    overflow: 'hidden',
  },
  volumeFill: {
    height: '100%',
    backgroundColor: colors.primary,
  },
  volumeText: {
    width: 42,
    textAlign: 'right',
    color: colors.ink,
    fontWeight: '900',
  },
});

