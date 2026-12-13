import * as Updates from 'expo-updates';

export interface OtaCheckResult {
  status: 'updated' | 'up_to_date' | 'unavailable' | 'error';
  message: string;
}

export function getOtaChannelInfo(): {
  enabled: boolean;
  channel: string | null;
  updateId: string | null;
} {
  return {
    enabled: Updates.isEnabled,
    channel: Updates.channel ?? null,
    updateId: Updates.updateId ?? null,
  };
}

export async function checkAndApplyOtaUpdate(): Promise<OtaCheckResult> {
  if (!Updates.isEnabled) {
    return {
      status: 'unavailable',
      message: '目前為開發模式，請在獨立安裝的 APK 中使用無線熱更新',
    };
  }

  try {
    const check = await Updates.checkForUpdateAsync();
    if (!check.isAvailable) {
      return {
        status: 'up_to_date',
        message: '目前已經是最新版本',
      };
    }

    await Updates.fetchUpdateAsync();
    await Updates.reloadAsync();
    return {
      status: 'updated',
      message: '已下載最新版並重新啟動',
    };
  } catch (err) {
    return {
      status: 'error',
      message: err instanceof Error ? `更新失敗：${err.message}` : '檢查更新失敗',
    };
  }
}
