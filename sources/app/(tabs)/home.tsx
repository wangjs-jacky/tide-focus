import Constants from 'expo-constants';
import { router } from 'expo-router';
import * as Updates from 'expo-updates';
import React, { memo, useMemo, useState } from 'react';
import { Linking, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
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

const productionApkUrl = 'https://github.com/wangjs-jacky/tide-focus/releases/download/android-v1.0.0/tide-focus-android-v1.0.0.apk';
const previewApkUrl = 'https://github.com/wangjs-jacky/tide-focus/releases/download/android-v1.0.0/tide-focus-android-preview-v1.0.0.apk';

function greetingForHour(hour: number) {
  if (hour < 5) return '夜深了';
  if (hour < 11) return '早上好';
  if (hour < 18) return '慢慢来';
  if (hour < 22) return '晚上好';
  return '夜深了';
}

function HomeScreen() {
  const { state, dispatch } = useTide();
  const [versionOpen, setVersionOpen] = useState(false);
  const [otaStatus, setOtaStatus] = useState('');
  const scene = sceneById(state.preferences.selectedSceneId);
  const hour = new Date().getHours();
  const title = useMemo(() => greetingForHour(hour), [hour]);
  const weekdays = ['今', '二', '三', '四', '五', '六', '日'];
  const appExtra = Constants.expoConfig?.extra?.app as { otaChannel?: string } | undefined;
  const channel = String(Updates.channel || appExtra?.otaChannel || 'embedded');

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

  const checkOta = async () => {
    try {
      if (!Updates.isEnabled) {
        setOtaStatus('当前构建未启用 OTA');
        return;
      }
      setOtaStatus('正在检查更新...');
      const result = await Updates.checkForUpdateAsync();
      if (!result.isAvailable) {
        setOtaStatus('已经是最新版本');
        return;
      }
      setOtaStatus('发现更新，正在下载...');
      await Updates.fetchUpdateAsync();
      setOtaStatus('更新已下载，点击重载生效');
    } catch (error) {
      setOtaStatus(error instanceof Error ? error.message : 'OTA 检查失败');
    }
  };

  const reloadOta = async () => {
    try {
      if (!Updates.isEnabled) {
        setOtaStatus('当前构建未启用 OTA');
        return;
      }
      await Updates.reloadAsync();
    } catch (error) {
      setOtaStatus(error instanceof Error ? error.message : '重载失败');
    }
  };

  const openUrl = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch {
      setOtaStatus('无法打开下载链接');
    }
  };

  return (
    <ImmersiveScreen
      background={sceneImages[scene.id]}
      overlay={['rgba(4,10,16,0.04)', 'rgba(4,10,16,0.28)', 'rgba(4,10,16,0.86)']}
      contentStyle={styles.content}
    >
      <View style={styles.topBar}>
        <Pressable accessibilityRole="button" style={styles.channelPill} onPress={() => setVersionOpen(true)}>
          <SoftIcon name="activity" size={16} />
          <Text style={styles.channelText}>{channel}</Text>
        </Pressable>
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
          <Pressable accessibilityRole="button" style={styles.profile} onPress={() => setVersionOpen(true)}>
            <SoftIcon name="info" size={21} />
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

      <VersionSheet
        visible={versionOpen}
        channel={channel}
        status={otaStatus}
        onClose={() => setVersionOpen(false)}
        onCheck={checkOta}
        onReload={reloadOta}
        onOpenStats={() => {
          setVersionOpen(false);
          router.push('/stats');
        }}
        onOpenProduction={() => openUrl(productionApkUrl)}
        onOpenPreview={() => openUrl(previewApkUrl)}
      />
    </ImmersiveScreen>
  );
}

export default memo(HomeScreen);

function VersionSheet({
  visible,
  channel,
  status,
  onClose,
  onCheck,
  onReload,
  onOpenStats,
  onOpenProduction,
  onOpenPreview,
}: {
  visible: boolean;
  channel: string;
  status: string;
  onClose: () => void;
  onCheck: () => void;
  onReload: () => void;
  onOpenStats: () => void;
  onOpenProduction: () => void;
  onOpenPreview: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalBackdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={styles.versionSheet}>
          <View style={styles.sheetHandle} />
          <View style={styles.sheetHeader}>
            <View style={styles.sheetIcon}>
              <SoftIcon name="activity" size={23} />
            </View>
            <View style={styles.sheetTitleBlock}>
              <Text style={styles.sheetTitle}>版本与 OTA</Text>
              <Text style={styles.sheetSubtitle}>当前安装包固定读取 {channel} 通道</Text>
            </View>
            <Pressable accessibilityRole="button" style={styles.closeButton} onPress={onClose}>
              <SoftIcon name="x" size={21} />
            </Pressable>
          </View>

          <View style={styles.versionRows}>
            <InfoChip label="channel" value={channel} />
            <InfoChip label="runtime" value={Updates.runtimeVersion || 'unknown'} />
            <InfoChip label="update" value={Updates.updateId ? Updates.updateId.slice(0, 8) : 'embedded'} />
          </View>

          <Text style={styles.channelHint}>
            Expo channel 由安装包决定。要切到 preview 或 production，请安装对应 APK；热更新检查只会拉取当前通道。
          </Text>

          <View style={styles.sheetActions}>
            <VersionAction label="检查更新" icon="download-cloud" onPress={onCheck} />
            <VersionAction label="重载更新" icon="refresh-cw" onPress={onReload} quiet />
          </View>
          <View style={styles.sheetActions}>
            <VersionAction label="统计与设置" icon="bar-chart-2" onPress={onOpenStats} quiet />
          </View>
          <View style={styles.sheetActions}>
            <VersionAction label="Production APK" icon="smartphone" onPress={onOpenProduction} quiet />
            <VersionAction label="Preview APK" icon="smartphone" onPress={onOpenPreview} quiet />
          </View>

          {status ? <Text style={styles.otaStatus}>{status}</Text> : null}
        </View>
      </View>
    </Modal>
  );
}

function InfoChip({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoChip}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue} numberOfLines={1}>{value}</Text>
    </View>
  );
}

function VersionAction({
  label,
  icon,
  onPress,
  quiet,
}: {
  label: string;
  icon: string;
  onPress: () => void;
  quiet?: boolean;
}) {
  return (
    <Pressable accessibilityRole="button" style={[styles.versionAction, quiet && styles.versionActionQuiet]} onPress={onPress}>
      <SoftIcon name={icon} size={18} color={quiet ? experienceColors.ink : experienceColors.activeText} />
      <Text style={[styles.versionActionText, quiet && styles.versionActionTextQuiet]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: {
    justifyContent: 'space-between',
  },
  topBar: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  channelPill: {
    maxWidth: 140,
    minHeight: 42,
    borderRadius: 21,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(7,10,11,0.26)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: experienceColors.hairline,
  },
  channelText: {
    color: experienceColors.ink,
    fontSize: 13,
    fontWeight: '800',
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
  profile: {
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
  modalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.44)',
  },
  versionSheet: {
    marginHorizontal: 14,
    marginBottom: 16,
    borderRadius: 32,
    padding: 18,
    backgroundColor: 'rgba(9,12,13,0.96)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: experienceColors.hairline,
    gap: 16,
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: 'rgba(255,255,255,0.28)',
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sheetIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: experienceColors.hairline,
  },
  sheetTitleBlock: {
    flex: 1,
    gap: 3,
  },
  sheetTitle: {
    color: experienceColors.ink,
    fontSize: 20,
    fontWeight: '900',
  },
  sheetSubtitle: {
    color: experienceColors.faint,
    fontSize: 13,
    fontWeight: '700',
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  versionRows: {
    flexDirection: 'row',
    gap: 8,
  },
  infoChip: {
    flex: 1,
    minHeight: 58,
    borderRadius: 18,
    paddingHorizontal: 12,
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: experienceColors.lineSoft,
  },
  infoLabel: {
    color: experienceColors.faint,
    fontSize: 11,
    fontWeight: '800',
  },
  infoValue: {
    marginTop: 4,
    color: experienceColors.ink,
    fontSize: 14,
    fontWeight: '800',
  },
  channelHint: {
    color: experienceColors.muted,
    fontSize: 13,
    lineHeight: 20,
    fontWeight: '700',
  },
  sheetActions: {
    flexDirection: 'row',
    gap: 10,
  },
  versionAction: {
    flex: 1,
    minHeight: 50,
    borderRadius: 25,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: experienceColors.active,
  },
  versionActionQuiet: {
    backgroundColor: 'rgba(255,255,255,0.09)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: experienceColors.lineSoft,
  },
  versionActionText: {
    color: experienceColors.activeText,
    fontSize: 14,
    fontWeight: '900',
  },
  versionActionTextQuiet: {
    color: experienceColors.ink,
  },
  otaStatus: {
    color: experienceColors.sea,
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '800',
  },
});
