export type PostStatus = 'inbox' | 'archived';

export type ParseStatus = 'pending' | 'parsed' | 'failed';

export type ThemePreference = 'system' | 'light' | 'dark';

export type OpenLinkBehavior = 'threads_app' | 'in_app_browser';

export type FeedTab = 'inbox' | 'all' | 'starred' | 'archived';

export type SortOrder = 'newest' | 'oldest' | 'updated';

export type TagColorKey =
  | 'terracotta'
  | 'sage'
  | 'indigo'
  | 'amber'
  | 'plum'
  | 'slate'
  | 'ochre'
  | 'mist';

export interface Tag {
  id: string;
  name: string;
  colorKey: TagColorKey;
  createdAt: number;
}

export interface TagWithCount extends Tag {
  postCount: number;
}

export interface AuthorSummary {
  authorHandle: string;
  authorName: string | null;
  authorAvatarUrl: string | null;
  postCount: number;
  latestSavedAt: number;
}

export interface SavedPost {
  id: string;
  canonicalUrl: string;
  originalUrl: string;
  postCode: string | null;
  authorHandle: string;
  authorName: string | null;
  authorAvatarUrl: string | null;
  contentText: string;
  thumbnailUrl: string | null;
  suggestedHashtags: string[];
  note: string;
  status: PostStatus;
  isStarred: boolean;
  parseStatus: ParseStatus;
  createdAt: number;
  updatedAt: number;
  tags: Tag[];
}

export interface PostQueryFilters {
  tab?: FeedTab;
  tagId?: string | null;
  authorHandle?: string | null;
  searchQuery?: string;
  sortBy?: SortOrder;
  notesOnly?: boolean;
}

export interface UpsertPostResult {
  post: SavedPost;
  isDuplicate: boolean;
}

export type CompanionRarity = 'common' | 'rare' | 'legendary';

export type CompanionRewardAction =
  | 'save_post'
  | 'tag_archive'
  | 'write_note'
  | 'revisit_old'
  | 'clear_inbox';

export interface OwnedCompanionRecord {
  companionId: string;
  count: number;
  firstObtainedAt: number;
  lastObtainedAt: number;
}

export interface CompanionState {
  points: number;
  totalEarnedPoints: number;
  drawsCount: number;
  pityCounter: number;
  activeCompanionId: string | null;
  owned: Record<string, OwnedCompanionRecord>;
  rewardedSavePostIds: string[];
  rewardedTagPostIds: string[];
  rewardedNotePostIds: string[];
  lastInboxClearDate: string | null;
  revisitLogDate: string | null;
  revisitedPostIdsToday: string[];
}

export interface BackupPayloadV1 {
  version: 1;
  app: 'ThreadFolio';
  exportedAt: string;
  tags: Tag[];
  posts: Array<Omit<SavedPost, 'tags'> & { tagNames: string[] }>;
  companionState?: CompanionState;
}

export interface ImportSummary {
  addedPosts: number;
  skippedDuplicates: number;
  addedTags: number;
}

export interface AppPreferences {
  themePreference: ThemePreference;
  clipboardAutoDetect: boolean;
  openLinkBehavior: OpenLinkBehavior;
  hasDismissedGestureHint?: boolean;
  companionsEnabled?: boolean;
  hasPromptedStoreReview?: boolean;
  lastBackupAt?: number;
}
