import Constants from 'expo-constants';
import { router } from 'expo-router';
import * as Updates from 'expo-updates';
import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Linking, Modal, PanResponder, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SoftIcon, experienceColors } from '@/components/experience';

const orbSize = 44;
const sideVisibleWidth = 30;
const dragTapThreshold = 5;
const productionApkUrl = 'https://github.com/wangjs-jacky/tide-focus/releases/download/android-v1.0.0/tide-focus-android-v1.0.0.apk';
const previewApkUrl = 'https://github.com/wangjs-jacky/tide-focus/releases/download/android-v1.0.0/tide-focus-android-preview-v1.0.0.apk';

export const DebugFloatingEntry = memo(function DebugFloatingEntry() {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [otaStatus, setOtaStatus] = useState('');
  const [touching, setTouching] = useState(false);
  const pan = useRef(new Animated.ValueXY()).current;
  const initializedRef = useRef(false);
  const appExtra = Constants.expoConfig?.extra?.app as { otaChannel?: string } | undefined;
  const channel = String(Updates.channel || appExtra?.otaChannel || 'embedded');

  useEffect(() => {
    if (initializedRef.current) return;
    const start = {
      x: width - sideVisibleWidth,
      y: Math.max(insets.top + 82, 96),
    };
    pan.setValue(start);
    initializedRef.current = true;
  }, [insets.top, pan, width]);

  const clampY = useCallback((value: number) => {
    const minY = insets.top + 12;
    const maxY = height - insets.bottom - orbSize - 112;
    return Math.min(Math.max(value, minY), Math.max(minY, maxY));
  }, [height, insets.bottom, insets.top]);

  const snapToEdge = useCallback(() => {
    pan.stopAnimation((value) => {
      const target = {
        x: value.x + orbSize / 2 < width / 2 ? -(orbSize - sideVisibleWidth) : width - sideVisibleWidth,
        y: clampY(value.y),
      };
      Animated.spring(pan, {
        toValue: target,
        friction: 8,
        tension: 64,
        useNativeDriver: false,
      }).start();
    });
  }, [clampY, pan, width]);

  const panResponder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dx) > dragTapThreshold || Math.abs(gesture.dy) > dragTapThreshold,
    onPanResponderGrant: () => {
      setTouching(true);
      pan.stopAnimation((value) => {
        pan.setOffset(value);
        pan.setValue({ x: 0, y: 0 });
      });
    },
    onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], { useNativeDriver: false }),
    onPanResponderRelease: (_, gesture) => {
      setTouching(false);
      pan.flattenOffset();
      if (Math.abs(gesture.dx) <= dragTapThreshold && Math.abs(gesture.dy) <= dragTapThreshold) {
        setSheetOpen(true);
        snapToEdge();
        return;
      }
      snapToEdge();
    },
    onPanResponderTerminate: () => {
      setTouching(false);
      pan.flattenOffset();
      snapToEdge();
    },
  }), [pan, snapToEdge]);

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
    <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
      <Animated.View
        {...panResponder.panHandlers}
        accessible
        accessibilityLabel="打开调试入口"
        accessibilityHint="打开版本、OTA 和调试设置面板"
        accessibilityRole="button"
        onAccessibilityTap={() => setSheetOpen(true)}
        testID="debug-floating-entry"
        style={[styles.orbWrap, styles.orb, touching && styles.orbPressed, { transform: pan.getTranslateTransform() }]}
      >
        <SoftIcon name="activity" size={20} />
      </Animated.View>

      <VersionSheet
        visible={sheetOpen}
        channel={channel}
        status={otaStatus}
        onClose={() => setSheetOpen(false)}
        onCheck={checkOta}
        onReload={reloadOta}
        onOpenStats={() => {
          setSheetOpen(false);
          router.push('/stats');
        }}
        onOpenProduction={() => openUrl(productionApkUrl)}
        onOpenPreview={() => openUrl(previewApkUrl)}
      />
    </View>
  );
});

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
        <View style={styles.versionSheet} testID="debug-version-sheet">
          <View style={styles.sheetHandle} />
          <View style={styles.sheetHeader}>
            <View style={styles.sheetIcon}>
              <SoftIcon name="activity" size={23} />
            </View>
            <View style={styles.sheetTitleBlock}>
              <Text style={styles.sheetTitle}>版本与 OTA</Text>
              <Text style={styles.sheetSubtitle}>当前安装包固定读取 {channel} 通道</Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="关闭调试面板" style={styles.closeButton} onPress={onClose}>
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
    <Pressable accessibilityRole="button" testID={`debug-action-${label}`} style={[styles.versionAction, quiet && styles.versionActionQuiet]} onPress={onPress}>
      <SoftIcon name={icon} size={18} color={quiet ? experienceColors.ink : experienceColors.activeText} />
      <Text style={[styles.versionActionText, quiet && styles.versionActionTextQuiet]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  orbWrap: {
    position: 'absolute',
    zIndex: 50,
    elevation: 50,
  },
  orb: {
    width: orbSize,
    height: orbSize,
    borderRadius: orbSize / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(7,10,11,0.64)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.22)',
    shadowColor: '#000',
    shadowOpacity: 0.24,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
  },
  orbPressed: {
    opacity: 0.82,
    transform: [{ scale: 0.96 }],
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
