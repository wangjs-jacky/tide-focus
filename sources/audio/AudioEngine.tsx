import React, { createContext, useContext, useEffect, useMemo, useRef } from 'react';
import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import { audioSources } from '@/data/assets';
import { sceneById, type SceneId } from '@/data/catalog';
import { useTide } from '@/state/AppState';

type AudioEngineValue = {
  playing: boolean;
  activeLayerIds: SceneId[];
};

const AudioEngineContext = createContext<AudioEngineValue | null>(null);

export function AudioEngineProvider({ children }: { children: React.ReactNode }) {
  const { state } = useTide();
  const players = useRef<Partial<Record<SceneId, AudioPlayer>>>({});

  useEffect(() => {
    setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'mixWithOthers',
    }).catch(() => undefined);
  }, []);

  useEffect(() => {
    const wanted = new Set(state.audio.activeLayerIds);
    Object.entries(players.current).forEach(([id, player]) => {
      if (!wanted.has(id as SceneId) && player) {
        try {
          player.pause();
          player.remove();
        } catch {
          // Native audio objects can already be released during hot reload.
        }
        delete players.current[id as SceneId];
      }
    });

    state.audio.activeLayerIds.forEach((layerId) => {
      if (!players.current[layerId]) {
        const player = createAudioPlayer(audioSources[layerId], { updateInterval: 1000 });
        player.loop = true;
        player.volume = state.audio.layerVolumes[layerId] * state.preferences.ambientVolume;
        players.current[layerId] = player;
      }
    });
  }, [state.audio.activeLayerIds, state.audio.layerVolumes, state.preferences.ambientVolume]);

  useEffect(() => {
    state.audio.activeLayerIds.forEach((layerId, index) => {
      const player = players.current[layerId];
      if (!player) return;
      player.volume = state.audio.layerVolumes[layerId] * state.preferences.ambientVolume;
      if (state.audio.enabled) {
        const scene = sceneById(layerId);
        try {
          if (index === 0 && player.setActiveForLockScreen) {
            player.setActiveForLockScreen(true, {
              title: `${scene.title}环境声`,
              artist: '潮汐专注',
              albumTitle: 'Tide Focus',
            });
          }
          player.play();
        } catch {
          // Playback may fail on unsupported platforms; keep UI responsive.
        }
      } else {
        try {
          player.pause();
          if (player.setActiveForLockScreen) player.setActiveForLockScreen(false);
        } catch {
          // Ignore native lifecycle races.
        }
      }
    });
  }, [state.audio.enabled, state.audio.activeLayerIds, state.audio.layerVolumes, state.preferences.ambientVolume]);

  useEffect(() => {
    return () => {
      Object.values(players.current).forEach((player) => {
        try {
          player?.pause();
          player?.remove();
        } catch {
          // Ignore cleanup races.
        }
      });
    };
  }, []);

  const value = useMemo<AudioEngineValue>(() => ({
    playing: state.audio.enabled,
    activeLayerIds: state.audio.activeLayerIds,
  }), [state.audio.enabled, state.audio.activeLayerIds]);

  return <AudioEngineContext.Provider value={value}>{children}</AudioEngineContext.Provider>;
}

export function useAudioEngine() {
  const context = useContext(AudioEngineContext);
  if (!context) throw new Error('useAudioEngine must be used inside AudioEngineProvider');
  return context;
}

