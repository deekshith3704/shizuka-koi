"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useMounted, useReducedMotion, useWebGL2 } from "@/lib/hooks";
import type { KoiController } from "./koiRuntime";

// Phones and desktop show the same koi on every page. The layer ignores taps, so fish
// swimming over text never block a link or button.
function countFor(path: string) {
  if (path === "/") return 5;
  if (path.startsWith("/visit") || path.startsWith("/collection/")) return 2;
  return 3;
}

/**
 * The koi that swim over every page. three.js and the fish textures load once the
 * browser is idle after the first paint, so they never slow the page down.
 */
export default function KoiLayer() {
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const still = useReducedMotion();
  const supported = useWebGL2();
  const ctl = useRef<KoiController | null>(null);
  const mounted = useMounted(); // start the koi only after hydration
  const count = mounted ? countFor(pathname) : 0;
  const countRef = useRef(count);
  // only load three.js and the fish once a page actually shows koi
  const [needed, setNeeded] = useState(false);
  if (count > 0 && !needed) setNeeded(true);

  useEffect(() => {
    countRef.current = count;
    ctl.current?.setCount(count);
  }, [count]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !supported || !needed) return;
    let alive = true;
    const load = () =>
      import("./koiRuntime").then((m) => {
        if (alive) ctl.current = m.mountKoi(el, { still, count: countRef.current });
      });
    const idle = window.requestIdleCallback ? window.requestIdleCallback(load, { timeout: 1200 }) : window.setTimeout(load, 400);
    return () => {
      alive = false;
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      ctl.current?.dispose();
      ctl.current = null;
    };
  }, [still, supported, needed]);

  return <div ref={ref} className="koi-layer" aria-hidden="true" />;
}
