"use client";

import { useCallback, useSyncExternalStore } from "react";

/** Live result of a CSS media query. `serverValue` is used for the server render and hydration. */
export function useMedia(query: string, serverValue = false) {
  const subscribe = useCallback(
    (cb: () => void) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}

export const useReducedMotion = () => useMedia("(prefers-reduced-motion: reduce)");

const noop = () => () => {};

/** False during the server render and hydration, true afterwards. */
export function useMounted() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}

const subscribeResize = (cb: () => void) => {
  window.addEventListener("resize", cb);
  return () => window.removeEventListener("resize", cb);
};

export function useViewportWidth(serverValue = 1440) {
  return useSyncExternalStore(
    subscribeResize,
    () => window.innerWidth,
    () => serverValue,
  );
}

/** Whether the browser has WebGL2 (needed for the water's float render targets). */
export function useWebGL2() {
  return useSyncExternalStore(
    noop,
    () => typeof WebGL2RenderingContext !== "undefined",
    () => false,
  );
}
