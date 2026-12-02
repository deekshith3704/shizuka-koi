"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useMounted, useReducedMotion, useViewportWidth, useWebGL2 } from "@/lib/hooks";
import type { KoiController } from "./koiRuntime";

function countFor(path: string, w: number) {
  const mobile = w < 700;
  // Phones have no empty margins, so a swimming koi would always sit on top of text:
  // there, the koi swim only in the home hero. Desktop keeps small koi on every page.
  if (path === "/") return mobile ? 3 : 5;
  if (mobile) return 0;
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
  const w = useViewportWidth();
  const still = useReducedMotion();
  const supported = useWebGL2();
  const ctl = useRef<KoiController | null>(null);
  const mounted = useMounted(); // the real screen width is only known after hydration
  const count = mounted ? countFor(pathname, w) : 0;
  const countRef = useRef(count);
  // only load three.js and the fish once a page actually shows koi (phones skip it elsewhere)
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
