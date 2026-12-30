import * as Clipboard from 'expo-clipboard';
import Constants from 'expo-constants';
import { Image } from 'expo-image';
import * as Linking from 'expo-linking';
import { useRouter } from 'expo-router';
import {
  BookOpen,
  ClipboardCheck,
  CloudDownload,
  Download,
  Eraser,
  ExternalLink,
  FileJson,
  FileText,
  Info,
  Mail,
  Moon,
  Share2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Sun,
  Trash2,
  Upload,
  X,
} from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getRepository } from '@/src/db';
import { usePwaInstall } from '@/src/hooks/usePwaInstall';
import {
  exportJsonBackup,
  exportMarkdownArchive,
  pickAndImportJsonBackup,
} from '@/src/services/backupService';
import {
  checkAndApplyOtaUpdate,
  getOtaChannelInfo,
} from '@/src/services/otaUpdate';
import { openStoreRatingPage } from '@/src/services/storeReview';
import { useAppStore } from '@/src/store/useAppStore';
import { useEditorialTheme } from '@/src/theme/ThemeProvider';
import type { OpenLinkBehavior, ThemePreference } from '@/src/types/models';
import {
  triggerLightHaptic,
  triggerMediumHaptic,
  triggerSelectionHaptic,
  triggerSuccessHaptic,
} from '@/src/utils/haptics';

const APP_VERSION = Constants.expoConfig?.version ?? '1.0.0';
const BACKUP_REMINDER_POST_THRESHOLD = 20;
const BACKUP_REMINDER_AGE_MS = 30 * 24 * 60 * 60 * 1000;

function formatBackupDateZh(ts?: number): string {
  if (!ts) return '尚未備份';
  const d = new Date(ts);
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

export default function SettingsScreen() {
  const router = useRouter();
  const { colors, fonts, radii, cardShadow } = useEditorialTheme();

  const preferences = useAppStore((s) => s.preferences);
  const counts = useAppStore((s) => s.counts);
  const tags = useAppStore((s) => s.tags);
  const updatePreferences = useAppStore((s) => s.updatePreferences);
  const refreshAll = useAppStore((s) => s.refreshAll);
  const seedSamplePosts = useAppStore((s) => s.seedSamplePosts);
  const captureThreadsUrl = useAppStore((s) => s.captureThreadsUrl);
  const checkpointDatabase = useAppStore((s) => s.checkpointDatabase);
  const clearAllData = useAppStore((s) => s.clearAllData);
  const showToast = useAppStore((s) => s.showToast);

  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);
  const [confirmClearData, setConfirmClearData] = useState(false);
  const otaInfo = getOtaChannelInfo();
  const isWeb = Platform.OS === 'web';
  const pwa = usePwaInstall();

  const handleInstallPwa = async () => {
    if (pwa.isStandalone) {
      showToast({ message: '已處於獨立應用程式模式' });
      return;
    }
    if (pwa.canPromptInstall) {
      const outcome = await pwa.triggerInstall();
      if (outcome === 'accepted') {
        showToast({ message: '已加入桌面' });
      }
      return;
    }
    if (pwa.isIosSafari) {
      showToast({ message: '請點 Safari「分享」→「加入主畫面」' });
      return;
    }
    showToast({ message: '請點網址列右側的安裝圖示加入桌面' });
  };

  const handleCheckOta = async () => {
    if (busyAction) return;
    setBusyAction('ota');
    try {
      const result = await checkAndApplyOtaUpdate();
      if (result.status === 'up_to_date') {
        triggerSuccessHaptic();
      }
      showToast({ message: result.message });
    } finally {
      setBusyAction(null);
    }
  };

  const handleThemeSelect = async (mode: ThemePreference) => {
    triggerSelectionHaptic();
    await updatePreferences({ themePreference: mode });
  };

  const handleOpenBehaviorSelect = async (behavior: OpenLinkBehavior) => {
    triggerSelectionHaptic();
    await updatePreferences({ openLinkBehavior: behavior });
  };

  const handleExportJson = async () => {
    if (busyAction) return;
    setBusyAction('json');
    try {
      const filename = await exportJsonBackup(getRepository());
      await updatePreferences({ lastBackupAt: Date.now() });
      triggerSuccessHaptic();
      showToast({ message: `已匯出備份：${filename}` });
    } catch (err) {
      showToast({
        message: err instanceof Error ? err.message : '匯出 JSON 失敗',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleExportMarkdown = async () => {
    if (busyAction) return;
    setBusyAction('md');
    try {
      const filename = await exportMarkdownArchive(getRepository());
      triggerSuccessHaptic();
      showToast({ message: `已匯出筆記：${filename}` });
    } catch (err) {
      showToast({
        message: err instanceof Error ? err.message : '匯出 Markdown 失敗',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleImportJson = async () => {
    if (busyAction) return;
    setBusyAction('import');
    try {
      const summary = await pickAndImportJsonBackup(getRepository());
      if (summary) {
        await refreshAll();
        triggerSuccessHaptic();
        showToast({
          message: `還原完成：新增 ${summary.addedPosts} 篇（略過重複 ${summary.skippedDuplicates} 篇）`,
        });
      }
    } catch (err) {
      showToast({
        message: err instanceof Error ? err.message : '匯入備份檔失敗',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleSeedSamples = async () => {
    const added = await seedSamplePosts();
    triggerSuccessHaptic();
    showToast({
      message: added > 0 ? `已放入 ${added} 篇示範藏文` : '示範藏文已在書庫中',
    });
    if (added > 0) {
      router.navigate('/(tabs)');
    }
  };

  const handleSimulateShare = async () => {
    const stamp = Date.now().toString(36).slice(-4);
    const simulatedUrl = `https://www.threads.com/@editorial.reader/post/DemoShare${stamp}`;
    router.navigate('/(tabs)');
    await captureThreadsUrl(simulatedUrl, 'share');
  };

  const handleContactDeveloper = async () => {
    const supportEmail = 'forgeminipro4159@gmail.com';
    const subject = encodeURIComponent(`脆箋 v${APP_VERSION} 問題回報與建議`);
    const platformLabel = `${Platform.OS} ${String(Platform.Version ?? '')}`.trim();
    const body = encodeURIComponent(
      `你好，我想回報／建議以下事項：\n\n（請在此輸入你的使用心得、遇到的問題或希望新增的功能）\n\n---\n裝置參考資訊（協助除錯，不含任何個人貼文）：\n• App 版本：v${APP_VERSION}\n• 系統平台：${platformLabel}\n• 本機收藏：${counts.all} 篇・${tags.length} 個標籤\n`
    );
    const mailUrl = `mailto:${supportEmail}?subject=${subject}&body=${body}`;
    try {
      await Linking.openURL(mailUrl);
    } catch {
      await Clipboard.setStringAsync(supportEmail);
      showToast({
        message: `找不到郵件 App，已複製信箱 ${supportEmail} 到剪貼簿`,
      });
    }
  };

  const handleRateApp = async () => {
    triggerLightHaptic();
    const result = await openStoreRatingPage();
    if (result === 'failed') {
      showToast({ message: '暫時無法開啟商店頁面' });
    }
  };

  const handleClearImageCache = async () => {
    if (busyAction) return;
    setBusyAction('cache');
    try {
      await Promise.allSettled([
        Image.clearDiskCache(),
        Image.clearMemoryCache(),
        checkpointDatabase(),
      ]);
      triggerSuccessHaptic();
      showToast({
        message: '已清理圖片快取並整理資料庫，收藏與小夥伴皆不受影響',
      });
    } finally {
      setBusyAction(null);
    }
  };

  const handleClearAll = async () => {
    if (!confirmClearData) {
      triggerLightHaptic();
      setConfirmClearData(true);
      setTimeout(() => setConfirmClearData(false), 5000);
      return;
    }
    triggerMediumHaptic();
    await clearAllData();
    setConfirmClearData(false);
    showToast({ message: '已清空本機書庫所有藏文與標籤' });
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: colors.bgCanvas }]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={styles.innerContainer}>
          {/* Clean Editorial Header */}
          <View style={styles.header}>
            <Text
              style={[
                styles.title,
                { color: colors.textPrimary, fontFamily: fonts.serifBold, fontWeight: '700' },
              ]}
            >
              書庫設定
            </Text>
            <Text
              style={[
                styles.summaryLine,
                { color: colors.textSecondary, fontFamily: fonts.sansRegular },
              ]}
            >
              純本機私密保存 · 共收錄 {counts.all} 篇好文、{tags.length} 組標籤
            </Text>
          </View>

          {/* Gentle Backup Reminder when library >= 20 posts and unbacked-up for 30+ days */}
          {counts.all >= BACKUP_REMINDER_POST_THRESHOLD &&
          (!preferences.lastBackupAt ||
            Date.now() - preferences.lastBackupAt >= BACKUP_REMINDER_AGE_MS) ? (
            <View
              style={[
                styles.backupAlertCard,
                {
                  backgroundColor: colors.accentSoft,
                  borderColor: colors.accent,
                  borderRadius: radii.lg,
                },
              ]}
            >
              <View style={{ flex: 1, gap: 2 }}>
                <Text
                  style={[
                    styles.rowTitle,
                    { color: colors.accent, fontFamily: fonts.sansBold, fontWeight: '700' },
                  ]}
                >
                  {preferences.lastBackupAt
                    ? '距離上次備份已超過 30 天'
                    : `已收錄 ${counts.all} 篇好文，建議先備份一次`}
                </Text>
                <Text
                  style={[
                    styles.rowDesc,
                    { color: colors.textSecondary, fontFamily: fonts.sansRegular },
                  ]}
                >
                  資料僅存於本機，匯出 JSON 存到雲端硬碟換機更安心
                </Text>
              </View>
              <Pressable
                onPress={() => void handleExportJson()}
                disabled={busyAction === 'json'}
                style={({ pressed }) => [
                  styles.backupAlertBtn,
                  {
                    backgroundColor: colors.accent,
                    borderRadius: radii.pill,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.backupAlertBtnText,
                    { color: colors.textOnAccent, fontFamily: fonts.sansBold, fontWeight: '700' },
                  ]}
                >
                  {busyAction === 'json' ? '匯出中…' : '立即備份'}
                </Text>
              </Pressable>
            </View>
          ) : null}

          {/* Appearance */}
          <SectionLabel title="紙色與外觀" />
          <View
            style={[
              styles.card,
              cardShadow,
              {
                backgroundColor: colors.bgCard,
                borderColor: colors.borderSubtle,
                borderBottomColor: colors.borderStrong,
                borderRadius: radii.lg,
              },
            ]}
          >
            <View style={styles.themeRow}>
              <ThemeOption
                label="隨系統切換"
                icon={<Smartphone size={16} color={colors.textSecondary} />}
                active={preferences.themePreference === 'system'}
                onPress={() => void handleThemeSelect('system')}
              />
              <ThemeOption
                label="日讀暖和紙"
                icon={<Sun size={16} color={colors.star} />}
                active={preferences.themePreference === 'light'}
                onPress={() => void handleThemeSelect('light')}
              />
              <ThemeOption
                label="夜讀暖炭墨"
                icon={<Moon size={16} color={colors.accent} />}
                active={preferences.themePreference === 'dark'}
                onPress={() => void handleThemeSelect('dark')}
              />
            </View>
          </View>

          {/* Capture & Open Behavior */}
          <SectionLabel title="收納偏好" />
          <View
            style={[
              styles.card,
              cardShadow,
              {
                backgroundColor: colors.bgCard,
                borderColor: colors.borderSubtle,
                borderBottomColor: colors.borderStrong,
                borderRadius: radii.lg,
              },
            ]}
          >
            {!isWeb ? (
              <>
                <View style={styles.settingRow}>
                  <View style={styles.settingIcon}>
                    <ClipboardCheck size={17} color={colors.accent} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={[
                        styles.rowTitle,
                        { color: colors.textPrimary, fontFamily: fonts.sansMedium },
                      ]}
                    >
                      偵測剪貼簿連結
                    </Text>
                    <Text
                      style={[
                        styles.rowDesc,
                        { color: colors.textMuted, fontFamily: fonts.sansRegular },
                      ]}
                    >
                      切回 App 時自動提示收藏剪貼簿中的 Threads 網址
                    </Text>
                  </View>
                  <Switch
                    value={preferences.clipboardAutoDetect}
                    onValueChange={(value) =>
                      void updatePreferences({ clipboardAutoDetect: value })
                    }
                    trackColor={{ false: colors.borderStrong, true: colors.accent }}
                    thumbColor="#FFFFFF"
                  />
                </View>

                <View
                  style={[styles.divider, { backgroundColor: colors.borderSubtle }]}
                />
              </>
            ) : null}

            <View style={styles.settingRow}>
              <View style={styles.settingIcon}>
                <Sparkles size={17} color={colors.accent} />
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    styles.rowTitle,
                    { color: colors.textPrimary, fontFamily: fonts.sansMedium },
                  ]}
                >
                  顯示紙藝小夥伴
                </Text>
                <Text
                  style={[
                    styles.rowDesc,
                    { color: colors.textMuted, fontFamily: fonts.sansRegular },
                  ]}
                >
                  收納與寫筆記可集紙箋；關閉即為極簡純文字書庫
                </Text>
              </View>
              <Switch
                value={preferences.companionsEnabled !== false}
                onValueChange={(value) => {
                  triggerLightHaptic();
                  void updatePreferences({ companionsEnabled: value });
                }}
                trackColor={{ false: colors.borderStrong, true: colors.accent }}
                thumbColor="#FFFFFF"
              />
            </View>

            {!isWeb ? (
              <>
                <View
                  style={[styles.divider, { backgroundColor: colors.borderSubtle }]}
                />

                <View style={styles.openBehaviorWrap}>
                  <View style={styles.settingRowCompact}>
                    <View style={styles.settingIcon}>
                      <ExternalLink size={17} color={colors.accent} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text
                        style={[
                          styles.rowTitle,
                          { color: colors.textPrimary, fontFamily: fonts.sansMedium },
                        ]}
                      >
                        開啟原文方式
                      </Text>
                      <Text
                        style={[
                          styles.rowDesc,
                          { color: colors.textMuted, fontFamily: fonts.sansRegular },
                        ]}
                      >
                        長按卡片或點「···」可整理標籤與筆記
                      </Text>
                    </View>
                  </View>

                  <View style={styles.behaviorButtons}>
                    <Pressable
                      onPress={() => void handleOpenBehaviorSelect('threads_app')}
                      style={[
                        styles.behaviorPill,
                        {
                          backgroundColor:
                            preferences.openLinkBehavior === 'threads_app'
                              ? colors.accentSoft
                              : colors.bgSurface,
                          borderColor:
                            preferences.openLinkBehavior === 'threads_app'
                              ? colors.accent
                              : 'transparent',
                          borderRadius: radii.md,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.behaviorText,
                          {
                            color:
                              preferences.openLinkBehavior === 'threads_app'
                                ? colors.accent
                                : colors.textSecondary,
                            fontFamily: fonts.sansMedium,
                          },
                        ]}
                      >
                        直開 Threads App
                      </Text>
                    </Pressable>

                    <Pressable
                      onPress={() => void handleOpenBehaviorSelect('in_app_browser')}
                      style={[
                        styles.behaviorPill,
                        {
                          backgroundColor:
                            preferences.openLinkBehavior === 'in_app_browser'
                              ? colors.accentSoft
                              : colors.bgSurface,
                          borderColor:
                            preferences.openLinkBehavior === 'in_app_browser'
                              ? colors.accent
                              : 'transparent',
                          borderRadius: radii.md,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.behaviorText,
                          {
                            color:
                              preferences.openLinkBehavior === 'in_app_browser'
                                ? colors.accent
                                : colors.textSecondary,
                            fontFamily: fonts.sansMedium,
                          },
                        ]}
                      >
                        內建瀏覽器開啟
                      </Text>
                    </Pressable>
                  </View>
                </View>
              </>
            ) : null}
          </View>

          {/* Local Backup & Export */}
          <SectionLabel
            title={`資料備份與攜出 · 上次備份：${formatBackupDateZh(preferences.lastBackupAt)}`}
          />
          <View
            style={[
              styles.card,
              cardShadow,
              {
                backgroundColor: colors.bgCard,
                borderColor: colors.borderSubtle,
                borderBottomColor: colors.borderStrong,
                borderRadius: radii.lg,
              },
            ]}
          >
            <ActionRow
              icon={<FileJson size={17} color={colors.accent} />}
              title="匯出 JSON 完整備份"
              subtitle="保存所有藏文、標籤、筆記與紙藝夥伴進度"
              trailing={<Download size={16} color={colors.textMuted} />}
              disabled={busyAction !== null}
              onPress={() => void handleExportJson()}
            />
            <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />
            <ActionRow
              icon={<FileText size={17} color={colors.sage} />}
              title="匯出 Markdown 讀書文稿"
              subtitle="適合攜入 Obsidian、Notion 等個人知識庫"
              trailing={<Download size={16} color={colors.textMuted} />}
              disabled={busyAction !== null}
              onPress={() => void handleExportMarkdown()}
            />
            <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />
            <ActionRow
              icon={<Upload size={17} color={colors.star} />}
              title="匯入 JSON 備份還原"
              subtitle="自動略過重複貼文，安心合併不覆蓋現有書庫"
              trailing={<Upload size={16} color={colors.textMuted} />}
              disabled={busyAction !== null}
              onPress={() => void handleImportJson()}
            />
            <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />
            <ActionRow
              icon={<Eraser size={17} color={colors.textSecondary} />}
              title={busyAction === 'cache' ? '清理快取中…' : '清理圖片快取'}
              subtitle="釋放已瀏覽貼文縮圖佔用的暫存空間，不影響任何藏文"
              disabled={busyAction !== null}
              onPress={() => void handleClearImageCache()}
            />
          </View>

          <Text
            style={[
              styles.backupNote,
              { color: colors.textMuted, fontFamily: fonts.sansRegular },
            ]}
          >
            {isWeb
              ? '資料僅儲存在本機瀏覽器。可透過 JSON 備份在電腦與手機間轉移。'
              : '支援 Android 系統自動備份；跨系統換機請匯出 JSON 備份檔。'}
          </Text>

          {/* About & Support */}
          <SectionLabel title="關於脆箋" />
          <View
            style={[
              styles.card,
              cardShadow,
              {
                backgroundColor: colors.bgCard,
                borderColor: colors.borderSubtle,
                borderBottomColor: colors.borderStrong,
                borderRadius: radii.lg,
              },
            ]}
          >
            {isWeb ? (
              <ActionRow
                icon={<Smartphone size={17} color={colors.sage} />}
                title={
                  pwa.isStandalone
                    ? '已安裝為獨立應用程式'
                    : pwa.canPromptInstall
                      ? '安裝至桌面'
                      : '安裝至桌面／主畫面'
                }
                subtitle={
                  pwa.isStandalone
                    ? `網頁版 v${APP_VERSION}`
                    : pwa.isIosSafari
                      ? 'Safari 點「分享」→「加入主畫面」'
                      : '支援桌面瀏覽器與 iPhone 主畫面安裝'
                }
                onPress={() => void handleInstallPwa()}
              />
            ) : (
              <ActionRow
                icon={<CloudDownload size={17} color={colors.sage} />}
                title={busyAction === 'ota' ? '檢查更新中…' : '檢查更新'}
                subtitle={
                  otaInfo.enabled
                    ? `版本 v${APP_VERSION} · 自動接收更新`
                    : `版本 v${APP_VERSION}`
                }
                disabled={busyAction !== null}
                onPress={() => void handleCheckOta()}
              />
            )}
            <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />
            <ActionRow
              icon={<ShieldCheck size={17} color={colors.accent} />}
              title="隱私權政策"
              subtitle="純本機儲存 · 免登入 · 零廣告"
              onPress={() => setPrivacyModalOpen(true)}
            />
            <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />
            <ActionRow
              icon={<Mail size={17} color={colors.textSecondary} />}
              title="問題回報與建議"
              subtitle="寄信給開發者（自動帶入版本資訊）"
              onPress={() => void handleContactDeveloper()}
            />
            <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />
            <ActionRow
              icon={<Star size={17} color={colors.star} />}
              title="在 Google Play 評分"
              subtitle="若覺得實用，歡迎留下星等與回饋"
              trailing={<ExternalLink size={15} color={colors.textMuted} />}
              onPress={() => void handleRateApp()}
            />
            <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />
            <ActionRow
              icon={<Sparkles size={17} color={colors.star} />}
              title="載入示範書庫"
              subtitle="放入 4 篇精選範例，立即體驗滑動收納與全文搜尋"
              onPress={() => void handleSeedSamples()}
            />
            {__DEV__ ? (
              <>
                <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />
                <ActionRow
                  icon={<Share2 size={17} color={colors.accent} />}
                  title="（開發模式）模擬系統分享"
                  subtitle="測試底部快選列"
                  onPress={() => void handleSimulateShare()}
                />
              </>
            ) : null}
            <View style={[styles.divider, { backgroundColor: colors.borderSubtle }]} />
            <ActionRow
              icon={
                <Trash2
                  size={17}
                  color={confirmClearData ? colors.danger : colors.textMuted}
                />
              }
              title={confirmClearData ? '再次點擊確認清空' : '清空本機書庫'}
              subtitle={
                confirmClearData
                  ? '此操作無法復原，建議先匯出 JSON 備份'
                  : '移除裝置上所有藏文、標籤與個人筆記'
              }
              danger={confirmClearData}
              onPress={() => void handleClearAll()}
            />
          </View>

          {/* Share tip + Third-party disclaimer */}
          <View
            style={[
              styles.tipBox,
              {
                backgroundColor: colors.bgSurface,
                borderColor: colors.borderSubtle,
                borderRadius: radii.md,
              },
            ]}
          >
            <BookOpen size={16} color={colors.textSecondary} style={{ marginTop: 2 }} />
            <Text
              style={[
                styles.tipText,
                { color: colors.textSecondary, fontFamily: fonts.sansRegular },
              ]}
            >
              {isWeb
                ? '複製 Threads 連結後，點主頁右上「＋ 收連結」即可收入書庫。'
                : '在 Threads 點「分享 → 脆箋」，免切畫面即可收入書庫。'}
            </Text>
          </View>

          <View style={styles.disclaimerWrap}>
            <Info size={13} color={colors.textMuted} style={{ marginTop: 2 }} />
            <Text
              style={[
                styles.disclaimerText,
                { color: colors.textMuted, fontFamily: fonts.sansRegular },
              ]}
            >
              脆箋 v{APP_VERSION} 為獨立開發之第三方個人整理工具，與 Meta Platforms, Inc. 或 Threads 官方無關。
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Built-in Privacy Policy Modal */}
      <Modal
        visible={privacyModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setPrivacyModalOpen(false)}
      >
        <View style={styles.modalWrap}>
          <Pressable
            style={[styles.modalBackdrop, { backgroundColor: colors.overlay }]}
            onPress={() => setPrivacyModalOpen(false)}
          />
          <View
            style={[
              styles.modalCard,
              {
                backgroundColor: colors.bgCanvas,
                borderColor: colors.borderSubtle,
                borderRadius: radii.xl,
              },
            ]}
          >
            <View style={styles.modalHeader}>
              <Text
                style={[
                  styles.modalTitle,
                  { color: colors.textPrimary, fontFamily: fonts.serifBold, fontWeight: '700' },
                ]}
              >
                脆箋 隱私權政策
              </Text>
              <Pressable onPress={() => setPrivacyModalOpen(false)} hitSlop={10}>
                <X size={18} color={colors.textMuted} />
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              style={styles.modalBodyScroll}
            >
              <Text
                style={[
                  styles.policyBody,
                  { color: colors.textSecondary, fontFamily: fonts.sansRegular },
                ]}
              >
                {`更新日期：2026 年 12 月\n\n1. 資料完全留存於你的裝置\n「脆箋」是一款純本機優先（Local-First）的個人文章整理工具。你收藏的所有 Threads 網址、貼文摘錄、自訂標籤與個人筆記，均僅儲存於你手機本機的 SQLite 資料庫中。我們不會建立使用者帳號，亦不會將你的收藏內容上傳至任何開發者伺服器。\n\n2. 網路連線用途\n本應用僅會在以下兩種情況發起網路連線：\n• 當你主動儲存一則 Threads 連結時，由你的裝置直接讀取該公開網頁的標題與縮圖預覽資訊。\n• 檢查並下載應用程式介面更新（Expo Updates）。\n\n3. 剪貼簿存取說明\n僅在你開啟「自動偵測剪貼簿」開關且主動切換回本應用時，檢查剪貼簿是否包含 Threads 網址；未包含時不會保存或記錄任何剪貼簿內容，你可隨時於設定頁關閉此功能。\n\n4. 備份與資料掌控權\n你隨時可透過設定頁匯出完整的 JSON 或 Markdown 備份檔，或使用「清除本機全部收藏資料」完全刪除本機紀錄。若你的裝置啟用 Android 系統自動備份，資料將依你的 Google 帳號系統設定受 Google 隱私政策保護。\n\n5. 零廣告與零追蹤\n本應用不包含第三方廣告 SDK，亦不追蹤或販售任何個人資訊。`}
              </Text>
            </ScrollView>

            <Pressable
              onPress={() => setPrivacyModalOpen(false)}
              style={[
                styles.modalCloseBtn,
                { backgroundColor: colors.accent, borderRadius: radii.pill },
              ]}
            >
              <Text
                style={[
                  styles.modalCloseText,
                  { color: colors.textOnAccent, fontFamily: fonts.sansBold, fontWeight: '700' },
                ]}
              >
                我知道了
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

function SectionLabel({ title }: { title: string }) {
  const { colors, fonts } = useEditorialTheme();
  return (
    <Text
      style={[
        styles.sectionTitle,
        { color: colors.textSecondary, fontFamily: fonts.sansBold, fontWeight: '700' },
      ]}
    >
      {title}
    </Text>
  );
}

function ThemeOption({
  label,
  icon,
  active,
  onPress,
}: {
  label: string;
  icon: React.ReactNode;
  active: boolean;
  onPress: () => void;
}) {
  const { colors, fonts, radii } = useEditorialTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.themeOption,
        {
          backgroundColor: active ? colors.accentSoft : colors.bgSurface,
          borderColor: active ? colors.accent : 'transparent',
          borderRadius: radii.md,
        },
      ]}
    >
      {icon}
      <Text
        style={[
          styles.themeOptionLabel,
          {
            color: active ? colors.accent : colors.textPrimary,
            fontFamily: active ? fonts.sansBold : fonts.sansMedium,
          },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

function ActionRow({
  icon,
  title,
  subtitle,
  trailing,
  disabled,
  danger,
  onPress,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  trailing?: React.ReactNode;
  disabled?: boolean;
  danger?: boolean;
  onPress: () => void;
}) {
  const { colors, fonts } = useEditorialTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.settingRow,
        danger && { backgroundColor: colors.dangerSoft },
        (pressed || disabled) && { opacity: 0.65 },
      ]}
    >
      <View style={styles.settingIcon}>{icon}</View>
      <View style={{ flex: 1 }}>
        <Text
          style={[
            styles.rowTitle,
            {
              color: danger ? colors.danger : colors.textPrimary,
              fontFamily: danger ? fonts.sansBold : fonts.sansMedium,
            },
          ]}
        >
          {title}
        </Text>
        <Text
          style={[
            styles.rowDesc,
            {
              color: danger ? colors.danger : colors.textMuted,
              fontFamily: fonts.sansRegular,
            },
          ]}
        >
          {subtitle}
        </Text>
      </View>
      {trailing}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 42,
  },
  innerContainer: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    paddingHorizontal: 16,
  },
  header: {
    paddingTop: 14,
    paddingBottom: 14,
    paddingHorizontal: 2,
  },
  title: {
    fontSize: 26,
  },
  summaryLine: {
    fontSize: 13,
    marginTop: 5,
  },
  backupAlertCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 4,
  },
  backupAlertBtn: {
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  backupAlertBtnText: {
    fontSize: 12.5,
  },
  sectionTitle: {
    fontSize: 12.5,
    letterSpacing: 0.5,
    marginTop: 16,
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  card: {
    borderWidth: 1,
    borderBottomWidth: 2,
    overflow: 'hidden',
  },
  themeRow: {
    flexDirection: 'row',
    padding: 10,
    gap: 8,
  },
  themeOption: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 6,
    borderWidth: 1.2,
  },
  themeOptionLabel: {
    fontSize: 12.5,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 12,
  },
  settingRowCompact: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingIcon: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowTitle: {
    fontSize: 14.5,
  },
  rowDesc: {
    fontSize: 12,
    lineHeight: 17.5,
    marginTop: 2,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 60,
  },
  openBehaviorWrap: {
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 12,
  },
  behaviorButtons: {
    flexDirection: 'row',
    gap: 8,
    paddingLeft: 46,
  },
  behaviorPill: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderWidth: 1.2,
    alignItems: 'center',
  },
  behaviorText: {
    fontSize: 12.5,
  },
  backupNote: {
    fontSize: 11.5,
    lineHeight: 17.5,
    paddingHorizontal: 6,
    marginTop: 8,
  },
  tipBox: {
    flexDirection: 'row',
    gap: 10,
    padding: 14,
    borderWidth: 1,
    marginTop: 18,
  },
  tipText: {
    flex: 1,
    fontSize: 12.5,
    lineHeight: 19,
  },
  disclaimerWrap: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 6,
    marginTop: 12,
  },
  disclaimerText: {
    flex: 1,
    fontSize: 11.5,
    lineHeight: 17,
  },
  modalWrap: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 40,
  },
  modalBackdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  modalCard: {
    borderWidth: 1,
    padding: 20,
    maxHeight: '82%',
    gap: 14,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalTitle: {
    fontSize: 19,
  },
  modalBodyScroll: {
    flexGrow: 0,
  },
  policyBody: {
    fontSize: 13.5,
    lineHeight: 22,
  },
  modalCloseBtn: {
    paddingVertical: 11,
    alignItems: 'center',
  },
  modalCloseText: {
    fontSize: 14,
  },
});
