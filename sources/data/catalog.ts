export type SceneId = 'ocean' | 'rain' | 'forest' | 'fire' | 'library' | 'night';
export type PracticeKind = 'focus' | 'sleep' | 'meditation';
export type TimerMode = 'countdown' | 'countup' | 'pomodoro';

export type Scene = {
  id: SceneId;
  title: string;
  subtitle: string;
  tone: string;
  palette: [string, string];
  layers: SceneId[];
};

export type FocusTemplate = {
  id: string;
  title: string;
  minutes: number;
  mode: TimerMode;
  sceneId: SceneId;
  description: string;
};

export type SleepProgram = {
  id: string;
  title: string;
  minutes: number;
  sceneId: SceneId;
  stages: string[];
  description: string;
};

export type MeditationProgram = {
  id: string;
  title: string;
  minutes: number;
  sceneId: SceneId;
  breathPattern: string;
  guide: string[];
  description: string;
};

export const scenes: Scene[] = [
  {
    id: 'ocean',
    title: '海洋',
    subtitle: '低频海浪与远处潮声',
    tone: '稳定、开阔',
    palette: ['#4DB6AC', '#1D4E89'],
    layers: ['ocean', 'night'],
  },
  {
    id: 'rain',
    title: '雨天',
    subtitle: '细密雨声与窗边回响',
    tone: '收拢、屏蔽',
    palette: ['#7B8794', '#243B53'],
    layers: ['rain', 'library'],
  },
  {
    id: 'forest',
    title: '森林',
    subtitle: '树冠风声与鸟鸣',
    tone: '清醒、舒展',
    palette: ['#79B47A', '#1F5D4B'],
    layers: ['forest', 'ocean'],
  },
  {
    id: 'fire',
    title: '篝火',
    subtitle: '火焰噼啪与夜色底噪',
    tone: '温暖、沉浸',
    palette: ['#F97316', '#311827'],
    layers: ['fire', 'night'],
  },
  {
    id: 'library',
    title: '图书馆',
    subtitle: '纸页与低频空间声',
    tone: '秩序、安静',
    palette: ['#B08968', '#4A2F26'],
    layers: ['library', 'rain'],
  },
  {
    id: 'night',
    title: '夜空',
    subtitle: '微弱风声与冥想钟',
    tone: '放松、入睡',
    palette: ['#334EAC', '#07142B'],
    layers: ['night', 'ocean'],
  },
];

export const focusTemplates: FocusTemplate[] = [
  {
    id: 'deep-work',
    title: '深度专注',
    minutes: 50,
    mode: 'countdown',
    sceneId: 'ocean',
    description: '适合写作、编码、长阅读，结束后自动留下记录。',
  },
  {
    id: 'pomodoro',
    title: '番茄循环',
    minutes: 25,
    mode: 'pomodoro',
    sceneId: 'rain',
    description: '25 分钟专注 + 5 分钟短休，适合启动困难时使用。',
  },
  {
    id: 'open-focus',
    title: '正计时',
    minutes: 0,
    mode: 'countup',
    sceneId: 'library',
    description: '不预设结束时间，进入状态后自然停止。',
  },
  {
    id: 'quick-reset',
    title: '快速回神',
    minutes: 10,
    mode: 'countdown',
    sceneId: 'forest',
    description: '短时间整理注意力，适合会议间隙。',
  },
];

export const sleepPrograms: SleepProgram[] = [
  {
    id: 'wind-down',
    title: '30 分钟睡前收束',
    minutes: 30,
    sceneId: 'night',
    description: '从屏幕下线、呼吸放慢到声音陪伴入睡。',
    stages: ['放下任务清单', '降低屏幕亮度', '呼吸 4-7-8', '环境声持续播放'],
  },
  {
    id: 'rain-sleep',
    title: '雨声入睡',
    minutes: 45,
    sceneId: 'rain',
    description: '用连续雨声屏蔽外界噪音，保留舒缓阶段提示。',
    stages: ['喝水', '伸展肩颈', '雨声渐入', '保持低亮度'],
  },
  {
    id: 'nap',
    title: '午间小睡',
    minutes: 20,
    sceneId: 'ocean',
    description: '短睡眠恢复精力，避免进入过深睡眠。',
    stages: ['闭眼', '放松面部', '身体扫描', '轻声结束'],
  },
];

export const meditationPrograms: MeditationProgram[] = [
  {
    id: 'breath',
    title: '呼吸锚定',
    minutes: 8,
    sceneId: 'forest',
    breathPattern: '吸气 4 秒 / 停 2 秒 / 呼气 6 秒',
    description: '快速降低思绪噪音，建立稳定呼吸节律。',
    guide: ['坐稳', '注意鼻尖气流', '走神时回到下一次吸气', '最后观察身体触点'],
  },
  {
    id: 'body-scan',
    title: '身体扫描',
    minutes: 12,
    sceneId: 'night',
    breathPattern: '自然呼吸',
    description: '从头到脚逐步扫描，适合睡前或压力后恢复。',
    guide: ['头顶', '眉眼', '肩颈', '胸腹', '手臂', '腿脚'],
  },
  {
    id: 'clarity',
    title: '清明观察',
    minutes: 15,
    sceneId: 'ocean',
    breathPattern: '吸 5 / 呼 5',
    description: '观察念头出现和离开，不急于处理它们。',
    guide: ['给念头命名', '允许它离开', '回到声音', '记录一句感受'],
  },
];

export const dailyRituals = [
  '打开环境声后先写下本轮只做一件事。',
  '专注前 60 秒只整理桌面和通知。',
  '睡前把明天第一件事写下来，降低反刍。',
  '冥想结束后不要马上切 App，停留 20 秒。',
];

export function sceneById(id: SceneId) {
  return scenes.find((scene) => scene.id === id) || scenes[0];
}

