import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react';
import type { PracticeKind, SceneId } from '@/data/catalog';

export type SessionRecord = {
  id: string;
  kind: PracticeKind;
  title: string;
  sceneId: SceneId;
  startedAt: string;
  durationSeconds: number;
  completed: boolean;
  note?: string;
};

export type Preferences = {
  dailyFocusGoalMinutes: number;
  dailyMeditationGoalMinutes: number;
  nightlySleepGoalMinutes: number;
  selectedSceneId: SceneId;
  ambientVolume: number;
  reminderEnabled: boolean;
  bedtimeHour: number;
  bedtimeMinute: number;
  onboardingComplete: boolean;
};

export type AudioState = {
  enabled: boolean;
  activeLayerIds: SceneId[];
  layerVolumes: Record<SceneId, number>;
};

export type TideState = {
  hydrated: boolean;
  preferences: Preferences;
  audio: AudioState;
  favoriteSceneIds: SceneId[];
  records: SessionRecord[];
};

type PersistedState = Omit<TideState, 'hydrated'>;

type Action =
  | { type: 'hydrate'; payload: PersistedState }
  | { type: 'setPreference'; key: keyof Preferences; value: Preferences[keyof Preferences] }
  | { type: 'setSelectedScene'; sceneId: SceneId; layers?: SceneId[] }
  | { type: 'setAudioEnabled'; enabled: boolean }
  | { type: 'setActiveLayers'; layerIds: SceneId[] }
  | { type: 'toggleLayer'; layerId: SceneId }
  | { type: 'setLayerVolume'; layerId: SceneId; volume: number }
  | { type: 'toggleFavorite'; sceneId: SceneId }
  | { type: 'addRecord'; record: SessionRecord }
  | { type: 'deleteRecord'; id: string }
  | { type: 'resetData' };

const STORAGE_KEY = 'tide-focus-state-v1';
const allLayerIds: SceneId[] = ['ocean', 'rain', 'forest', 'fire', 'library', 'night'];

const defaultPreferences: Preferences = {
  dailyFocusGoalMinutes: 120,
  dailyMeditationGoalMinutes: 10,
  nightlySleepGoalMinutes: 420,
  selectedSceneId: 'ocean',
  ambientVolume: 0.65,
  reminderEnabled: false,
  bedtimeHour: 23,
  bedtimeMinute: 0,
  onboardingComplete: false,
};

const defaultAudio: AudioState = {
  enabled: false,
  activeLayerIds: ['ocean'],
  layerVolumes: {
    ocean: 0.8,
    rain: 0.55,
    forest: 0.55,
    fire: 0.6,
    library: 0.45,
    night: 0.5,
  },
};

const initialState: TideState = {
  hydrated: false,
  preferences: defaultPreferences,
  audio: defaultAudio,
  favoriteSceneIds: ['ocean', 'rain', 'night'],
  records: [],
};

function clamp01(value: number) {
  return Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0));
}

function normalizePersisted(raw: Partial<PersistedState>): PersistedState {
  return {
    preferences: { ...defaultPreferences, ...(raw.preferences || {}) },
    audio: {
      ...defaultAudio,
      ...(raw.audio || {}),
      activeLayerIds: (raw.audio?.activeLayerIds || defaultAudio.activeLayerIds).filter((id) => allLayerIds.includes(id)),
      layerVolumes: { ...defaultAudio.layerVolumes, ...(raw.audio?.layerVolumes || {}) },
    },
    favoriteSceneIds: (raw.favoriteSceneIds || initialState.favoriteSceneIds).filter((id) => allLayerIds.includes(id)),
    records: Array.isArray(raw.records) ? raw.records : [],
  };
}

function reducer(state: TideState, action: Action): TideState {
  switch (action.type) {
    case 'hydrate':
      return { ...state, ...action.payload, hydrated: true };
    case 'setPreference':
      return { ...state, preferences: { ...state.preferences, [action.key]: action.value } };
    case 'setSelectedScene':
      return {
        ...state,
        preferences: { ...state.preferences, selectedSceneId: action.sceneId },
        audio: {
          ...state.audio,
          activeLayerIds: action.layers && action.layers.length > 0 ? action.layers : [action.sceneId],
        },
      };
    case 'setAudioEnabled':
      return { ...state, audio: { ...state.audio, enabled: action.enabled } };
    case 'setActiveLayers':
      return { ...state, audio: { ...state.audio, activeLayerIds: action.layerIds.slice(0, 4) } };
    case 'toggleLayer': {
      const exists = state.audio.activeLayerIds.includes(action.layerId);
      const next = exists
        ? state.audio.activeLayerIds.filter((id) => id !== action.layerId)
        : [...state.audio.activeLayerIds, action.layerId].slice(-4);
      return { ...state, audio: { ...state.audio, activeLayerIds: next } };
    }
    case 'setLayerVolume':
      return {
        ...state,
        audio: {
          ...state.audio,
          layerVolumes: { ...state.audio.layerVolumes, [action.layerId]: clamp01(action.volume) },
        },
      };
    case 'toggleFavorite': {
      const exists = state.favoriteSceneIds.includes(action.sceneId);
      return {
        ...state,
        favoriteSceneIds: exists
          ? state.favoriteSceneIds.filter((id) => id !== action.sceneId)
          : [...state.favoriteSceneIds, action.sceneId],
      };
    }
    case 'addRecord':
      return { ...state, records: [action.record, ...state.records].slice(0, 500) };
    case 'deleteRecord':
      return { ...state, records: state.records.filter((record) => record.id !== action.id) };
    case 'resetData':
      return { ...initialState, hydrated: true };
    default:
      return state;
  }
}

type TideContextValue = {
  state: TideState;
  dispatch: React.Dispatch<Action>;
  addRecord: (input: Omit<SessionRecord, 'id' | 'startedAt'> & { startedAt?: string }) => void;
};

const TideContext = createContext<TideContextValue | null>(null);

export function TideProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((value) => {
        if (cancelled) return;
        if (value) {
          dispatch({ type: 'hydrate', payload: normalizePersisted(JSON.parse(value)) });
        } else {
          dispatch({ type: 'hydrate', payload: normalizePersisted({}) });
        }
      })
      .catch(() => dispatch({ type: 'hydrate', payload: normalizePersisted({}) }));
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!state.hydrated) return;
    const persisted: PersistedState = {
      preferences: state.preferences,
      audio: state.audio,
      favoriteSceneIds: state.favoriteSceneIds,
      records: state.records,
    };
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(persisted)).catch(() => undefined);
  }, [state]);

  const addRecord = useCallback<TideContextValue['addRecord']>((input) => {
    dispatch({
      type: 'addRecord',
      record: {
        ...input,
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        startedAt: input.startedAt || new Date().toISOString(),
      },
    });
  }, []);

  const value = useMemo(() => ({ state, dispatch, addRecord }), [state, addRecord]);
  return <TideContext.Provider value={value}>{children}</TideContext.Provider>;
}

export function useTide() {
  const context = useContext(TideContext);
  if (!context) throw new Error('useTide must be used inside TideProvider');
  return context;
}

