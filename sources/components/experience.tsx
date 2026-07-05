import { Feather } from '@expo/vector-icons';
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
  pageDark: '#050707',
  pageSoft: '#0D1212',
  ink: '#FBFAF2',
  muted: 'rgba(251,250,242,0.72)',
  faint: 'rgba(251,250,242,0.44)',
  hairline: 'rgba(251,250,242,0.16)',
  glass: 'rgba(255,255,255,0.10)',
  glassStrong: 'rgba(255,255,255,0.18)',
  glassDark: 'rgba(5,8,9,0.58)',
  line: 'rgba(255,255,255,0.20)',
  lineSoft: 'rgba(255,255,255,0.10)',
  amber: '#D9B27A',
  sage: '#B8C7AD',
  sea: '#A7C2CB',
  active: '#F4F2EA',
  activeText: '#0B1112',
};

type IconName = keyof typeof Feather.glyphMap;

const iconAliases: Record<string, IconName> = {
  'body-outline': 'user',
  'book-outline': 'book-open',
  'cloud-outline': 'cloud',
  'document-text-outline': 'file-text',
  'ellipse-outline': 'circle',
  'flower-outline': 'aperture',
  'grid-outline': 'grid',
  'leaf-outline': 'feather',
  'list': 'list',
  'moon-outline': 'moon',
  'pause': 'pause',
  'play': 'play',
  'pulse-outline': 'activity',
  'radio-button-on-outline': 'circle',
  'radio-outline': 'radio',
  'rainy-outline': 'cloud-rain',
  'star': 'star',
  'trail-sign-outline': 'navigation',
  'timer': 'clock',
  'volume-high-outline': 'volume-2',
  'volume-mute-outline': 'volume-x',
  'water-outline': 'droplet',
};

export function resolveExperienceIcon(icon?: string): IconName {
  if (!icon) return 'circle';
  return iconAliases[icon] || ((icon in Feather.glyphMap ? icon : 'circle') as IconName);
}

export function SoftIcon({
  name,
  size = 24,
  color = experienceColors.ink,
}: {
  name?: string;
  size?: number;
  color?: string;
}) {
  return <Feather name={resolveExperienceIcon(name)} size={size} color={color} />;
}

export function ImmersiveScreen({
  background,
  children,
  overlay = ['rgba(5,8,10,0.02)', 'rgba(5,8,10,0.26)', 'rgba(5,8,10,0.82)'],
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
        <Feather
          name={resolveExperienceIcon(icon)}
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
  onActionPress,
}: {
  title: string;
  action?: string;
  onActionPress?: () => void;
}) {
  return (
    <View style={experienceStyles.sectionHeader}>
      <Text style={experienceStyles.sectionTitle}>{title}</Text>
      {action ? (
        <Pressable
          accessibilityRole={onActionPress ? 'button' : undefined}
          disabled={!onActionPress}
          onPress={onActionPress}
          style={({ pressed }) => [onActionPress && experienceStyles.sectionActionButton, pressed && experienceStyles.pressed]}
        >
          <Text style={experienceStyles.sectionAction}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function GlassPanel({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[experienceStyles.glassPanel, style]}>{children}</View>;
}

export function ActionButton({
  label,
  icon,
  onPress,
  tone = 'primary',
  disabled,
  style,
}: {
  label: string;
  icon?: string;
  onPress: () => void;
  tone?: 'primary' | 'quiet' | 'danger';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const primary = tone === 'primary';
  const danger = tone === 'danger';
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        experienceStyles.actionButton,
        primary && experienceStyles.actionButtonPrimary,
        danger && experienceStyles.actionButtonDanger,
        disabled && experienceStyles.actionButtonDisabled,
        pressed && !disabled && experienceStyles.pressed,
        style,
      ]}
    >
      {icon ? <SoftIcon name={icon} size={18} color={primary ? experienceColors.activeText : experienceColors.ink} /> : null}
      <Text style={[experienceStyles.actionButtonText, primary && experienceStyles.actionButtonTextPrimary]}>{label}</Text>
    </Pressable>
  );
}

export function MetricCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: string;
}) {
  return (
    <View style={experienceStyles.metricCard}>
      <View style={experienceStyles.metricIcon}>
        <SoftIcon name={icon} size={20} />
      </View>
      <Text style={experienceStyles.metricValue}>{value}</Text>
      <Text style={experienceStyles.metricLabel}>{label}</Text>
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
        <SoftIcon name={item.icon} size={31} />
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
      <SoftIcon name={item.icon} size={25} />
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
        <SoftIcon name="play" size={18} />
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
  trailing?: IconName | 'menu' | 'ellipsis-vertical';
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
        <SoftIcon name={trailing === 'menu' || trailing === 'ellipsis-vertical' ? 'more-vertical' : trailing} size={20} />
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
        <SoftIcon name={playing ? 'pause' : 'play'} size={25} />
      </Pressable>
      {onMenu ? (
        <Pressable accessibilityRole="button" style={experienceStyles.playerButtonQuiet} onPress={onMenu}>
          <SoftIcon name="list" size={22} />
        </Pressable>
      ) : null}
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
    paddingTop: 20,
    paddingBottom: 132,
  },
  darkContent: {
    paddingHorizontal: 18,
    paddingTop: 22,
    paddingBottom: 146,
    gap: 20,
  },
  pill: {
    minHeight: 50,
    paddingHorizontal: 19,
    borderRadius: 25,
    backgroundColor: 'rgba(255,255,255,0.11)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: experienceColors.hairline,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  pillCompact: {
    minHeight: 42,
    paddingHorizontal: 15,
  },
  pillActive: {
    backgroundColor: experienceColors.active,
    borderColor: 'rgba(255,255,255,0.62)',
  },
  pillText: {
    color: experienceColors.ink,
    fontSize: 15,
    fontWeight: '700',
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
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '900',
  },
  sectionAction: {
    color: experienceColors.faint,
    fontSize: 14,
    fontWeight: '800',
  },
  sectionActionButton: {
    minHeight: 36,
    justifyContent: 'center',
    paddingLeft: 12,
  },
  glassPanel: {
    borderRadius: 28,
    padding: 16,
    backgroundColor: 'rgba(8,13,15,0.58)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: experienceColors.lineSoft,
  },
  actionButton: {
    minHeight: 54,
    borderRadius: 27,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: experienceColors.lineSoft,
  },
  actionButtonPrimary: {
    backgroundColor: experienceColors.active,
    borderColor: 'rgba(255,255,255,0.62)',
  },
  actionButtonDanger: {
    backgroundColor: 'rgba(199,83,69,0.22)',
    borderColor: 'rgba(255,160,140,0.28)',
  },
  actionButtonDisabled: {
    opacity: 0.42,
  },
  actionButtonText: {
    color: experienceColors.ink,
    fontSize: 16,
    fontWeight: '900',
  },
  actionButtonTextPrimary: {
    color: experienceColors.activeText,
  },
  metricCard: {
    flex: 1,
    minHeight: 118,
    borderRadius: 24,
    padding: 14,
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.09)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: experienceColors.lineSoft,
  },
  metricIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.10)',
  },
  metricValue: {
    color: experienceColors.ink,
    fontSize: 28,
    lineHeight: 32,
    fontWeight: '900',
  },
  metricLabel: {
    color: experienceColors.faint,
    fontSize: 13,
    fontWeight: '800',
  },
  shelf: {
    gap: 12,
    paddingRight: 26,
  },
  suggestionCard: {
    width: 156,
    height: 142,
    borderRadius: 30,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: experienceColors.hairline,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 14,
  },
  roundIcon: {
    width: 68,
    height: 68,
    borderRadius: 34,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: experienceColors.line,
  },
  suggestionTitle: {
    color: experienceColors.ink,
    fontSize: 18,
    fontWeight: '800',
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
    minHeight: 96,
    borderRadius: 28,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: experienceColors.lineSoft,
    backgroundColor: 'rgba(8,13,15,0.58)',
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
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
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
