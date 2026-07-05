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

export type ContentCategory = {
  id: string;
  title: string;
  icon: string;
};

export type ExperienceCard = {
  id: string;
  title: string;
  subtitle: string;
  sceneId: SceneId;
  icon: string;
  minutes?: number;
  kind?: PracticeKind;
  templateId?: string;
};

export const momentSuggestions: ExperienceCard[] = [
  {
    id: 'pomodoro-focus',
    title: '25 分钟专注',
    subtitle: '倒计时 + 环境声，完成后写入统计',
    sceneId: 'rain',
    icon: 'clock',
    minutes: 25,
    kind: 'focus',
    templateId: 'pomodoro',
  },
  {
    id: 'sleep-check',
    title: '睡眠监测',
    subtitle: '把今晚的声音和入睡节奏记录下来',
    sceneId: 'night',
    icon: 'moon-outline',
    minutes: 30,
    kind: 'sleep',
  },
  {
    id: 'breath-reset',
    title: '呼吸法',
    subtitle: '用 5 分钟把注意力慢慢放轻',
    sceneId: 'forest',
    icon: 'leaf-outline',
    minutes: 5,
    kind: 'meditation',
  },
  {
    id: 'short-nap',
    title: '小憩一下',
    subtitle: '一段短睡眠，醒来时不进入深睡',
    sceneId: 'ocean',
    icon: 'ellipse-outline',
    minutes: 20,
    kind: 'sleep',
  },
];

export const sleepCategories: ContentCategory[] = [
  { id: 'recommended', title: '推荐', icon: 'star' },
  { id: 'meditation', title: '助眠冥想', icon: 'moon-outline' },
  { id: 'stories', title: '睡眠故事', icon: 'book-outline' },
  { id: 'nature', title: '自然声', icon: 'leaf-outline' },
];

export const sleepTools: ExperienceCard[] = [
  {
    id: 'sleep-monitor',
    title: '睡眠监测',
    subtitle: '声音陪伴，醒后回看节奏',
    sceneId: 'night',
    icon: 'pulse-outline',
    minutes: 45,
    kind: 'sleep',
  },
  {
    id: 'nap',
    title: '小憩一下',
    subtitle: '20 分钟轻睡眠恢复',
    sceneId: 'ocean',
    icon: 'moon-outline',
    minutes: 20,
    kind: 'sleep',
  },
  {
    id: 'bed-note',
    title: '睡前记录',
    subtitle: '把明天第一件事放下',
    sceneId: 'library',
    icon: 'document-text-outline',
    minutes: 10,
    kind: 'sleep',
  },
];

export const sleepRecents: ExperienceCard[] = [
  {
    id: 'library-night',
    title: '图书馆',
    subtitle: '安静的阅读空间，帮助你沉静下来',
    sceneId: 'library',
    icon: 'book-outline',
    minutes: 28,
    kind: 'sleep',
  },
  {
    id: 'focus-white-noise',
    title: '专注',
    subtitle: '轻柔白噪音，适合睡前收束',
    sceneId: 'rain',
    icon: 'radio-outline',
    minutes: 15,
    kind: 'sleep',
  },
  {
    id: 'rain-body-scan',
    title: '雨夜身体扫描',
    subtitle: '雨声陪伴，放松身心',
    sceneId: 'rain',
    icon: 'body-outline',
    minutes: 18,
    kind: 'meditation',
  },
];

export const meditationTopics: ContentCategory[] = [
  { id: 'beginner', title: '初学', icon: 'leaf-outline' },
  { id: 'stress', title: '压力', icon: 'cloud-outline' },
  { id: 'commute', title: '通勤', icon: 'trail-sign-outline' },
  { id: 'bedtime', title: '睡前', icon: 'moon-outline' },
];

export const meditationCards: ExperienceCard[] = [
  {
    id: 'breath-return',
    title: '呼吸归位',
    subtitle: '回到当下，稳定身心',
    sceneId: 'forest',
    icon: 'leaf-outline',
    minutes: 5,
    kind: 'meditation',
  },
  {
    id: 'body-scan-channel',
    title: '身体扫描',
    subtitle: '观察身体，释放紧张',
    sceneId: 'night',
    icon: 'body-outline',
    minutes: 12,
    kind: 'meditation',
  },
  {
    id: 'hear-ocean',
    title: '听见海浪',
    subtitle: '自然声景，放心松绪',
    sceneId: 'ocean',
    icon: 'water-outline',
    minutes: 15,
    kind: 'meditation',
  },
];

export const soundCategories: ContentCategory[] = [
  { id: 'recommended', title: '推荐', icon: 'leaf-outline' },
  { id: 'nature', title: '自然', icon: 'flower-outline' },
  { id: 'noise', title: '白噪音', icon: 'pulse-outline' },
  { id: 'focus', title: '专注', icon: 'radio-button-on-outline' },
  { id: 'bedtime', title: '睡前', icon: 'moon-outline' },
];

export const soundscapeCards: ExperienceCard[] = [
  {
    id: 'ocean-soundscape',
    title: '海浪',
    subtitle: '放松 · 治愈',
    sceneId: 'ocean',
    icon: 'water-outline',
  },
  {
    id: 'rain-window',
    title: '雨窗',
    subtitle: '舒缓 · 安静',
    sceneId: 'rain',
    icon: 'rainy-outline',
  },
  {
    id: 'forest-light',
    title: '林间',
    subtitle: '自然 · 清新',
    sceneId: 'forest',
    icon: 'leaf-outline',
  },
  {
    id: 'night-sea',
    title: '夜海',
    subtitle: '宁静 · 深邃',
    sceneId: 'night',
    icon: 'moon-outline',
  },
];

export function sceneById(id: SceneId) {
  return scenes.find((scene) => scene.id === id) || scenes[0];
}
