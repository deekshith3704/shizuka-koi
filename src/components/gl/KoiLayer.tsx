"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useMounted, useReducedMotion, useViewportWidth, useWebGL2 } from "@/lib/hooks";
import type { KoiController } from "./koiRuntime";

const REST_KEY = "shizuka-koi-rest";

// Desktop: five koi on the home page. Phones keep three, so the narrow screen never crowds.
function countFor(path: string, mobile: boolean) {
  if (path === "/") return mobile ? 3 : 5;
  if (path.startsWith("/visit") || path.startsWith("/collection/")) return 2;
  return 3;
}

/** True once the home hero has mostly scrolled away, and on every page without one. */
function pastHero() {
  const hero = document.getElementById("hero");
  return !hero || hero.getBoundingClientRect().bottom < window.innerHeight * 0.4;
}

function readRest() {
  try {
    return localStorage.getItem(REST_KEY) === "1";
  } catch {
    return false;
  }
}

/**
 * The koi that swim over every page. three.js and the fish textures load once the
 * browser is idle after the first paint, so they never slow the page down.
 * On phones, a small button past the hero lets the reader send the koi back to the pond
 * (they swim off the screen) and call them back again; the hero always keeps its koi.
 */
export default function KoiLayer() {
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const w = useViewportWidth();
  const still = useReducedMotion();
  const supported = useWebGL2();
  const ctl = useRef<KoiController | null>(null);
  const mounted = useMounted(); // the real screen width is only known after hydration
  const mobile = mounted && w < 700;
  const count = mounted ? countFor(pathname, mobile) : 0;
  const countRef = useRef(count);
  // the reader's choice, remembered across pages and visits (the button only renders after hydration)
  const [rest, setRest] = useState(() => (typeof window === "undefined" ? false : readRest()));
  const resting = rest && mobile; // desktop is never affected
  const restingRef = useRef(resting);
  const [past, setPast] = useState(false);
  // only load three.js and the fish once a page actually shows koi
  const [needed, setNeeded] = useState(false);
  if (count > 0 && !needed) setNeeded(true);

  useEffect(() => {
    countRef.current = count;
    ctl.current?.setCount(count);
  }, [count]);

  useEffect(() => {
    restingRef.current = resting;
    ctl.current?.setRest(resting);
  }, [resting]);

  // show the button only once the reader has left the hero
  useEffect(() => {
    if (!mobile) return;
    let raf = 0;
    const check = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setPast(pastHero()));
    };
    check();
    window.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, [mobile, pathname]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !supported || !needed) return;
    let alive = true;
    const load = () =>
      import("./koiRuntime").then((m) => {
        if (alive) ctl.current = m.mountKoi(el, { still, count: countRef.current, rest: restingRef.current });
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

  const toggle = () => {
    const next = !rest;
    setRest(next);
    try {
      localStorage.setItem(REST_KEY, next ? "1" : "0");
    } catch {
      /* private mode: the choice lasts for this visit only */
    }
  };

  return (
    <>
      <div ref={ref} className="koi-layer" aria-hidden="true" />
      {mobile && supported && count > 0 && (
        <button
          type="button"
          className={`koi-rest ${past ? "is-shown" : ""}`}
          aria-pressed={rest}
          onClick={toggle}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
            {rest ? (
              // a koi, coming back
              <path d="M3 8c2-3.2 6.5-3.6 9 0-2.5 3.6-7 3.2-9 0Zm9 0 2.5-2.2v4.4Z" fill="currentColor" />
            ) : (
              // ripples on the pond
              <>
                <circle cx="8" cy="8" r="1.6" fill="currentColor" />
                <circle cx="8" cy="8" r="4.2" fill="none" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
                <circle cx="8" cy="8" r="6.8" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.4" />
              </>
            )}
          </svg>
          <span>{rest ? "Bring the koi back" : "Return koi to the pond"}</span>
        </button>
      )}
    </>
  );
}
