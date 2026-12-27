import { FlashList, type FlashListRef } from '@shopify/flash-list';
import { Image } from 'expo-image';
import {
  Archive,
  ArrowDownUp,
  BookMarked,
  CheckSquare,
  NotebookPen,
  Plus,
  Search,
  Sparkles,
  UserRound,
  X,
} from 'lucide-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  type LayoutChangeEvent,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AddLinkModal } from '@/src/components/AddLinkModal';
import { ClipboardBanner } from '@/src/components/ClipboardBanner';
import { CompanionBadge } from '@/src/components/CompanionBadge';
import { CompanionDeskCard } from '@/src/components/CompanionDeskCard';
import { CompanionStudioModal } from '@/src/components/CompanionStudioModal';
import { ImageLightboxModal } from '@/src/components/ImageLightboxModal';
import { PostCard } from '@/src/components/PostCard';
import { PostEditSheet } from '@/src/components/PostEditSheet';
import { QuickSaveBar } from '@/src/components/QuickSaveBar';
import { RevisitCapsuleModal } from '@/src/components/RevisitCapsuleModal';
import { SecretCompanionUnlockModal } from '@/src/components/SecretCompanionUnlockModal';
import { ShareCardModal, type ShareCardTarget } from '@/src/components/ShareCardModal';
import { StrollingCompanion } from '@/src/components/StrollingCompanion';
import { TagPill } from '@/src/components/TagPill';
import type { CompanionDefinition } from '@/src/services/companions';
import { openThreadsPost } from '@/src/services/openThreads';
import { useAppStore } from '@/src/store/useAppStore';
import { useEditorialTheme } from '@/src/theme/ThemeProvider';
import type { FeedTab, SavedPost, SortOrder } from '@/src/types/models';
import {
  triggerLightHaptic,
  triggerSelectionHaptic,
  triggerSuccessHaptic,
} from '@/src/utils/haptics';

const APP_ICON = require('@/assets/images/brand-stamp.png');

const STATUS_TABS: Array<{ key: FeedTab; label: string }> = [
  { key: 'inbox', label: '待整理' },
  { key: 'all', label: '全部' },
  { key: 'starred', label: '精選' },
  { key: 'archived', label: '歸檔' },
];

const SORT_OPTIONS: Array<{ key: SortOrder; label: string }> = [
  { key: 'newest', label: '最新收藏' },
  { key: 'oldest', label: '最早收藏' },
  { key: 'updated', label: '最近編輯' },
];

export default function FeedScreen() {
  const { colors, fonts, radii, cardShadow, floatingShadow } = useEditorialTheme();
  const [showFilterTray, setShowFilterTray] = useState(false);
  const [batchMode, setBatchMode] = useState(false);
  const [selectedPostIds, setSelectedPostIds] = useState<string[]>([]);
  const [batchNewTag, setBatchNewTag] = useState('');
  const [lightboxPost, setLightboxPost] = useState<SavedPost | null>(null);
  const [revisitData, setRevisitData] = useState<{
    post: SavedPost;
    pointsAwarded: number;
  } | null>(null);
  const [shareCardTarget, setShareCardTarget] = useState<ShareCardTarget | null>(null);
  const [secretUnlocked, setSecretUnlocked] = useState<CompanionDefinition | null>(null);
  const searchInputRef = useRef<React.ComponentRef<typeof TextInput> | null>(null);
  const flashListRef = useRef<FlashListRef<SavedPost> | null>(null);
  const handledWebQueryRef = useRef(false);
  const logoTapCountRef = useRef(0);
  const logoTapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [headerCollapsed, setHeaderCollapsed] = useState(false);
  const headerCollapsedRef = useRef(false);
  const scrollY = useSharedValue(0);
  const stampTapScale = useSharedValue(1);
  const tabLayoutsRef = useRef<Partial<Record<FeedTab, { x: number; width: number }>>>({});
  const [hasMeasuredActiveTab, setHasMeasuredActiveTab] = useState(false);
  const inkLineX = useSharedValue(0);
  const inkLineWidth = useSharedValue(0);

  const posts = useAppStore((s) => s.posts);
  const counts = useAppStore((s) => s.counts);
  const tags = useAppStore((s) => s.tags);
  const isLoading = useAppStore((s) => s.isLoading);
  const activeTab = useAppStore((s) => s.activeTab);
  const selectedTagId = useAppStore((s) => s.selectedTagId);
  const selectedAuthorHandle = useAppStore((s) => s.selectedAuthorHandle);
  const searchQuery = useAppStore((s) => s.searchQuery);
  const sortBy = useAppStore((s) => s.sortBy);
  const notesOnly = useAppStore((s) => s.notesOnly);
  const openLinkBehavior = useAppStore((s) => s.preferences.openLinkBehavior);
  const hasDismissedGestureHint = useAppStore(
    (s) => s.preferences.hasDismissedGestureHint
  );

  const quickSavePost = useAppStore((s) => s.quickSavePost);
  const quickSaveNotice = useAppStore((s) => s.quickSaveNotice);
  const editingPost = useAppStore((s) => s.editingPost);
  const isAddModalOpen = useAppStore((s) => s.isAddModalOpen);
  const addModalInitialText = useAppStore((s) => s.addModalInitialText);
  const clipboardSuggestion = useAppStore((s) => s.clipboardSuggestion);

  const refreshAll = useAppStore((s) => s.refreshAll);
  const setActiveTab = useAppStore((s) => s.setActiveTab);
  const setSelectedTagId = useAppStore((s) => s.setSelectedTagId);
  const setSelectedAuthorHandle = useAppStore((s) => s.setSelectedAuthorHandle);
  const setSearchQuery = useAppStore((s) => s.setSearchQuery);
  const setSortBy = useAppStore((s) => s.setSortBy);
  const toggleNotesOnly = useAppStore((s) => s.toggleNotesOnly);
  const clearFilters = useAppStore((s) => s.clearFilters);

  const captureThreadsUrl = useAppStore((s) => s.captureThreadsUrl);
  const refetchPostMetadata = useAppStore((s) => s.refetchPostMetadata);
  const toggleStarPost = useAppStore((s) => s.toggleStarPost);
  const setPostStatus = useAppStore((s) => s.setPostStatus);
  const updatePostNote = useAppStore((s) => s.updatePostNote);
  const updatePostContent = useAppStore((s) => s.updatePostContent);
  const deletePost = useAppStore((s) => s.deletePost);

  const createAndAttachTag = useAppStore((s) => s.createAndAttachTag);
  const toggleTagOnPost = useAppStore((s) => s.toggleTagOnPost);
  const batchArchivePosts = useAppStore((s) => s.batchArchivePosts);
  const openEditSheet = useAppStore((s) => s.openEditSheet);
  const closeEditSheet = useAppStore((s) => s.closeEditSheet);
  const dismissQuickSave = useAppStore((s) => s.dismissQuickSave);
  const setAddModalOpen = useAppStore((s) => s.setAddModalOpen);
  const companionState = useAppStore((s) => s.companionState);
  const isCompanionModalOpen = useAppStore((s) => s.isCompanionModalOpen);
  const setCompanionModalOpen = useAppStore((s) => s.setCompanionModalOpen);
  const drawCompanion = useAppStore((s) => s.drawCompanion);
  const unlockEasterEggCompanion = useAppStore((s) => s.unlockEasterEggCompanion);
  const setActiveCompanion = useAppStore((s) => s.setActiveCompanion);
  const recordPostRevisit = useAppStore((s) => s.recordPostRevisit);
  const pickRandomRevisitPost = useAppStore((s) => s.pickRandomRevisitPost);
  const companionsEnabled = useAppStore((s) => s.preferences.companionsEnabled !== false);

  const dismissClipboardSuggestion = useAppStore((s) => s.dismissClipboardSuggestion);
  const acceptClipboardSuggestion = useAppStore((s) => s.acceptClipboardSuggestion);
  const updatePreferences = useAppStore((s) => s.updatePreferences);
  const showToast = useAppStore((s) => s.showToast);
  const seedSamplePosts = useAppStore((s) => s.seedSamplePosts);

  const handleTapBrandLogo = useCallback(() => {
    stampTapScale.value = withSequence(
      withTiming(0.86, { duration: 75 }),
      withSpring(1, { damping: 14, stiffness: 280 })
    );

    // Threads-style single tap to smooth-scroll back to the top when scrolled down
    if (scrollY.value > 14) {
      if (logoTapTimerRef.current) clearTimeout(logoTapTimerRef.current);
      logoTapCountRef.current = 0;
      triggerLightHaptic();
      flashListRef.current?.scrollToOffset({ offset: 0, animated: true });
      return;
    }

    // Already at top: preserve the 7-tap Secret Gold Dragon Easter egg
    if (logoTapTimerRef.current) clearTimeout(logoTapTimerRef.current);
    const nextCount = logoTapCountRef.current + 1;
    logoTapCountRef.current = nextCount;

    if (nextCount >= 5 && nextCount < 7) {
      triggerLightHaptic();
    }

    if (nextCount >= 7) {
      logoTapCountRef.current = 0;
      void unlockEasterEggCompanion().then((res) => {
        if (!res) return;
        if (res.alreadyUnlocked) {
          triggerLightHaptic();
          showToast({
            message: `${res.companion.name}「${res.companion.nickname}」已解鎖，可於小夥伴圖鑑查看`,
          });
          return;
        }
        triggerSuccessHaptic();
        if (!companionsEnabled) {
          void updatePreferences({ companionsEnabled: true });
        }
        setSecretUnlocked(res.companion);
      });
      return;
    }

    logoTapTimerRef.current = setTimeout(() => {
      logoTapCountRef.current = 0;
    }, 2200);
  }, [
    companionsEnabled,
    scrollY,
    showToast,
    stampTapScale,
    unlockEasterEggCompanion,
    updatePreferences,
  ]);

  const handleFeedScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const y = Math.max(0, e.nativeEvent.contentOffset.y);
      scrollY.value = y;
      const collapsed = y > 52;
      if (collapsed !== headerCollapsedRef.current) {
        headerCollapsedRef.current = collapsed;
        setHeaderCollapsed(collapsed);
      }
    },
    [scrollY]
  );

  // Sync sliding ink underline position whenever activeTab or tab counts change
  useEffect(() => {
    const layout = tabLayoutsRef.current[activeTab];
    if (!layout) return;
    if (!hasMeasuredActiveTab) {
      inkLineX.value = layout.x;
      inkLineWidth.value = layout.width;
      setHasMeasuredActiveTab(true);
    } else {
      inkLineX.value = withSpring(layout.x, { damping: 22, stiffness: 280, mass: 0.8 });
      inkLineWidth.value = withSpring(layout.width, { damping: 22, stiffness: 280, mass: 0.8 });
    }
  }, [activeTab, counts, hasMeasuredActiveTab, inkLineWidth, inkLineX]);

  const handleTabLayout = useCallback(
    (tabKey: FeedTab, event: LayoutChangeEvent) => {
      const { x, width } = event.nativeEvent.layout;
      tabLayoutsRef.current[tabKey] = { x, width };
      if (tabKey === activeTab) {
        if (!hasMeasuredActiveTab) {
          inkLineX.value = x;
          inkLineWidth.value = width;
          setHasMeasuredActiveTab(true);
        } else {
          inkLineX.value = withSpring(x, { damping: 22, stiffness: 280, mass: 0.8 });
          inkLineWidth.value = withSpring(width, { damping: 22, stiffness: 280, mass: 0.8 });
        }
      }
    },
    [activeTab, hasMeasuredActiveTab, inkLineWidth, inkLineX]
  );

  const headerBarAnimatedStyle = useAnimatedStyle(() => {
    const collapseT = interpolate(scrollY.value, [12, 74], [0, 1], Extrapolation.CLAMP);
    return {
      height: interpolate(collapseT, [0, 1], [48, 40], Extrapolation.CLAMP),
    };
  });

  const headerHairlineStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [6, 24], [0, 1], Extrapolation.CLAMP),
  }));

  const headerLeftAnimatedStyle = useAnimatedStyle(() => {
    const collapseT = interpolate(scrollY.value, [12, 74], [0, 1], Extrapolation.CLAMP);
    return {
      opacity: 1 - collapseT,
      transform: [{ translateX: -collapseT * 10 }],
    };
  });

  const headerRightAnimatedStyle = useAnimatedStyle(() => {
    const collapseT = interpolate(scrollY.value, [12, 74], [0, 1], Extrapolation.CLAMP);
    return {
      opacity: 1 - collapseT,
      transform: [{ translateX: collapseT * 10 }],
    };
  });

  const centerStampAnimatedStyle = useAnimatedStyle(() => {
    const collapseT = interpolate(scrollY.value, [12, 74], [0, 1], Extrapolation.CLAMP);
    const scrollScale = interpolate(collapseT, [0, 1], [1, 0.86], Extrapolation.CLAMP);
    return {
      transform: [{ scale: scrollScale * stampTapScale.value }],
    };
  });

  const inkUnderlineStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: inkLineX.value }],
    width: inkLineWidth.value,
  }));

  useEffect(() => {
    return () => {
      if (logoTapTimerRef.current) clearTimeout(logoTapTimerRef.current);
    };
  }, []);

  const handlePressCard = useCallback(
    (post: SavedPost) => {
      triggerLightHaptic();
      void recordPostRevisit(post);
      void openThreadsPost(post.canonicalUrl, openLinkBehavior);
    },
    [openLinkBehavior, recordPostRevisit]
  );

  const handleTriggerRandomRevisit = useCallback(
    async (excludeId?: string | null) => {
      const picked = await pickRandomRevisitPost(excludeId);
      if (!picked) {
        showToast({ message: '書庫尚無藏文，收入第一篇好文即可翻舊藏' });
        return;
      }
      triggerSelectionHaptic();
      setRevisitData(picked);
    },
    [pickRandomRevisitPost, showToast]
  );

  // Web Bookmarklet / URL Query Auto-Capture (?save=...&text=...)
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined' || handledWebQueryRef.current) {
      return;
    }
    const params = new URLSearchParams(window.location.search);
    const saveUrl = params.get('save');
    if (!saveUrl) return;
    handledWebQueryRef.current = true;
    const textParam = params.get('text') ?? '';
    window.history.replaceState({}, '', window.location.pathname);

    void captureThreadsUrl(saveUrl, 'share', {
      contentText: textParam,
    }).then((res) => {
      if (!res.ok) {
        showToast({ message: res.error ?? '未能識別分享的 Threads 連結' });
      }
    });
  }, [captureThreadsUrl, showToast]);

  // Desktop Web Keyboard Shortcuts: '/' search, 'N' add link, 'R' random revisit, 'Escape' close
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const activeTag = (document.activeElement?.tagName ?? '').toLowerCase();
      const isTyping =
        activeTag === 'input' ||
        activeTag === 'textarea' ||
        (document.activeElement as HTMLElement | null)?.isContentEditable === true;

      if (e.key === 'Escape') {
        if (lightboxPost) {
          setLightboxPost(null);
        } else if (shareCardTarget) {
          setShareCardTarget(null);
        } else if (revisitData) {
          setRevisitData(null);
        } else if (isAddModalOpen) {
          setAddModalOpen(false);
        } else if (isCompanionModalOpen) {
          setCompanionModalOpen(false);
        } else if (editingPost) {
          closeEditSheet();
        } else if (batchMode) {
          setBatchMode(false);
          setSelectedPostIds([]);
          setBatchNewTag('');
        } else if (searchQuery) {
          void setSearchQuery('');
          (document.activeElement as HTMLElement | null)?.blur?.();
        }
        return;
      }

      if (isTyping) return;
      if (
        isAddModalOpen ||
        isCompanionModalOpen ||
        Boolean(editingPost) ||
        Boolean(revisitData) ||
        Boolean(shareCardTarget) ||
        Boolean(lightboxPost)
      ) {
        return;
      }

      if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
      } else if (e.key === 'n' || e.key === 'N') {
        e.preventDefault();
        setAddModalOpen(true);
      } else if ((e.key === 'r' || e.key === 'R') && counts.all > 0) {
        e.preventDefault();
        void handleTriggerRandomRevisit(null);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    batchMode,
    closeEditSheet,
    counts.all,
    editingPost,
    handleTriggerRandomRevisit,
    isAddModalOpen,
    isCompanionModalOpen,
    lightboxPost,
    revisitData,
    searchQuery,
    setAddModalOpen,
    setCompanionModalOpen,
    setSearchQuery,
    shareCardTarget,
  ]);

  // Automatically exit batch organize mode when leaving Inbox or when Inbox is cleared
  useEffect(() => {
    if (activeTab !== 'inbox' || posts.length === 0) {
      if (batchMode) {
        setBatchMode(false);
        setSelectedPostIds([]);
        setBatchNewTag('');
      }
      return;
    }
    const validIds = new Set(posts.map((p) => p.id));
    setSelectedPostIds((prev) => {
      const next = prev.filter((id) => validIds.has(id));
      return next.length === prev.length ? prev : next;
    });
  }, [activeTab, batchMode, posts]);

  const handleToggleSelectPost = useCallback((post: SavedPost) => {
    triggerSelectionHaptic();
    setSelectedPostIds((prev) =>
      prev.includes(post.id) ? prev.filter((id) => id !== post.id) : [...prev, post.id]
    );
  }, []);

  const handleToggleSelectAllInbox = useCallback(() => {
    triggerSelectionHaptic();
    if (selectedPostIds.length === posts.length) {
      setSelectedPostIds([]);
    } else {
      setSelectedPostIds(posts.map((p) => p.id));
    }
  }, [posts, selectedPostIds.length]);

  const handleRunBatchArchive = useCallback(
    async (opts?: { tagId?: string; newTagName?: string }) => {
      if (selectedPostIds.length === 0) return;
      await batchArchivePosts(selectedPostIds, opts);
      setSelectedPostIds([]);
      setBatchNewTag('');
      setBatchMode(false);
    },
    [batchArchivePosts, selectedPostIds]
  );

  const handlePressThumbnail = useCallback((post: SavedPost) => {
    triggerLightHaptic();
    setLightboxPost(post);
  }, []);

  const handleLongPressCard = useCallback(
    (post: SavedPost) => {
      triggerSelectionHaptic();
      openEditSheet(post);
    },
    [openEditSheet]
  );

  const handleToggleStar = useCallback(
    (post: SavedPost) => {
      void toggleStarPost(post.id);
    },
    [toggleStarPost]
  );

  const handleToggleArchive = useCallback(
    (post: SavedPost) => {
      const nextStatus = post.status === 'archived' ? 'inbox' : 'archived';
      void setPostStatus(post.id, nextStatus, true);
    },
    [setPostStatus]
  );

  const handlePressAuthor = useCallback(
    (handle: string) => {
      triggerSelectionHaptic();
      const next =
        selectedAuthorHandle?.toLowerCase() === handle.toLowerCase() ? null : handle;
      void setSelectedAuthorHandle(next);
    },
    [selectedAuthorHandle, setSelectedAuthorHandle]
  );

  const handlePressTag = useCallback(
    (tagId: string) => {
      triggerSelectionHaptic();
      void setSelectedTagId(selectedTagId === tagId ? null : tagId);
    },
    [selectedTagId, setSelectedTagId]
  );

  const handleRetryParse = useCallback(
    (postId: string) => {
      void refetchPostMetadata(postId, true);
    },
    [refetchPostMetadata]
  );

  const selectedIdSet = React.useMemo(
    () => new Set(selectedPostIds),
    [selectedPostIds]
  );

  const renderItem = useCallback(
    ({ item }: { item: SavedPost }) => (
      <PostCard
        post={item}
        highlightQuery={searchQuery}
        selectionMode={batchMode}
        isSelected={selectedIdSet.has(item.id)}
        onToggleSelect={handleToggleSelectPost}
        onPressCard={handlePressCard}
        onLongPressCard={handleLongPressCard}
        onToggleStar={handleToggleStar}
        onToggleArchive={handleToggleArchive}
        onPressAuthor={handlePressAuthor}
        onPressTag={handlePressTag}
        onPressQuickTag={handleLongPressCard}
        onPressThumbnail={handlePressThumbnail}
        onRetryParse={handleRetryParse}
      />
    ),
    [
      searchQuery,
      batchMode,
      selectedIdSet,
      handleToggleSelectPost,
      handlePressCard,
      handleLongPressCard,
      handleToggleStar,
      handleToggleArchive,
      handlePressAuthor,
      handlePressTag,
      handlePressThumbnail,
      handleRetryParse,
    ]
  );

  const visibleQuickTags = tags.filter(
    (t) => t.postCount > 0 || t.id === selectedTagId
  );

  const hasSortOrNoteFilter = sortBy !== 'newest' || notesOnly;
  const hasActiveFilters = Boolean(
    selectedTagId ||
      selectedAuthorHandle ||
      searchQuery.trim().length > 0 ||
      notesOnly
  );

  const listHeader = (
    <View style={styles.listHeader}>
      {/* 60fps Paper-Craft Companion strolling along the top edge of the search bar */}
      {companionsEnabled ? (
        <StrollingCompanion
          companionState={companionState}
          totalPostsCount={counts.all}
          onOpenStudio={() => setCompanionModalOpen(true)}
        />
      ) : null}

      {/* Light Paper Search Bar with inline Sort / Notes filter toggle */}
      <View
        style={[
          styles.searchBar,
          cardShadow,
          {
            backgroundColor: colors.bgCard,
            borderColor: colors.borderSubtle,
            borderRadius: radii.pill,
          },
        ]}
      >
        <Search size={16} color={colors.textMuted} />
        <TextInput
          ref={searchInputRef}
          value={searchQuery}
          onChangeText={(text) => void setSearchQuery(text)}
          placeholder={
            Platform.OS === 'web'
              ? '搜尋貼文、筆記、@作者或 #標籤（按 /）'
              : '搜尋貼文、筆記、@作者或 #標籤'
          }
          placeholderTextColor={colors.textMuted}
          accessibilityLabel="搜尋收藏內文、筆記、作者或標籤"
          returnKeyType="search"
          style={[
            styles.searchInput,
            { color: colors.textPrimary, fontFamily: fonts.sansRegular },
          ]}
        />
        {searchQuery.length > 0 ? (
          <Pressable
            onPress={() => void setSearchQuery('')}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="清除搜尋關鍵字"
            style={({ pressed }) => [pressed && { opacity: 0.6 }]}
          >
            <X size={15} color={colors.textMuted} />
          </Pressable>
        ) : null}

        <View style={[styles.searchDivider, { backgroundColor: colors.borderSubtle }]} />

        <Pressable
          onPress={() => {
            triggerSelectionHaptic();
            setShowFilterTray((prev) => !prev);
          }}
          hitSlop={10}
          style={({ pressed }) => [
            styles.sortIconBtn,
            (showFilterTray || hasSortOrNoteFilter) && {
              backgroundColor: colors.accentSoft,
              borderRadius: radii.pill,
            },
            pressed && { opacity: 0.7 },
          ]}
          accessibilityRole="button"
          accessibilityState={{ expanded: showFilterTray || hasSortOrNoteFilter }}
          accessibilityLabel="排序與筆記篩選"
        >
          <ArrowDownUp
            size={15}
            color={
              showFilterTray || hasSortOrNoteFilter
                ? colors.accent
                : colors.textSecondary
            }
          />
          {hasSortOrNoteFilter ? (
            <View style={[styles.filterDot, { backgroundColor: colors.accent }]} />
          ) : null}
        </Pressable>
      </View>

      {/* Expandable Compact Sort & Notes Filter Strip */}
      {showFilterTray || hasSortOrNoteFilter ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterTrayRow}
        >
          {SORT_OPTIONS.map((opt) => {
            const active = sortBy === opt.key;
            return (
              <Pressable
                key={opt.key}
                onPress={() => {
                  triggerSelectionHaptic();
                  void setSortBy(opt.key);
                }}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: active ? colors.accentSoft : colors.bgSurface,
                    borderColor: active ? colors.accent : 'transparent',
                    borderRadius: radii.pill,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    {
                      color: active ? colors.accent : colors.textSecondary,
                      fontFamily: active ? fonts.sansBold : fonts.sansMedium,
                    },
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}

          <Pressable
            onPress={() => {
              triggerSelectionHaptic();
              void toggleNotesOnly();
            }}
            style={[
              styles.filterChip,
              {
                backgroundColor: notesOnly ? colors.starSoft : colors.bgSurface,
                borderColor: notesOnly ? colors.star : 'transparent',
                borderRadius: radii.pill,
              },
            ]}
          >
            <NotebookPen
              size={12}
              color={notesOnly ? colors.star : colors.textSecondary}
            />
            <Text
              style={[
                styles.filterChipText,
                {
                  color: notesOnly ? colors.star : colors.textSecondary,
                  fontFamily: notesOnly ? fonts.sansBold : fonts.sansMedium,
                },
              ]}
            >
              只看有筆記
            </Text>
          </Pressable>
        </ScrollView>
      ) : null}

      {/* Option 1: Editorial Underline Status Tabs + Separated Random Revisit Action */}
      <View
        style={[
          styles.statusTabsBar,
          { borderBottomColor: colors.borderSubtle },
        ]}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.statusTabsRow}
          style={styles.statusTabsScroll}
        >
          {STATUS_TABS.map((tab) => {
            const active = activeTab === tab.key;
            const count = counts[tab.key];
            return (
              <Pressable
                key={tab.key}
                onLayout={(e) => handleTabLayout(tab.key, e)}
                onPress={() => {
                  triggerSelectionHaptic();
                  void setActiveTab(tab.key);
                }}
                hitSlop={6}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                accessibilityLabel={`${tab.label}，共 ${count} 篇`}
                style={[
                  styles.statusTab,
                  !hasMeasuredActiveTab && {
                    borderBottomColor: active ? colors.textPrimary : 'transparent',
                  },
                ]}
              >
                <Text
                  style={[
                    styles.statusTabLabel,
                    {
                      color: active ? colors.textPrimary : colors.textSecondary,
                      fontFamily: active ? fonts.sansBold : fonts.sansMedium,
                      fontWeight: active ? '700' : '500',
                    },
                  ]}
                >
                  {tab.label}
                </Text>
                <Text
                  style={[
                    styles.statusTabCount,
                    {
                      color: active ? colors.textPrimary : colors.textMuted,
                      fontFamily: active ? fonts.sansMedium : fonts.sansRegular,
                    },
                  ]}
                >
                  {count}
                </Text>
              </Pressable>
            );
          })}

          {hasMeasuredActiveTab ? (
            <Animated.View
              pointerEvents="none"
              style={[
                styles.slidingInkUnderline,
                { backgroundColor: colors.textPrimary },
                inkUnderlineStyle,
              ]}
            />
          ) : null}
        </ScrollView>

        {counts.all > 0 ? (
          <Pressable
            onPress={() => void handleTriggerRandomRevisit(null)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="隨機翻舊藏"
            style={({ pressed }) => [
              styles.revisitActionBtn,
              { opacity: pressed ? 0.65 : 1 },
            ]}
          >
            <Sparkles size={13} color={colors.accent} />
            <Text
              style={[
                styles.revisitActionText,
                {
                  color: colors.accent,
                  fontFamily: fonts.sansBold,
                  fontWeight: '700',
                },
              ]}
            >
              翻舊藏
            </Text>
          </Pressable>
        ) : null}
      </View>

      {/* Quick Tag Filter Bar (calm editorial paper-ink tags; active = terracotta) */}
      {visibleQuickTags.length > 0 ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tagFilterRow}
        >
          {visibleQuickTags.slice(0, 14).map((tag) => (
            <TagPill
              key={tag.id}
              label={tag.name}
              colorKey={tag.colorKey}
              count={tag.postCount}
              selected={selectedTagId === tag.id}
              onPress={() => handlePressTag(tag.id)}
            />
          ))}
        </ScrollView>
      ) : null}

      {/* Inbox Batch Organize Strip */}
      {activeTab === 'inbox' && posts.length > 0 ? (
        <View
          style={[
            styles.batchStrip,
            {
              backgroundColor: batchMode ? colors.accentSoft : 'transparent',
              borderColor: batchMode ? colors.accent : 'transparent',
              borderRadius: radii.md,
            },
          ]}
        >
          {batchMode ? (
            <>
              <Text
                style={[
                  styles.batchStripTitle,
                  { color: colors.accent, fontFamily: fonts.sansBold, fontWeight: '700' },
                ]}
              >
                已選 {selectedPostIds.length} / {posts.length} 篇
              </Text>
              <View style={styles.batchStripActions}>
                <Pressable
                  onPress={handleToggleSelectAllInbox}
                  hitSlop={8}
                  style={styles.batchLinkBtn}
                >
                  <Text
                    style={[
                      styles.batchLinkText,
                      { color: colors.accent, fontFamily: fonts.sansMedium },
                    ]}
                  >
                    {selectedPostIds.length === posts.length ? '取消全選' : '全選'}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    triggerLightHaptic();
                    setBatchMode(false);
                    setSelectedPostIds([]);
                    setBatchNewTag('');
                  }}
                  hitSlop={8}
                  style={styles.batchLinkBtn}
                >
                  <Text
                    style={[
                      styles.batchLinkText,
                      { color: colors.textSecondary, fontFamily: fonts.sansMedium },
                    ]}
                  >
                    完成
                  </Text>
                </Pressable>
              </View>
            </>
          ) : (
            <>
              <Text
                style={[
                  styles.batchHintLabel,
                  { color: colors.textMuted, fontFamily: fonts.sansRegular },
                ]}
              >
                待整理 {posts.length} 篇
              </Text>
              <Pressable
                onPress={() => {
                  triggerSelectionHaptic();
                  setBatchMode(true);
                  setSelectedPostIds([]);
                }}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="開啟批次整理模式"
                style={({ pressed }) => [
                  styles.batchStartBtn,
                  {
                    backgroundColor: colors.bgSurface,
                    borderRadius: radii.pill,
                    opacity: pressed ? 0.72 : 1,
                  },
                ]}
              >
                <CheckSquare size={12.5} color={colors.textSecondary} />
                <Text
                  style={[
                    styles.batchStartText,
                    { color: colors.textSecondary, fontFamily: fonts.sansMedium },
                  ]}
                >
                  批次整理
                </Text>
              </Pressable>
            </>
          )}
        </View>
      ) : null}

      {/* Active Author Filter Strip */}
      {selectedAuthorHandle ? (
        <View
          style={[
            styles.authorFilterStrip,
            {
              backgroundColor: colors.accentSoft,
              borderColor: colors.accent,
              borderRadius: radii.md,
            },
          ]}
        >
          <UserRound size={14} color={colors.accent} />
          <Text
            style={[
              styles.authorFilterText,
              { color: colors.accent, fontFamily: fonts.sansMedium },
            ]}
          >
            只看作者 @{selectedAuthorHandle} 的收藏
          </Text>
          <Pressable
            onPress={() => void setSelectedAuthorHandle(null)}
            hitSlop={12}
            accessibilityRole="button"
            accessibilityLabel="取消作者篩選"
          >
            <X size={15} color={colors.accent} />
          </Pressable>
        </View>
      ) : null}

      {/* Dismissible First-Time Gesture Quick Tip */}
      {counts.all > 0 && !hasDismissedGestureHint ? (
        <View
          style={[
            styles.gestureHintCard,
            {
              backgroundColor: colors.bgSurface,
              borderColor: colors.borderSubtle,
              borderRadius: radii.md,
            },
          ]}
        >
          <Text
            style={[
              styles.gestureHintText,
              { color: colors.textSecondary, fontFamily: fonts.sansRegular },
            ]}
          >
            {Platform.OS === 'web'
              ? '輕點讀原文 · 右上精選／歸檔 · 快捷鍵 / 搜尋、N 新增、R 翻舊藏'
              : '輕點讀原文 · 右滑別上精選書籤 · 左滑歸入書庫 · 長按寫筆記'}
          </Text>
          <Pressable
            onPress={() => void updatePreferences({ hasDismissedGestureHint: true })}
            hitSlop={8}
            style={[
              styles.gestureDismissBtn,
              { backgroundColor: colors.bgCard, borderRadius: radii.pill },
            ]}
          >
            <Text
              style={[
                styles.gestureDismissText,
                { color: colors.textSecondary, fontFamily: fonts.sansMedium },
              ]}
            >
              收起
            </Text>
          </Pressable>
        </View>
      ) : null}

      {/* Clipboard Auto-Detect Banner */}
      <ClipboardBanner
        suggestion={clipboardSuggestion}
        onAccept={() => void acceptClipboardSuggestion()}
        onDismiss={dismissClipboardSuggestion}
      />
    </View>
  );

  const emptyState =
    companionsEnabled && !hasActiveFilters && activeTab === 'inbox' && counts.all > 0 ? (
      <CompanionDeskCard
        companionState={companionState}
        onOpenStudio={() => setCompanionModalOpen(true)}
        onBrowseAll={() => void setActiveTab('all')}
      />
    ) : (
      <View style={styles.emptyWrap}>
      <View
        style={[
          styles.emptyIconBox,
          {
            backgroundColor: colors.bgSurface,
            borderColor: colors.borderSubtle,
            borderRadius: radii.xl,
          },
        ]}
      >
        <BookMarked size={28} color={colors.accent} strokeWidth={1.7} />
      </View>

      <Text
        style={[
          styles.emptyTitle,
          { color: colors.textPrimary, fontFamily: fonts.serifBold, fontWeight: '700' },
        ]}
      >
        {hasActiveFilters
          ? '未尋獲相符的紙箋'
          : activeTab === 'inbox' && counts.all > 0
            ? '書桌已理淨'
            : activeTab === 'starred'
              ? '尚無精選藏文'
              : activeTab === 'archived'
                ? '書庫尚無歸檔'
                : '留住滑過的第一篇好文'}
      </Text>

      {!hasActiveFilters && counts.all === 0 ? (
        <View
          style={[
            styles.onboardingOuterFrame,
            cardShadow,
            {
              backgroundColor: colors.bgCard,
              borderColor: colors.borderStrong,
              borderRadius: radii.xl,
            },
          ]}
        >
          <View
            style={[
              styles.onboardingCard,
              {
                borderColor: colors.borderSubtle,
                borderRadius: radii.lg,
              },
            ]}
          >
            {(Platform.OS === 'web'
              ? [
                  {
                    step: '壹',
                    title: '貼上 Threads 貼文連結',
                    desc: '點右上「＋ 收連結」自動讀入公開圖文，或使用書籤工具列秒收',
                  },
                  {
                    step: '貳',
                    title: '貼標歸檔與寫筆記',
                    desc: '支援內文、個人筆記、@創作者與 #標籤即打即搜',
                  },
                  {
                    step: '叁',
                    title: '集紙箋，摺出書桌夥伴',
                    desc: '收納與寫筆記皆可集箋，解鎖 15 款手工和紙小動物',
                  },
                ]
              : [
                  {
                    step: '壹',
                    title: '在 Threads 點分享選「脆箋」',
                    desc: '免登入帳號，好文直接安靜收進本機書庫',
                  },
                  {
                    step: '貳',
                    title: '五秒貼標，自動歸入書庫',
                    desc: '右滑別上陶土紅精選書籤，長按卡片寫下個人筆記',
                  },
                  {
                    step: '叁',
                    title: '集紙箋，摺出書桌夥伴',
                    desc: '收納與寫筆記皆可集箋，解鎖 15 款手工和紙小動物',
                  },
                ]
            ).map((item, idx) => (
              <View
                key={item.step}
                style={[
                  styles.onboardingRow,
                  idx > 0 && {
                    borderTopWidth: StyleSheet.hairlineWidth,
                    borderTopColor: colors.borderSubtle,
                    paddingTop: 11,
                  },
                ]}
              >
                <View
                  style={[
                    styles.onboardingBadge,
                    { backgroundColor: colors.accentSoft },
                  ]}
                >
                  <Text
                    style={[
                      styles.onboardingBadgeText,
                      { color: colors.accent, fontFamily: fonts.serifBold, fontWeight: '700' },
                    ]}
                  >
                    {item.step}
                  </Text>
                </View>
                <View style={styles.onboardingTextWrap}>
                  <Text
                    style={[
                      styles.onboardingStepTitle,
                      { color: colors.textPrimary, fontFamily: fonts.sansBold, fontWeight: '700' },
                    ]}
                  >
                    {item.title}
                  </Text>
                  <Text
                    style={[
                      styles.onboardingStepDesc,
                      { color: colors.textSecondary, fontFamily: fonts.sansRegular },
                    ]}
                  >
                    {item.desc}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      ) : (
        <Text
          style={[
            styles.emptySub,
            { color: colors.textSecondary, fontFamily: fonts.sansRegular },
          ]}
        >
          {hasActiveFilters
            ? '換個關鍵字，或清除目前的篩選條件。'
            : activeTab === 'starred'
              ? '在喜歡的卡片向右滑或輕點星號，即可別上陶土紅書籤。'
              : activeTab === 'archived'
                ? '為待整理貼文加上任一標籤，或向左滑動卡片即可歸入書庫。'
                : '待整理信匣已清空，切換至「全部」翻閱既有藏文。'}
        </Text>
      )}

      <View style={styles.emptyActions}>
        {hasActiveFilters ? (
          <Pressable
            onPress={() => void clearFilters()}
            style={[
              styles.primaryEmptyBtn,
              { backgroundColor: colors.accent, borderRadius: radii.pill },
            ]}
          >
            <Text
              style={[
                styles.primaryEmptyText,
                { color: colors.textOnAccent, fontFamily: fonts.sansBold, fontWeight: '700' },
              ]}
            >
              清除篩選條件
            </Text>
          </Pressable>
        ) : counts.all === 0 ? (
          <>
            <Pressable
              onPress={() => setAddModalOpen(true)}
              style={[
                styles.primaryEmptyBtn,
                { backgroundColor: colors.accent, borderRadius: radii.pill },
              ]}
            >
              <Plus size={15} color={colors.textOnAccent} />
              <Text
                style={[
                  styles.primaryEmptyText,
                  { color: colors.textOnAccent, fontFamily: fonts.sansBold, fontWeight: '700' },
                ]}
              >
                貼上第一篇連結
              </Text>
            </Pressable>

            <Pressable
              onPress={async () => {
                const added = await seedSamplePosts();
                if (added > 0) {
                  showToast({ message: `已放入 ${added} 篇示範藏文` });
                }
              }}
              style={[
                styles.secondaryEmptyBtn,
                {
                  backgroundColor: colors.bgCard,
                  borderColor: colors.borderStrong,
                  borderRadius: radii.pill,
                },
              ]}
            >
              <Sparkles size={14} color={colors.accent} />
              <Text
                style={[
                  styles.secondaryEmptyText,
                  { color: colors.textPrimary, fontFamily: fonts.sansMedium },
                ]}
              >
                先逛逛示範書庫
              </Text>
            </Pressable>
          </>
        ) : activeTab === 'starred' || activeTab === 'archived' ? (
          <Pressable
            onPress={() => void setActiveTab('all')}
            style={[
              styles.secondaryEmptyBtn,
              {
                backgroundColor: colors.bgCard,
                borderColor: colors.borderStrong,
                borderRadius: radii.pill,
              },
            ]}
          >
            <Text
              style={[
                styles.secondaryEmptyText,
                { color: colors.textPrimary, fontFamily: fonts.sansMedium },
              ]}
            >
              瀏覽全部藏文
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: colors.bgCanvas }]}
    >
      <View style={styles.innerContainer}>
        {/* Option 2: Threads-style Fixed Dynamic Collapsing Centered Stamp Header */}
        <Animated.View
          style={[
            styles.stickyHeader,
            { backgroundColor: colors.bgCanvas },
            headerBarAnimatedStyle,
          ]}
        >
          {/* Left: Companion Badge (fades out cleanly on scroll) */}
          <Animated.View
            style={[styles.stickyHeaderSide, headerLeftAnimatedStyle]}
            pointerEvents={headerCollapsed ? 'none' : 'auto'}
          >
            {companionsEnabled ? (
              <CompanionBadge
                companionState={companionState}
                onPress={() => setCompanionModalOpen(true)}
              />
            ) : null}
          </Animated.View>

          {/* Center: Always-Centered Stamp Icon (tap to scroll top / 7-tap at top = secret dragon) */}
          <View style={styles.stickyCenterSlot} pointerEvents="box-none">
            <Pressable
              onPress={handleTapBrandLogo}
              hitSlop={12}
              accessibilityRole="button"
              accessibilityLabel="脆箋印章，輕點回到最頂端"
            >
              <Animated.View style={centerStampAnimatedStyle}>
                <Image
                  source={APP_ICON}
                  style={[
                    styles.brandMark,
                    { borderColor: colors.borderSubtle },
                  ]}
                  contentFit="cover"
                />
              </Animated.View>
            </Pressable>
          </View>

          {/* Right: + 收連結 Pill (fades out cleanly on scroll) */}
          <Animated.View
            style={[styles.stickyHeaderSideRight, headerRightAnimatedStyle]}
            pointerEvents={headerCollapsed ? 'none' : 'auto'}
          >
            <Pressable
              onPress={() => {
                triggerLightHaptic();
                setAddModalOpen(true);
              }}
              hitSlop={10}
              accessibilityRole="button"
              accessibilityLabel="新增 Threads 貼文連結"
              style={({ pressed }) => [
                styles.addPillBtn,
                {
                  backgroundColor: colors.accent,
                  borderRadius: radii.pill,
                  opacity: pressed ? 0.85 : 1,
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                },
              ]}
            >
              <Plus size={13} color={colors.textOnAccent} strokeWidth={2.6} />
              <Text
                style={[
                  styles.addPillText,
                  { color: colors.textOnAccent, fontFamily: fonts.sansBold, fontWeight: '700' },
                ]}
              >
                收連結
              </Text>
            </Pressable>
          </Animated.View>

          {/* Subtle warm hairline divider that fades in once scrolled */}
          <Animated.View
            pointerEvents="none"
            style={[
              styles.stickyHeaderHairline,
              { backgroundColor: colors.borderSubtle },
              headerHairlineStyle,
            ]}
          />
        </Animated.View>

        <FlashList
          ref={flashListRef}
          data={posts}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          ListHeaderComponent={listHeader}
          ListEmptyComponent={emptyState}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          onScroll={handleFeedScroll}
          scrollEventThrottle={16}
          refreshControl={
            <RefreshControl
              refreshing={isLoading && posts.length > 0}
              onRefresh={() => void refreshAll()}
              tintColor={colors.accent}
            />
          }
        />

        {/* Floating Batch Organize Action Bar (Inbox multi-select) */}
        {batchMode && selectedPostIds.length > 0 ? (
          <View style={styles.batchBarOuter}>
            <View
              style={[
                styles.batchBarCard,
                floatingShadow,
                {
                  backgroundColor: colors.bgElevated,
                  borderColor: colors.borderStrong,
                  borderRadius: radii.lg,
                },
              ]}
            >
              <View style={styles.batchBarTop}>
                <View style={{ flex: 1 }}>
                  <Text
                    style={[
                      styles.batchBarTitle,
                      { color: colors.textPrimary, fontFamily: fonts.sansBold, fontWeight: '700' },
                    ]}
                  >
                    批次歸檔 {selectedPostIds.length} 篇
                  </Text>
                  <Text
                    style={[
                      styles.batchBarSub,
                      { color: colors.textMuted, fontFamily: fonts.sansRegular },
                    ]}
                  >
                    點下方標籤可一次貼標並歸入書庫
                  </Text>
                </View>

                <Pressable
                  onPress={() => void handleRunBatchArchive()}
                  style={({ pressed }) => [
                    styles.batchArchiveBtn,
                    {
                      backgroundColor: colors.accent,
                      borderRadius: radii.pill,
                      opacity: pressed ? 0.85 : 1,
                    },
                  ]}
                >
                  <Archive size={13} color={colors.textOnAccent} />
                  <Text
                    style={[
                      styles.batchArchiveText,
                      { color: colors.textOnAccent, fontFamily: fonts.sansBold, fontWeight: '700' },
                    ]}
                  >
                    直接歸檔
                  </Text>
                </Pressable>
              </View>

              {tags.length > 0 ? (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.batchTagsRow}
                >
                  {tags.slice(0, 12).map((tag) => (
                    <TagPill
                      key={tag.id}
                      label={tag.name}
                      colorKey={tag.colorKey}
                      compact
                      onPress={() => void handleRunBatchArchive({ tagId: tag.id })}
                    />
                  ))}
                </ScrollView>
              ) : null}

              <View
                style={[
                  styles.batchNewTagRow,
                  {
                    backgroundColor: colors.bgCard,
                    borderColor: colors.borderSubtle,
                    borderRadius: radii.md,
                  },
                ]}
              >
                <TextInput
                  value={batchNewTag}
                  onChangeText={setBatchNewTag}
                  placeholder="或輸入新標籤，直接批次貼標歸檔…"
                  placeholderTextColor={colors.textMuted}
                  returnKeyType="done"
                  onSubmitEditing={() => {
                    if (batchNewTag.trim()) {
                      void handleRunBatchArchive({ newTagName: batchNewTag });
                    }
                  }}
                  style={[
                    styles.batchNewTagInput,
                    { color: colors.textPrimary, fontFamily: fonts.sansRegular },
                  ]}
                />
                <Pressable
                  onPress={() => void handleRunBatchArchive({ newTagName: batchNewTag })}
                  disabled={!batchNewTag.trim()}
                  style={[
                    styles.batchNewTagSubmit,
                    {
                      backgroundColor: batchNewTag.trim() ? colors.accent : colors.bgSurface,
                      borderRadius: radii.pill,
                    },
                  ]}
                >
                  <Plus
                    size={14}
                    color={batchNewTag.trim() ? colors.textOnAccent : colors.textMuted}
                  />
                </Pressable>
              </View>
            </View>
          </View>
        ) : null}

        {/* 5-Second Floating Quick-Save Bar */}
        <QuickSaveBar
          post={batchMode ? null : quickSavePost}
          notice={quickSaveNotice}
          allTags={tags}
          onToggleExistingTag={(postId, tagId) => void toggleTagOnPost(postId, tagId)}
          onAttachSuggestedTag={(postId, hashtag) =>
            void createAndAttachTag(postId, hashtag)
          }
          onOpenNoteEditor={(post) => openEditSheet(post)}
          onDismiss={dismissQuickSave}
        />

        {/* Edit & Organize Bottom Sheet */}
        <PostEditSheet
          post={editingPost}
          allTags={tags}
          onClose={closeEditSheet}
          onToggleTag={toggleTagOnPost}
          onCreateAndAttachTag={createAndAttachTag}
          onSaveNote={updatePostNote}
          onSaveContent={updatePostContent}
          onToggleStar={toggleStarPost}
          onToggleArchive={(p) =>
            setPostStatus(p.id, p.status === 'archived' ? 'inbox' : 'archived', true)
          }
          onRefetchMetadata={(postId) => refetchPostMetadata(postId, true)}
          onDeletePost={deletePost}
          onCopiedLink={(msg) =>
            showToast({ message: msg || '已複製 Threads 原文連結' })
          }
          onShareQuoteCard={(p) =>
            setShareCardTarget({
              kind: 'post',
              post: p,
              activeCompanionId: companionState.activeCompanionId,
            })
          }
        />

        {/* Manual Add Link Modal */}
        <AddLinkModal
          visible={isAddModalOpen}
          initialValue={addModalInitialText}
          onClose={() => setAddModalOpen(false)}
          onSubmitUrl={(raw, opts) => captureThreadsUrl(raw, 'manual', opts)}
        />

        {/* Paper-Craft Reading Companions Studio Modal */}
        {companionsEnabled ? (
          <CompanionStudioModal
            visible={isCompanionModalOpen}
            companionState={companionState}
            onClose={() => setCompanionModalOpen(false)}
            onDraw={drawCompanion}
            onSelectActive={setActiveCompanion}
            onShareCompanion={(companionId, ownedCount) =>
              setShareCardTarget({
                kind: 'companion',
                companionId,
                ownedCount,
              })
            }
          />
        ) : null}

        {/* Random Revisit Capsule Modal */}
        <RevisitCapsuleModal
          visible={Boolean(revisitData)}
          post={revisitData?.post ?? null}
          pointsAwarded={revisitData?.pointsAwarded ?? 0}
          activeCompanionId={companionState.activeCompanionId}
          onClose={() => setRevisitData(null)}
          onPickAnother={() =>
            void handleTriggerRandomRevisit(revisitData?.post.id ?? null)
          }
          onOpenOriginal={(p) => {
            void openThreadsPost(p.canonicalUrl, openLinkBehavior);
          }}
          onEditNote={(p) => openEditSheet(p)}
          onShareQuoteCard={(p) =>
            setShareCardTarget({
              kind: 'post',
              post: p,
              activeCompanionId: companionState.activeCompanionId,
            })
          }
        />

        {/* 7-Tap Logo Easter Egg Secret Companion Unlock Modal */}
        <SecretCompanionUnlockModal
          companion={secretUnlocked}
          onClose={() => setSecretUnlocked(null)}
          onEquip={async (companionId) => {
            await setActiveCompanion(companionId);
            showToast({ message: '已將金箔小書龍放上主頁散步' });
          }}
          onShareCard={(companionId) =>
            setShareCardTarget({
              kind: 'companion',
              companionId,
              ownedCount: companionState.owned[companionId]?.count ?? 1,
            })
          }
        />

        {/* 1080x1350 Washi Share Card Modal (Companion & Post Quote) */}
        <ShareCardModal
          visible={Boolean(shareCardTarget)}
          target={shareCardTarget}
          onClose={() => setShareCardTarget(null)}
          onExported={(msg) => showToast({ message: msg })}
        />

        {/* Full-Screen Uncropped Thumbnail Lightbox */}
        <ImageLightboxModal
          post={lightboxPost}
          onClose={() => setLightboxPost(null)}
          onOpenOriginal={(p) => {
            void recordPostRevisit(p);
            void openThreadsPost(p.canonicalUrl, openLinkBehavior);
          }}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  innerContainer: {
    flex: 1,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  listContent: {
    paddingBottom: 96,
  },
  listHeader: {
    paddingTop: 4,
    paddingBottom: 2,
  },
  stickyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    position: 'relative',
    zIndex: 30,
  },
  stickyHeaderSide: {
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 2,
  },
  stickyHeaderSideRight: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    zIndex: 2,
  },
  stickyCenterSlot: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  stickyHeaderHairline: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: StyleSheet.hairlineWidth,
  },
  brandMark: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: StyleSheet.hairlineWidth,
  },
  addPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6.5,
    gap: 3.5,
  },
  addPillText: {
    fontSize: 12,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    paddingLeft: 14,
    paddingRight: 8,
    paddingVertical: 6,
    borderWidth: 1,
    gap: 8,
    marginBottom: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 3,
  },
  searchDivider: {
    width: 1,
    height: 18,
  },
  sortIconBtn: {
    width: 32,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  filterDot: {
    position: 'absolute',
    top: 5,
    right: 5,
    width: 6,
    height: 6,
    borderRadius: 99,
  },
  filterTrayRow: {
    paddingHorizontal: 16,
    gap: 7,
    paddingBottom: 10,
    alignItems: 'center',
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 12,
  },
  statusTabsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    marginBottom: 10,
  },
  statusTabsScroll: {
    flex: 1,
  },
  statusTabsRow: {
    gap: 18,
    paddingRight: 10,
    alignItems: 'center',
    position: 'relative',
  },
  statusTab: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 2.2,
    borderBottomColor: 'transparent',
    gap: 4.5,
  },
  slidingInkUnderline: {
    position: 'absolute',
    left: 0,
    bottom: 0,
    height: 2.2,
    borderRadius: 2,
  },
  statusTabLabel: {
    fontSize: 13.5,
  },
  statusTabCount: {
    fontSize: 11.5,
  },
  revisitActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingLeft: 10,
    paddingVertical: 8,
  },
  revisitActionText: {
    fontSize: 13,
  },
  tagFilterRow: {
    paddingHorizontal: 16,
    gap: 7,
    paddingBottom: 12,
  },
  batchStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginBottom: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
  },
  batchStripTitle: {
    fontSize: 13,
  },
  batchStripActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  batchLinkBtn: {
    paddingVertical: 2,
  },
  batchLinkText: {
    fontSize: 12.5,
  },
  batchHintLabel: {
    fontSize: 12,
  },
  batchStartBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  batchStartText: {
    fontSize: 12,
  },
  batchBarOuter: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 14,
    zIndex: 75,
  },
  batchBarCard: {
    borderWidth: 1,
    padding: 13,
    gap: 10,
  },
  batchBarTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  batchBarTitle: {
    fontSize: 14,
  },
  batchBarSub: {
    fontSize: 11.5,
    marginTop: 1,
  },
  batchArchiveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  batchArchiveText: {
    fontSize: 12.5,
  },
  batchTagsRow: {
    gap: 7,
    alignItems: 'center',
  },
  batchNewTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    paddingLeft: 11,
    paddingRight: 5,
    paddingVertical: 4,
    gap: 8,
  },
  batchNewTagInput: {
    flex: 1,
    fontSize: 13,
    paddingVertical: 4,
  },
  batchNewTagSubmit: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authorFilterStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 10,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderWidth: 1,
    gap: 8,
  },
  authorFilterText: {
    flex: 1,
    fontSize: 13,
  },
  gestureHintCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 10,
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderWidth: 1,
    gap: 10,
  },
  gestureHintText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17.5,
  },
  gestureDismissBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  gestureDismissText: {
    fontSize: 11.5,
  },
  emptyWrap: {
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 40,
    alignItems: 'center',
    gap: 10,
  },
  onboardingOuterFrame: {
    width: '100%',
    maxWidth: 420,
    borderWidth: 1.5,
    padding: 5,
    marginTop: 4,
  },
  onboardingCard: {
    width: '100%',
    borderWidth: 1,
    paddingHorizontal: 15,
    paddingVertical: 14,
    gap: 11,
  },
  onboardingRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 11,
  },
  onboardingBadge: {
    width: 24,
    height: 24,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
  },
  onboardingBadgeText: {
    fontSize: 12,
  },
  onboardingTextWrap: {
    flex: 1,
    gap: 2,
  },
  onboardingStepTitle: {
    fontSize: 13.5,
  },
  onboardingStepDesc: {
    fontSize: 12.2,
    lineHeight: 17.5,
  },
  emptyIconBox: {
    width: 64,
    height: 64,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyTitle: {
    fontSize: 20,
    textAlign: 'center',
  },
  emptySub: {
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
    maxWidth: 360,
  },
  emptyActions: {
    marginTop: 12,
    gap: 10,
    alignItems: 'center',
    width: '100%',
  },
  primaryEmptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 22,
    paddingVertical: 12,
    gap: 6,
  },
  primaryEmptyText: {
    fontSize: 14,
  },
  secondaryEmptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderWidth: 1,
    gap: 6,
  },
  secondaryEmptyText: {
    fontSize: 13.5,
  },
});
