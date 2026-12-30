let lastShareActivityAt = 0;

const SHARE_QUIET_WINDOW_MS = 12_000;

/**
 * Records that an OS share intent was just received or is being processed,
 * preventing background OTA auto-reloads from interrupting an active share capture.
 */
export function markShareIntentActivity(): void {
  lastShareActivityAt = Date.now();
}

export function isRecentlyHandlingShare(): boolean {
  return Date.now() - lastShareActivityAt < SHARE_QUIET_WINDOW_MS;
}
