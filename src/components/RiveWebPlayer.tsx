import React from 'react';

export interface RiveWebPlayerProps {
  src: string;
  stateMachines: string;
  width: number;
  height: number;
  booleans?: Record<string, boolean>;
  triggers?: Record<string, number>;
  autoFireTrigger?: string;
  autoFireDelayMs?: number;
  interactive?: boolean;
  onError?: () => void;
}

/**
 * Native stub: Rive web canvas runtime is only loaded in `.web.tsx`
 * so Android/iOS bundles stay lightweight and 100% OTA-compatible.
 */
export const RiveWebPlayer: React.FC<RiveWebPlayerProps> = () => null;
