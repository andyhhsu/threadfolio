import type {
  AppPreferences,
  AuthorSummary,
  BackupPayloadV1,
  CompanionState,
  ImportSummary,
  ParseStatus,
  PostQueryFilters,
  PostStatus,
  SavedPost,
  Tag,
  TagColorKey,
  TagWithCount,
  UpsertPostResult,
} from '@/src/types/models';

export interface CreatePostInput {
  canonicalUrl: string;
  originalUrl: string;
  postCode: string | null;
  authorHandle: string;
  authorName?: string | null;
  authorAvatarUrl?: string | null;
  contentText?: string;
  thumbnailUrl?: string | null;
  suggestedHashtags?: string[];
  note?: string;
  status?: PostStatus;
  isStarred?: boolean;
  parseStatus?: ParseStatus;
  createdAt?: number;
}

export interface UpdatePostMetadataInput {
  authorHandle?: string;
  authorName?: string | null;
  authorAvatarUrl?: string | null;
  contentText?: string;
  thumbnailUrl?: string | null;
  suggestedHashtags?: string[];
  parseStatus?: ParseStatus;
}

export interface FeedCounts {
  inbox: number;
  all: number;
  starred: number;
  archived: number;
}

export interface ThreadRepository {
  init(): Promise<void>;

  // Posts
  upsertPostFromUrl(input: CreatePostInput): Promise<UpsertPostResult>;
  getPostById(id: string): Promise<SavedPost | null>;
  getPostByCanonicalUrl(canonicalUrl: string): Promise<SavedPost | null>;
  queryPosts(filters?: PostQueryFilters): Promise<SavedPost[]>;
  getFeedCounts(): Promise<FeedCounts>;
  updatePostMetadata(id: string, input: UpdatePostMetadataInput): Promise<SavedPost | null>;
  updatePostNote(id: string, note: string): Promise<SavedPost | null>;
  updatePostContent(id: string, contentText: string): Promise<SavedPost | null>;
  setPostStatus(id: string, status: PostStatus): Promise<SavedPost | null>;
  toggleStar(id: string): Promise<SavedPost | null>;
  deletePost(id: string): Promise<void>;

  // Tags
  listTagsWithCounts(): Promise<TagWithCount[]>;
  createTag(name: string, colorKey?: TagColorKey): Promise<Tag>;
  renameTag(tagId: string, name: string, colorKey?: TagColorKey): Promise<Tag | null>;
  deleteTag(tagId: string): Promise<void>;
  attachTagToPost(postId: string, tagId: string): Promise<SavedPost | null>;
  detachTagFromPost(postId: string, tagId: string): Promise<SavedPost | null>;
  toggleTagOnPost(postId: string, tagId: string): Promise<SavedPost | null>;

  // Authors
  listAuthorsWithCounts(): Promise<AuthorSummary[]>;

  // Preferences
  getPreferences(): Promise<AppPreferences>;
  updatePreferences(partial: Partial<AppPreferences>): Promise<AppPreferences>;

  // Study Companions (v1.1)
  getCompanionState(): Promise<CompanionState>;
  saveCompanionState(state: CompanionState): Promise<CompanionState>;

  // Backup / Restore & Maintenance
  exportBackupPayload(): Promise<BackupPayloadV1>;
  importBackupPayload(payload: BackupPayloadV1): Promise<ImportSummary>;
  checkpoint(): Promise<void>;
  clearAllData(): Promise<void>;
}
