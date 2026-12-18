import { Alignment, Fit, Layout, Rive, type StateMachineInput } from '@rive-app/canvas';
import React, { useEffect, useRef } from 'react';
import { resolveRiveAssetUrl } from '@/src/services/riveAssets';
import type { RiveWebPlayerProps } from './RiveWebPlayer';

export const RiveWebPlayer: React.FC<RiveWebPlayerProps> = ({
  src,
  stateMachines,
  width,
  height,
  booleans,
  triggers,
  autoFireTrigger,
  autoFireDelayMs = 120,
  interactive = false,
  onError,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const riveRef = useRef<Rive | null>(null);
  const inputsMapRef = useRef<Map<string, StateMachineInput>>(new Map());
  const prevTriggersRef = useRef<Record<string, number>>({});
  const booleansRef = useRef(booleans);
  booleansRef.current = booleans;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let disposed = false;
    let autoTimer: ReturnType<typeof setTimeout> | null = null;
    inputsMapRef.current = new Map();
    prevTriggersRef.current = { ...(triggers ?? {}) };

    const resolvedSrc = resolveRiveAssetUrl(src);

    const instance = new Rive({
      src: resolvedSrc,
      canvas,
      stateMachines,
      autoplay: true,
      layout: new Layout({
        fit: Fit.Contain,
        alignment: Alignment.Center,
      }),
      onLoad: () => {
        if (disposed) return;
        instance.resizeDrawingSurfaceToCanvas();
        const inputs = instance.stateMachineInputs(stateMachines) ?? [];
        const map = new Map<string, StateMachineInput>();
        for (const inp of inputs) {
          map.set(inp.name, inp);
        }
        inputsMapRef.current = map;

        // Apply initial boolean states immediately upon load
        const currentBooleans = booleansRef.current;
        if (currentBooleans) {
          for (const [key, val] of Object.entries(currentBooleans)) {
            const target = map.get(key);
            if (target) target.value = val;
          }
        }

        // Fire one-shot entrance trigger if requested (e.g. envelope 'open')
        if (autoFireTrigger) {
          autoTimer = setTimeout(() => {
            if (disposed) return;
            const trig = inputsMapRef.current.get(autoFireTrigger);
            if (trig) trig.fire();
          }, autoFireDelayMs);
        }
      },
      onLoadError: () => {
        if (!disposed) {
          onError?.();
        }
      },
    });

    riveRef.current = instance;

    return () => {
      disposed = true;
      if (autoTimer) clearTimeout(autoTimer);
      inputsMapRef.current.clear();
      riveRef.current = null;
      try {
        instance.cleanup();
      } catch {
        // Ignore teardown race if canvas already unmounted
      }
    };
  }, [src, stateMachines, autoFireTrigger, autoFireDelayMs]);

  // Keep drawing surface sharp if container size changes
  useEffect(() => {
    const instance = riveRef.current;
    if (instance) {
      try {
        instance.resizeDrawingSurfaceToCanvas();
      } catch {
        // Ignore if not loaded yet
      }
    }
  }, [width, height]);

  // Sync declarative boolean inputs
  useEffect(() => {
    if (!booleans) return;
    const map = inputsMapRef.current;
    for (const [key, val] of Object.entries(booleans)) {
      const target = map.get(key);
      if (target) {
        target.value = val;
      }
    }
  }, [booleans]);

  // Fire declarative counter-based triggers whenever a counter increments
  useEffect(() => {
    if (!triggers) return;
    const map = inputsMapRef.current;
    const prev = prevTriggersRef.current;
    for (const [key, count] of Object.entries(triggers)) {
      const prevCount = prev[key] ?? 0;
      if (count > prevCount) {
        const target = map.get(key);
        if (target) target.fire();
      }
      prev[key] = count;
    }
  }, [triggers]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      style={{
        width,
        height,
        display: 'block',
        pointerEvents: interactive ? 'auto' : 'none',
        cursor: interactive ? 'pointer' : 'inherit',
        background: 'transparent',
      }}
    />
  );
};
