import { useSyncExternalStore } from 'react';

export function useMediaQuery(query: string, serverValue = false): boolean {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(query);
      mq.addEventListener('change', cb);
      return () => mq.removeEventListener('change', cb);
    },
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

/** Phones and small tablets in portrait. Drives the reduced-complexity 3D / layout paths. */
export const useIsMobile = () => useMediaQuery('(max-width: 767px)');
/** True when the primary pointer is touch (no hover). */
export const useIsCoarsePointer = () => useMediaQuery('(hover: none) and (pointer: coarse)');
export const usePrefersReducedMotion = () => useMediaQuery('(prefers-reduced-motion: reduce)');
