"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion, useWebGL2 } from "@/lib/hooks";

/**
 * Mount inside the hero section: it fills the section, draws its [data-water-text] headline
 * under rippling water, and leaves the plain DOM headline in place until it is ready.
 * three.js is loaded on demand, so it is never part of the first JavaScript download.
 */
export default function HeroWater({ skyImage }: { skyImage?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const supported = useWebGL2();

  useEffect(() => {
    const el = ref.current;
    const section = el?.closest("section");
    if (!el || !section || reduced || !supported) return;
    let alive = true;
    let ctl: { dispose: () => void } | null = null;
    // wait until the browser is idle after first paint, so three.js never delays the page becoming usable
    const load = () =>
      import("./waterRuntime").then((m) => {
        if (alive) ctl = m.mountWater(el, section, skyImage);
      });
    const idle = window.requestIdleCallback ? window.requestIdleCallback(load, { timeout: 800 }) : window.setTimeout(load, 200);
    return () => {
      alive = false;
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      ctl?.dispose();
    };
  }, [reduced, supported, skyImage]);

  return <div ref={ref} className="hero-water" aria-hidden="true" />;
}
