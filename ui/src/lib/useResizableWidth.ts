import { useCallback, useState } from "react";

/** Space the middle (results) column always keeps, so a pane can't swallow it. */
const MIN_CENTER_WIDTH = 320;

function clamp(width: number, min: number, max: number): number {
  const viewportMax = Math.max(min, window.innerWidth - MIN_CENTER_WIDTH);
  return Math.round(Math.min(Math.max(width, min), max, viewportMax));
}

function readStored(key: string): number | null {
  try {
    const value = Number(localStorage.getItem(key));
    return Number.isFinite(value) && value > 0 ? value : null;
  } catch {
    return null;
  }
}

/**
 * Pane width that the user can drag, remembered across launches under
 * `storageKey`. `reset` returns it to `defaultWidth`.
 */
export function useResizableWidth(
  storageKey: string,
  defaultWidth: number,
  min: number,
  max: number,
) {
  const [width, setWidthState] = useState(() =>
    clamp(readStored(storageKey) ?? defaultWidth, min, max),
  );

  const setWidth = useCallback(
    (next: number) => {
      const clamped = clamp(next, min, max);
      setWidthState(clamped);
      try {
        localStorage.setItem(storageKey, String(clamped));
      } catch {
        // Storage unavailable — width still applies for this session.
      }
    },
    [storageKey, min, max],
  );

  const reset = useCallback(() => setWidth(defaultWidth), [setWidth, defaultWidth]);

  return { width, setWidth, reset };
}
