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
    enabled: false,
    channel: null,
    updateId: null,
  };
}

export async function checkAndApplyOtaUpdate(): Promise<OtaCheckResult> {
  return {
    status: 'unavailable',
    message: '重新整理頁面即可更新',
  };
}
