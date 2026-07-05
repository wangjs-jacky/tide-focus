import type { ImageSourcePropType } from 'react-native';
import type { SceneId } from './catalog';

export const sceneImages: Record<SceneId, ImageSourcePropType> = {
  ocean: require('../assets/images/scene-ocean.png'),
  rain: require('../assets/images/scene-rain.png'),
  forest: require('../assets/images/scene-forest.png'),
  fire: require('../assets/images/scene-fire.png'),
  library: require('../assets/images/scene-library.png'),
  night: require('../assets/images/scene-night.png'),
};

export const audioSources: Record<SceneId, number> = {
  ocean: require('../assets/audio/ocean.mp3'),
  rain: require('../assets/audio/rain.mp3'),
  forest: require('../assets/audio/forest.mp3'),
  fire: require('../assets/audio/fire.mp3'),
  library: require('../assets/audio/library.mp3'),
  night: require('../assets/audio/night.mp3'),
};

