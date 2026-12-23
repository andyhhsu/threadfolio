import { create } from 'zustand';

const isWebRuntime = typeof window !== 'undefined' && typeof document !== 'undefined';
let latestRefreshSeq = 0;
import { getRepository } from '@/src/db';
import type { FeedCounts } from '@/src/db/types';
import {
  awardCompanionPoints,
  type CompanionDefinition,
  type CompanionDrawOutcome,
  createDefaultCompanionState,
  performCompanionDraw,
  REVISIT_MIN_AGE_MS,
  SECRET_EASTER_EGG_COMPANION_ID,
  unlockSecretCompanion,
} from '@/src/services/companions';
import { getSampleSeedItems } from '@/src/services/samplePosts';
import { requestGentleStoreReview } from '@/src/services/storeReview';
import { fetchThreadsMetadata } from '@/src/services/threadsParser';
import { extractHashtags, parseThreadsUrl } from '@/src/services/threadsUrl';
import type {
  AppPreferences,
  AuthorSummary,
  CompanionRewardAction,
  CompanionState,
  FeedTab,
  PostStatus,
  SavedPost,
  SortOrder,
  TagColorKey,
  TagWithCount,
} from '@/src/types/models';
import {
  triggerLightHaptic,
  triggerMediumHaptic,
  triggerSuccessHaptic,
} from '@/src/utils/haptics';

export interface UndoToastState {
  message: string;
  actionLabel?: string;
  onAction?: () => Promise<void> | void;
}

export interface ClipboardSuggestion {
  rawUrl: string;
  canonicalUrl: string;
  authorHandle: string;
}

interface CaptureResult {
  ok: boolean;
  post?: SavedPost;
  isDuplicate?: boolean;
  error?: string;
}

interface AppState {
  isHydrated: boolean;
  isLoading: boolean;

  // Data
  posts: SavedPost[];
  counts: FeedCounts;
  tags: TagWithCount[];
  authors: AuthorSummary[];
  preferences: AppPreferences;
  companionState: CompanionState;

  // Filters
  activeTab: FeedTab;
  selectedTagId: string | null;
  selectedAuthorHandle: string | null;
  searchQuery: string;
  sortBy: SortOrder;
  notesOnly: boolean;

  // Interactive overlays
  quickSavePost: SavedPost | null;
  quickSaveNotice: string | null;
  editingPost: SavedPost | null;
  isAddModalOpen: boolean;
  isCompanionModalOpen: boolean;
  addModalInitialText: string;
  clipboardSuggestion: ClipboardSuggestion | null;
  dismissedClipboardUrls: Record<string, true>;
  undoToast: UndoToastState | null;

  // Actions
  bootstrap: () => Promise<void>;
  refreshAll: () => Promise<void>;
  setActiveTab: (tab: FeedTab) => Promise<void>;
  setSelectedTagId: (tagId: string | null) => Promise<void>;
  setSelectedAuthorHandle: (handle: string | null) => Promise<void>;
  setSearchQuery: (query: string) => Promise<void>;
  setSortBy: (sortBy: SortOrder) => Promise<void>;
  toggleNotesOnly: () => Promise<void>;
  clearFilters: () => Promise<void>;

  captureThreadsUrl: (
    rawInput: string,
    source?: 'share' | 'clipboard' | 'manual',
    options?: { contentText?: string }
  ) => Promise<CaptureResult>;
  refetchPostMetadata: (postId: string, manualTrigger?: boolean) => Promise<void>;
  toggleStarPost: (postId: string) => Promise<void>;
  setPostStatus: (postId: string, status: PostStatus, withUndo?: boolean) => Promise<void>;
  updatePostNote: (postId: string, note: string) => Promise<void>;
  updatePostContent: (postId: string, content: string) => Promise<void>;
  deletePost: (postId: string) => Promise<void>;

  createAndAttachTag: (postId: string, tagName: string, colorKey?: TagColorKey) => Promise<void>;
  toggleTagOnPost: (postId: string, tagId: string) => Promise<void>;
  createTag: (name: string, colorKey?: TagColorKey) => Promise<void>;
  renameTag: (tagId: string, name: string, colorKey?: TagColorKey) => Promise<void>;
  deleteTag: (tagId: string) => Promise<void>;

  openEditSheet: (post: SavedPost) => void;
  closeEditSheet: () => void;
  dismissQuickSave: () => void;
  setAddModalOpen: (open: boolean) => void;
  openAddModalWithText: (text: string) => void;
  setCompanionModalOpen: (open: boolean) => void;

  // Paper-Craft Study Companions (v1.1)
  awardCompanionForAction: (
    action: CompanionRewardAction,
    opts?: { postId?: string; postCreatedAt?: number }
  ) => Promise<number>;
  recordPostRevisit: (post: SavedPost) => Promise<void>;
  pickRandomRevisitPost: (
    excludePostId?: string | null
  ) => Promise<{ post: SavedPost; pointsAwarded: number } | null>;
  drawCompanion: () => Promise<CompanionDrawOutcome | null>;
  unlockEasterEggCompanion: () => Promise<{
    companion: CompanionDefinition;
    alreadyUnlocked: boolean;
  } | null>;
  setActiveCompanion: (companionId: string) => Promise<void>;

  evaluateClipboardText: (text: string) => Promise<void>;
  dismissClipboardSuggestion: () => void;
  acceptClipboardSuggestion: () => Promise<void>;

  showToast: (toast: UndoToastState) => void;
  clearToast: () => void;

  updatePreferences: (partial: Partial<AppPreferences>) => Promise<void>;
  seedSamplePosts: () => Promise<number>;
  checkpointDatabase: () => Promise<void>;
  clearAllData: () => Promise<void>;
}

const DEFAULT_PREFS: AppPreferences = {
  themePreference: 'system',
  clipboardAutoDetect: true,
  openLinkBehavior: 'threads_app',
  companionsEnabled: true,
};

export const useAppStore = create<AppState>((set, get) => ({
  isHydrated: false,
  isLoading: false,

  posts: [],
  counts: { inbox: 0, all: 0, starred: 0, archived: 0 },
  tags: [],
  authors: [],
  preferences: DEFAULT_PREFS,
  companionState: createDefaultCompanionState(),

  activeTab: 'inbox',
  selectedTagId: null,
  selectedAuthorHandle: null,
  searchQuery: '',
  sortBy: 'newest',
  notesOnly: false,

  quickSavePost: null,
  quickSaveNotice: null,
  editingPost: null,
  isAddModalOpen: false,
  isCompanionModalOpen: false,
  addModalInitialText: '',
  clipboardSuggestion: null,
  dismissedClipboardUrls: {},
  undoToast: null,

  bootstrap: async () => {
    const repo = getRepository();
    await repo.init();
    const [preferences, counts, companionState] = await Promise.all([
      repo.getPreferences(),
      repo.getFeedCounts(),
      repo.getCompanionState(),
    ]);
    const initialTab: FeedTab =
      counts.inbox === 0 && counts.all > 0 ? 'all' : 'inbox';
    set({ preferences, companionState, activeTab: initialTab, isHydrated: true });
    await get().refreshAll();
  },

  refreshAll: async () => {
    const seq = ++latestRefreshSeq;
    const repo = getRepository();
    const { activeTab, selectedTagId, selectedAuthorHandle, searchQuery, sortBy, notesOnly } = get();
    set({ isLoading: true });
    try {
      const [posts, counts, tags, authors, companionState] = await Promise.all([
        repo.queryPosts({
          tab: activeTab,
          tagId: selectedTagId,
          authorHandle: selectedAuthorHandle,
          searchQuery,
          sortBy,
          notesOnly,
        }),
        repo.getFeedCounts(),
        repo.listTagsWithCounts(),
        repo.listAuthorsWithCounts(),
        repo.getCompanionState(),
      ]);

      // Drop stale out-of-order refresh results so older queries never overwrite newer saves
      if (seq !== latestRefreshSeq) return;

      // Keep editingPost & quickSavePost synchronized with latest DB state
      const currentEdit = get().editingPost;
      const currentQuick = get().quickSavePost;
      const [refreshedEdit, refreshedQuick] = await Promise.all([
        currentEdit ? repo.getPostById(currentEdit.id) : Promise.resolve(null),
        currentQuick ? repo.getPostById(currentQuick.id) : Promise.resolve(null),
      ]);

      if (seq !== latestRefreshSeq) return;

      set({
        posts,
        counts,
        tags,
        authors,
        companionState,
        editingPost: refreshedEdit,
        quickSavePost: refreshedQuick,
        isLoading: false,
      });
    } catch {
      if (seq === latestRefreshSeq) {
        set({ isLoading: false });
      }
    }
  },

  setActiveTab: async (tab) => {
    set({ activeTab: tab });
    await get().refreshAll();
  },

  setSelectedTagId: async (tagId) => {
    set({ selectedTagId: tagId });
    await get().refreshAll();
  },

  setSelectedAuthorHandle: async (handle) => {
    set({ selectedAuthorHandle: handle });
    await get().refreshAll();
  },

  setSearchQuery: async (query) => {
    set({ searchQuery: query });
    await get().refreshAll();
  },

  setSortBy: async (sortBy) => {
    set({ sortBy });
    await get().refreshAll();
  },

  toggleNotesOnly: async () => {
    set((state) => ({ notesOnly: !state.notesOnly }));
    await get().refreshAll();
  },

  clearFilters: async () => {
    set({
      selectedTagId: null,
      selectedAuthorHandle: null,
      searchQuery: '',
      notesOnly: false,
      sortBy: 'newest',
    });
    await get().refreshAll();
  },

  captureThreadsUrl: async (rawInput, _source, options) => {
    const parsed = parseThreadsUrl(rawInput);
    if (!parsed) {
      return { ok: false, error: '找不到有效的 Threads 文章連結（threads.net 或 threads.com）' };
    }

    const manualContent = options?.contentText?.trim() ?? '';
    const manualHashtags = manualContent ? extractHashtags(manualContent) : [];

    const repo = getRepository();
    const { post, isDuplicate } = await repo.upsertPostFromUrl({
      canonicalUrl: parsed.canonicalUrl,
      originalUrl: parsed.originalUrl,
      postCode: parsed.postCode,
      authorHandle: parsed.authorHandle,
      contentText: manualContent,
      suggestedHashtags: manualHashtags,
      parseStatus: manualContent ? 'parsed' : isWebRuntime ? 'parsed' : 'pending',
    });

    if (isDuplicate) {
      triggerLightHaptic();
      set((state) => ({
        dismissedClipboardUrls: {
          ...state.dismissedClipboardUrls,
          [parsed.canonicalUrl]: true,
        },
        clipboardSuggestion:
          state.clipboardSuggestion?.canonicalUrl === parsed.canonicalUrl
            ? null
            : state.clipboardSuggestion,
        undoToast: {
          message: `已在收藏中（@${post.authorHandle}）`,
          actionLabel: '編輯整理',
          onAction: () => {
            get().openEditSheet(post);
          },
        },
      }));
      return { ok: true, post, isDuplicate: true };
    }

    triggerSuccessHaptic();
    set((state) => {
      // Ensure the newly saved inbox post is immediately visible (switch out of starred/archived or active filters)
      const nextTab: FeedTab =
        state.activeTab === 'all' || state.activeTab === 'inbox'
          ? state.activeTab
          : 'inbox';
      const hadBlockingFilter = Boolean(
        state.selectedTagId ||
          state.selectedAuthorHandle ||
          state.searchQuery.trim() ||
          state.notesOnly ||
          state.activeTab !== nextTab
      );
      const dedupedPosts = state.posts.filter((p) => p.id !== post.id);
      return {
        activeTab: nextTab,
        selectedTagId: null,
        selectedAuthorHandle: null,
        searchQuery: '',
        notesOnly: false,
        posts: hadBlockingFilter ? [post] : [post, ...dedupedPosts],
        counts: {
          ...state.counts,
          inbox: state.counts.inbox + 1,
          all: state.counts.all + 1,
        },
        quickSavePost: post,
        quickSaveNotice: '已秒存至待整理',
        dismissedClipboardUrls: {
          ...state.dismissedClipboardUrls,
          [parsed.canonicalUrl]: true,
        },
        clipboardSuggestion:
          state.clipboardSuggestion?.canonicalUrl === parsed.canonicalUrl
            ? null
            : state.clipboardSuggestion,
      };
    });

    await get().awardCompanionForAction('save_post', { postId: post.id });
    await get().refreshAll();

    // Non-blocking background metadata fetch (skip on Web where browser CORS blocks threads.com HTML)
    if (!manualContent && !isWebRuntime) {
      void get().refetchPostMetadata(post.id);
    }

    // Gentle one-time native store review prompt on saving the 5th post
    if (
      !isWebRuntime &&
      !get().preferences.hasPromptedStoreReview &&
      get().counts.all >= 5
    ) {
      void get().updatePreferences({ hasPromptedStoreReview: true });
      setTimeout(() => {
        void requestGentleStoreReview();
      }, 1800);
    }

    return { ok: true, post, isDuplicate: false };
  },

  refetchPostMetadata: async (postId, manualTrigger = false) => {
    const repo = getRepository();
    const existing = await repo.getPostById(postId);
    if (!existing) return;

    await repo.updatePostMetadata(postId, { parseStatus: 'pending' });
    await get().refreshAll();

    const metadata = await fetchThreadsMetadata(existing.originalUrl || existing.canonicalUrl);
    await repo.updatePostMetadata(postId, {
      authorHandle: metadata.authorHandle || existing.authorHandle,
      authorName: metadata.authorName ?? existing.authorName,
      authorAvatarUrl: metadata.authorAvatarUrl ?? existing.authorAvatarUrl,
      contentText: metadata.contentText || existing.contentText,
      thumbnailUrl: metadata.thumbnailUrl ?? existing.thumbnailUrl,
      suggestedHashtags:
        metadata.suggestedHashtags.length > 0
          ? metadata.suggestedHashtags
          : existing.suggestedHashtags,
      parseStatus: metadata.succeeded ? 'parsed' : 'failed',
    });

    await get().refreshAll();
    const refreshed = await repo.getPostById(postId);
    if (refreshed && get().editingPost?.id === postId) {
      set({ editingPost: refreshed });
    }

    if (manualTrigger) {
      if (metadata.succeeded && (metadata.contentText || metadata.thumbnailUrl)) {
        triggerSuccessHaptic();
        set({ undoToast: { message: '已重新擷取 Threads 貼文預覽' } });
      } else {
        set({
          undoToast: {
            message: '無法取得預覽，可點「貼上摘錄」手動補記',
          },
        });
      }
    }
  },

  toggleStarPost: async (postId) => {
    triggerMediumHaptic();
    const repo = getRepository();
    const updated = await repo.toggleStar(postId);
    if (updated) {
      set({
        undoToast: {
          message: updated.isStarred ? '已加入精選 ★' : '已取消精選',
        },
      });
    }
    await get().refreshAll();
  },

  setPostStatus: async (postId, status, withUndo = true) => {
    triggerMediumHaptic();
    const repo = getRepository();
    const prevCounts = get().counts;
    const previousStatus: PostStatus = status === 'archived' ? 'inbox' : 'archived';
    await repo.setPostStatus(postId, status);
    if (withUndo) {
      set({
        undoToast: {
          message: status === 'archived' ? '已移至歸檔' : '已還原至待整理',
          actionLabel: '復原',
          onAction: async () => {
            await get().setPostStatus(postId, previousStatus, false);
          },
        },
      });
    }
    await get().refreshAll();
    if (status === 'archived' && prevCounts.inbox > 0 && get().counts.inbox === 0) {
      await get().awardCompanionForAction('clear_inbox');
    }
  },

  updatePostNote: async (postId, note) => {
    const repo = getRepository();
    await repo.updatePostNote(postId, note);
    if (note.trim().length > 0) {
      await get().awardCompanionForAction('write_note', { postId });
    }
    await get().refreshAll();
  },

  updatePostContent: async (postId, content) => {
    const repo = getRepository();
    await repo.updatePostContent(postId, content);
    await get().refreshAll();
  },

  deletePost: async (postId) => {
    triggerMediumHaptic();
    const repo = getRepository();
    await repo.deletePost(postId);
    set((state) => ({
      editingPost: state.editingPost?.id === postId ? null : state.editingPost,
      quickSavePost: state.quickSavePost?.id === postId ? null : state.quickSavePost,
      undoToast: { message: '已刪除收藏' },
    }));
    await get().refreshAll();
  },

  createAndAttachTag: async (postId, tagName, colorKey) => {
    const repo = getRepository();
    const prevCounts = get().counts;
    const before = await repo.getPostById(postId);
    const tag = await repo.createTag(tagName, colorKey);
    await repo.attachTagToPost(postId, tag.id);

    if (before?.status === 'inbox') {
      await repo.setPostStatus(postId, 'archived');
      if (get().quickSavePost?.id === postId) {
        set({ quickSaveNotice: '已加標籤並自動歸檔' });
      } else {
        set({
          undoToast: {
            message: `已加 #${tag.name} 並自動歸檔`,
            actionLabel: '放回待整理',
            onAction: async () => {
              await get().setPostStatus(postId, 'inbox', false);
            },
          },
        });
      }
      await get().awardCompanionForAction('tag_archive', { postId });
    }

    triggerLightHaptic();
    await get().refreshAll();
    if (before?.status === 'inbox' && prevCounts.inbox > 0 && get().counts.inbox === 0) {
      await get().awardCompanionForAction('clear_inbox');
    }
  },

  toggleTagOnPost: async (postId, tagId) => {
    const repo = getRepository();
    const prevCounts = get().counts;
    const before = await repo.getPostById(postId);
    const wasAttached = before?.tags.some((t) => t.id === tagId) ?? false;
    await repo.toggleTagOnPost(postId, tagId);

    if (!wasAttached && before?.status === 'inbox') {
      await repo.setPostStatus(postId, 'archived');
      if (get().quickSavePost?.id === postId) {
        set({ quickSaveNotice: '已加標籤並自動歸檔' });
      } else {
        set({
          undoToast: {
            message: '已套用標籤並自動歸檔',
            actionLabel: '放回待整理',
            onAction: async () => {
              await get().setPostStatus(postId, 'inbox', false);
            },
          },
        });
      }
      await get().awardCompanionForAction('tag_archive', { postId });
    }

    triggerLightHaptic();
    await get().refreshAll();
    if (!wasAttached && before?.status === 'inbox' && prevCounts.inbox > 0 && get().counts.inbox === 0) {
      await get().awardCompanionForAction('clear_inbox');
    }
  },

  createTag: async (name, colorKey) => {
    const repo = getRepository();
    await repo.createTag(name, colorKey);
    await get().refreshAll();
  },

  renameTag: async (tagId, name, colorKey) => {
    const repo = getRepository();
    await repo.renameTag(tagId, name, colorKey);
    await get().refreshAll();
  },

  deleteTag: async (tagId) => {
    const repo = getRepository();
    await repo.deleteTag(tagId);
    set((state) => ({
      selectedTagId: state.selectedTagId === tagId ? null : state.selectedTagId,
    }));
    await get().refreshAll();
  },

  openEditSheet: (post) => {
    set({ editingPost: post, quickSavePost: null });
  },

  closeEditSheet: () => {
    set({ editingPost: null });
  },

  dismissQuickSave: () => {
    set({ quickSavePost: null, quickSaveNotice: null });
  },

  setAddModalOpen: (open) => {
    set({ isAddModalOpen: open, ...(open ? {} : { addModalInitialText: '' }) });
  },

  openAddModalWithText: (text) => {
    set({ isAddModalOpen: true, addModalInitialText: text });
  },

  setCompanionModalOpen: (open) => {
    set({ isCompanionModalOpen: open });
  },

  awardCompanionForAction: async (action, opts) => {
    if (get().preferences.companionsEnabled === false) return 0;
    const current = get().companionState;
    const { nextState, pointsAwarded } = awardCompanionPoints(current, action, opts);
    if (pointsAwarded <= 0) return 0;
    const repo = getRepository();
    const saved = await repo.saveCompanionState(nextState);
    set({ companionState: saved });
    return pointsAwarded;
  },

  recordPostRevisit: async (post) => {
    await get().awardCompanionForAction('revisit_old', {
      postId: post.id,
      postCreatedAt: post.createdAt,
    });
  },

  pickRandomRevisitPost: async (excludePostId) => {
    const repo = getRepository();
    const allPosts = await repo.queryPosts({});
    if (allPosts.length === 0) return null;

    const pool =
      excludePostId && allPosts.length > 1
        ? allPosts.filter((p) => p.id !== excludePostId)
        : allPosts;

    const now = Date.now();
    const revisitedToday = new Set(get().companionState.revisitedPostIdsToday ?? []);
    const bonusEligible = pool.filter(
      (p) => now - p.createdAt >= REVISIT_MIN_AGE_MS && !revisitedToday.has(p.id)
    );
    const olderPool = pool.filter((p) => now - p.createdAt >= REVISIT_MIN_AGE_MS);

    const candidates =
      bonusEligible.length > 0
        ? bonusEligible
        : olderPool.length > 0
          ? olderPool
          : pool;

    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    const pointsAwarded = await get().awardCompanionForAction('revisit_old', {
      postId: chosen.id,
      postCreatedAt: chosen.createdAt,
    });

    return { post: chosen, pointsAwarded };
  },

  drawCompanion: async () => {
    const current = get().companionState;
    const outcome = performCompanionDraw(current);
    if (!outcome) return null;
    const repo = getRepository();
    const saved = await repo.saveCompanionState(outcome.nextState);
    set({ companionState: saved });

    // Gentle one-time native store review prompt after drawing the 2nd companion
    if (
      !isWebRuntime &&
      !get().preferences.hasPromptedStoreReview &&
      saved.drawsCount >= 2
    ) {
      void get().updatePreferences({ hasPromptedStoreReview: true });
      setTimeout(() => {
        void requestGentleStoreReview();
      }, 2600);
    }

    return { ...outcome, nextState: saved };
  },

  unlockEasterEggCompanion: async () => {
    const current = get().companionState;
    const outcome = unlockSecretCompanion(current, SECRET_EASTER_EGG_COMPANION_ID);
    if (!outcome) return null;
    if (outcome.alreadyUnlocked) {
      return { companion: outcome.companion, alreadyUnlocked: true };
    }
    const repo = getRepository();
    const saved = await repo.saveCompanionState(outcome.nextState);
    set({ companionState: saved });
    return { companion: outcome.companion, alreadyUnlocked: false };
  },

  setActiveCompanion: async (companionId) => {
    const current = get().companionState;
    if (!current.owned[companionId]) return;
    const repo = getRepository();
    const saved = await repo.saveCompanionState({
      ...current,
      activeCompanionId: companionId,
    });
    set({ companionState: saved });
  },

  evaluateClipboardText: async (text) => {
    const { preferences, dismissedClipboardUrls } = get();
    if (!preferences.clipboardAutoDetect) return;

    const parsed = parseThreadsUrl(text);
    if (!parsed) return;
    if (dismissedClipboardUrls[parsed.canonicalUrl]) return;

    const repo = getRepository();
    const alreadySaved = await repo.getPostByCanonicalUrl(parsed.canonicalUrl);
    if (alreadySaved) {
      set((state) => ({
        dismissedClipboardUrls: {
          ...state.dismissedClipboardUrls,
          [parsed.canonicalUrl]: true,
        },
      }));
      return;
    }

    set({
      clipboardSuggestion: {
        rawUrl: parsed.originalUrl,
        canonicalUrl: parsed.canonicalUrl,
        authorHandle: parsed.authorHandle,
      },
    });
  },

  dismissClipboardSuggestion: () => {
    const current = get().clipboardSuggestion;
    if (!current) return;
    set((state) => ({
      clipboardSuggestion: null,
      dismissedClipboardUrls: {
        ...state.dismissedClipboardUrls,
        [current.canonicalUrl]: true,
      },
    }));
  },

  acceptClipboardSuggestion: async () => {
    const current = get().clipboardSuggestion;
    if (!current) return;
    await get().captureThreadsUrl(current.rawUrl, 'clipboard');
  },

  showToast: (toast) => set({ undoToast: toast }),
  clearToast: () => set({ undoToast: null }),

  updatePreferences: async (partial) => {
    const repo = getRepository();
    const updated = await repo.updatePreferences(partial);
    set({ preferences: updated });
  },

  seedSamplePosts: async () => {
    const repo = getRepository();
    const samples = getSampleSeedItems();
    let added = 0;
    for (const item of samples) {
      const { post, isDuplicate } = await repo.upsertPostFromUrl(item.post);
      if (isDuplicate) continue;
      added += 1;
      for (const tagName of item.tags) {
        const tag = await repo.createTag(tagName);
        await repo.attachTagToPost(post.id, tag.id);
      }
    }
    await get().refreshAll();
    return added;
  },

  checkpointDatabase: async () => {
    const repo = getRepository();
    await repo.checkpoint();
  },

  clearAllData: async () => {
    const repo = getRepository();
    await repo.clearAllData();
    set({
      selectedTagId: null,
      selectedAuthorHandle: null,
      searchQuery: '',
      notesOnly: false,
      editingPost: null,
      quickSavePost: null,
      activeTab: 'inbox',
    });
    await get().refreshAll();
  },
}));
