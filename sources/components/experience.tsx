import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import {
  Image,
  ImageSourcePropType,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { sceneImages } from '@/data/assets';
import { sceneById, type ExperienceCard, type SceneId } from '@/data/catalog';

export const experienceColors = {
  pageDark: '#070B0F',
  pageSoft: '#101814',
  ink: '#F7F8F5',
  muted: 'rgba(247,248,245,0.68)',
  faint: 'rgba(247,248,245,0.42)',
  glass: 'rgba(255,255,255,0.12)',
  glassStrong: 'rgba(255,255,255,0.18)',
  glassDark: 'rgba(8,12,16,0.62)',
  line: 'rgba(255,255,255,0.18)',
  lineSoft: 'rgba(255,255,255,0.10)',
  amber: '#E5B76A',
  sage: '#A7B99D',
  sea: '#9CB7C7',
  active: '#EEF4EE',
  activeText: '#111820',
};

type IconName = keyof typeof Ionicons.glyphMap;

export function ImmersiveScreen({
  background,
  children,
  overlay = ['rgba(3,8,14,0.08)', 'rgba(3,8,14,0.50)', 'rgba(3,8,14,0.90)'],
  contentStyle,
}: {
  background: ImageSourcePropType;
  children: React.ReactNode;
  overlay?: readonly [string, string, string];
  contentStyle?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={experienceStyles.root}>
      <Image source={background} style={experienceStyles.background} resizeMode="cover" />
      <LinearGradient colors={overlay} style={StyleSheet.absoluteFill} />
      <SafeAreaView style={experienceStyles.safe} edges={['top']}>
        <ScrollView
          style={experienceStyles.scroll}
          contentContainerStyle={[experienceStyles.immersiveContent, contentStyle]}
          showsVerticalScrollIndicator={false}
        >
          {children}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

export function DarkShelfScreen({
  children,
  contentStyle,
}: {
  children: React.ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
}) {
  return (
    <SafeAreaView style={experienceStyles.darkSafe} edges={['top']}>
      <LinearGradient colors={['#050607', '#080B0E', '#101612']} style={StyleSheet.absoluteFill} />
      <ScrollView
        style={experienceStyles.scroll}
        contentContainerStyle={[experienceStyles.darkContent, contentStyle]}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function GlassPill({
  label,
  icon,
  active,
  onPress,
  compact,
}: {
  label: string;
  icon?: string;
  active?: boolean;
  onPress?: () => void;
  compact?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : undefined}
      onPress={onPress}
      style={({ pressed }) => [
        experienceStyles.pill,
        compact && experienceStyles.pillCompact,
        active && experienceStyles.pillActive,
        pressed && onPress && experienceStyles.pressed,
      ]}
    >
      {icon ? (
        <Ionicons
          name={icon as IconName}
          size={compact ? 16 : 20}
          color={active ? experienceColors.activeText : experienceColors.ink}
        />
      ) : null}
      <Text style={[experienceStyles.pillText, active && experienceStyles.pillTextActive]}>{label}</Text>
    </Pressable>
  );
}

export function SectionHeader({
  title,
  action,
}: {
  title: string;
  action?: string;
}) {
  return (
    <View style={experienceStyles.sectionHeader}>
      <Text style={experienceStyles.sectionTitle}>{title}</Text>
      {action ? <Text style={experienceStyles.sectionAction}>{action}</Text> : null}
    </View>
  );
}

export function MediaShelf({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[experienceStyles.shelf, style]}>
      {children}
    </ScrollView>
  );
}

export function SuggestionCard({
  item,
  onPress,
}: {
  item: ExperienceCard;
  onPress?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [experienceStyles.suggestionCard, pressed && experienceStyles.pressed]}
    >
      <View style={experienceStyles.roundIcon}>
        <Ionicons name={item.icon as IconName} size={32} color={experienceColors.ink} />
      </View>
      <Text style={experienceStyles.suggestionTitle}>{item.title}</Text>
    </Pressable>
  );
}

export function ToolCard({
  item,
  onPress,
}: {
  item: ExperienceCard;
  onPress?: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [experienceStyles.toolCard, pressed && experienceStyles.pressed]}
    >
      <Image source={sceneImages[item.sceneId]} style={experienceStyles.toolImage} resizeMode="cover" />
      <LinearGradient colors={['rgba(0,0,0,0.08)', 'rgba(0,0,0,0.74)']} style={StyleSheet.absoluteFill} />
      <Ionicons name={item.icon as IconName} size={27} color={experienceColors.ink} />
      <View>
        <Text style={experienceStyles.toolTitle}>{item.title}</Text>
        <Text style={experienceStyles.toolSubtitle}>{item.subtitle}</Text>
      </View>
    </Pressable>
  );
}

export function SceneCard({
  item,
  onPress,
  wide,
}: {
  item: ExperienceCard;
  onPress?: () => void;
  wide?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [experienceStyles.sceneCard, wide && experienceStyles.sceneCardWide, pressed && experienceStyles.pressed]}
    >
      <Image source={sceneImages[item.sceneId]} style={experienceStyles.sceneImage} resizeMode="cover" />
      <LinearGradient colors={['rgba(0,0,0,0.02)', 'rgba(0,0,0,0.74)']} style={StyleSheet.absoluteFill} />
      <View style={experienceStyles.sceneCopy}>
        <Text style={experienceStyles.sceneTitle}>{item.title}</Text>
        <Text style={experienceStyles.sceneSubtitle}>{item.subtitle}</Text>
      </View>
      <View style={experienceStyles.playBadge}>
        <Ionicons name="play" size={18} color={experienceColors.ink} />
      </View>
    </Pressable>
  );
}

export function RecentRow({
  item,
  onPress,
  trailing = 'play',
}: {
  item: ExperienceCard;
  onPress?: () => void;
  trailing?: IconName | 'menu';
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [experienceStyles.recentRow, pressed && experienceStyles.pressed]}
    >
      <Image source={sceneImages[item.sceneId]} style={experienceStyles.recentThumb} resizeMode="cover" />
      <View style={experienceStyles.recentText}>
        <Text style={experienceStyles.recentTitle}>{item.title}</Text>
        <Text style={experienceStyles.recentSubtitle}>{item.subtitle}</Text>
      </View>
      <View style={experienceStyles.rowAction}>
        <Ionicons name={trailing === 'menu' ? 'ellipsis-vertical' : trailing} size={20} color={experienceColors.ink} />
      </View>
    </Pressable>
  );
}

export function MiniPlayer({
  sceneId,
  playing,
  onToggle,
  onMenu,
}: {
  sceneId: SceneId;
  playing: boolean;
  onToggle: () => void;
  onMenu?: () => void;
}) {
  const scene = sceneById(sceneId);
  return (
    <View style={experienceStyles.miniPlayer}>
      <Image source={sceneImages[scene.id]} style={experienceStyles.miniThumb} resizeMode="cover" />
      <View style={experienceStyles.miniText}>
        <Text style={experienceStyles.miniTitle}>{scene.title} · 低频 · 稳定</Text>
        <View style={experienceStyles.progressTrack}>
          <View style={[experienceStyles.progressFill, { width: playing ? '36%' : '14%' }]} />
        </View>
      </View>
      <Pressable accessibilityRole="button" style={experienceStyles.playerButton} onPress={onToggle}>
        <Ionicons name={playing ? 'pause' : 'play'} size={26} color={experienceColors.ink} />
      </Pressable>
      <Pressable accessibilityRole="button" style={experienceStyles.playerButtonQuiet} onPress={onMenu}>
        <Ionicons name="list" size={24} color={experienceColors.ink} />
      </Pressable>
    </View>
  );
}

export const experienceStyles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: experienceColors.pageDark,
  },
  background: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  safe: {
    flex: 1,
  },
  darkSafe: {
    flex: 1,
    backgroundColor: experienceColors.pageDark,
  },
  scroll: {
    flex: 1,
  },
  immersiveContent: {
    minHeight: '100%',
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 126,
  },
  darkContent: {
    paddingHorizontal: 18,
    paddingTop: 22,
    paddingBottom: 146,
    gap: 20,
  },
  pill: {
    minHeight: 52,
    paddingHorizontal: 22,
    borderRadius: 26,
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: experienceColors.line,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  pillCompact: {
    minHeight: 44,
    paddingHorizontal: 16,
  },
  pillActive: {
    backgroundColor: experienceColors.active,
    borderColor: 'rgba(255,255,255,0.62)',
  },
  pillText: {
    color: experienceColors.ink,
    fontSize: 16,
    fontWeight: '800',
  },
  pillTextActive: {
    color: experienceColors.activeText,
  },
  pressed: {
    opacity: 0.84,
    transform: [{ scale: 0.985 }],
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  sectionTitle: {
    color: experienceColors.ink,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '900',
  },
  sectionAction: {
    color: experienceColors.faint,
    fontSize: 14,
    fontWeight: '800',
  },
  shelf: {
    gap: 12,
    paddingRight: 26,
  },
  suggestionCard: {
    width: 150,
    height: 150,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: experienceColors.line,
    backgroundColor: 'rgba(255,255,255,0.13)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  roundIcon: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.09)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: experienceColors.line,
  },
  suggestionTitle: {
    color: experienceColors.ink,
    fontSize: 18,
    fontWeight: '900',
  },
  toolCard: {
    width: 190,
    height: 140,
    borderRadius: 22,
    overflow: 'hidden',
    padding: 16,
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: experienceColors.line,
    backgroundColor: experienceColors.glass,
  },
  toolImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  toolTitle: {
    color: experienceColors.ink,
    fontSize: 20,
    fontWeight: '900',
  },
  toolSubtitle: {
    marginTop: 4,
    color: experienceColors.muted,
    fontSize: 13,
    fontWeight: '700',
  },
  sceneCard: {
    width: 170,
    height: 260,
    borderRadius: 24,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: experienceColors.line,
    backgroundColor: experienceColors.glass,
  },
  sceneCardWide: {
    width: 210,
  },
  sceneImage: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%',
  },
  sceneCopy: {
    position: 'absolute',
    left: 16,
    right: 44,
    bottom: 18,
  },
  sceneTitle: {
    color: experienceColors.ink,
    fontSize: 22,
    fontWeight: '900',
  },
  sceneSubtitle: {
    marginTop: 4,
    color: experienceColors.muted,
    fontSize: 14,
    fontWeight: '700',
  },
  playBadge: {
    position: 'absolute',
    right: 12,
    bottom: 18,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: experienceColors.line,
  },
  recentRow: {
    minHeight: 92,
    borderRadius: 24,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: experienceColors.lineSoft,
    backgroundColor: 'rgba(255,255,255,0.07)',
  },
  recentThumb: {
    width: 96,
    height: 66,
    borderRadius: 14,
  },
  recentText: {
    flex: 1,
  },
  recentTitle: {
    color: experienceColors.ink,
    fontSize: 19,
    fontWeight: '900',
  },
  recentSubtitle: {
    marginTop: 5,
    color: experienceColors.faint,
    lineHeight: 20,
    fontWeight: '700',
  },
  rowAction: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  miniPlayer: {
    minHeight: 94,
    borderRadius: 28,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(18,18,18,0.84)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: experienceColors.line,
  },
  miniThumb: {
    width: 58,
    height: 58,
    borderRadius: 14,
  },
  miniText: {
    flex: 1,
    gap: 10,
  },
  miniTitle: {
    color: experienceColors.ink,
    fontSize: 16,
    fontWeight: '900',
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.20)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
    backgroundColor: '#BFE6C0',
  },
  playerButton: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: experienceColors.line,
  },
  playerButtonQuiet: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
