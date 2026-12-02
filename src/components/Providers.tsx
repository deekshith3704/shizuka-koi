"use client";

import { createContext, useCallback, useContext, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { listenPointer, prefersReducedMotion } from "@/lib/pond";

type Ctx = { navigate: (href: string) => void };
const TransitionCtx = createContext<Ctx>({ navigate: () => {} });
export const useTransitionNav = () => useContext(TransitionCtx);

// The leading and trailing edges of the water that sweeps between pages.
const WAVE_TOP = "M0,70 C240,10 480,0 720,40 C960,80 1200,100 1440,30 L1440,120 L0,120 Z";
const WAVE_BOTTOM = "M0,30 C240,100 480,80 720,40 C960,0 1200,10 1440,70 L1440,120 L0,120 Z";
const EASE = "cubic-bezier(0.65, 0, 0.35, 1)";

export default function Providers({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const overlay = useRef<HTMLDivElement>(null);
  const top = useRef<SVGSVGElement>(null);
  const bottom = useRef<SVGSVGElement>(null);
  const covering = useRef(false);
  const firstPath = useRef(pathname);

  useEffect(() => {
    listenPointer();
    const t = window.setTimeout(() => document.documentElement.classList.remove("first-load"), 1100);
    return () => window.clearTimeout(t);
  }, []);

  const navigate = useCallback(
    (href: string) => {
      const url = new URL(href, window.location.href);
      if (url.pathname === window.location.pathname) {
        // same page: update the query if it changed, then glide to the anchor or the top
        if (url.search !== window.location.search) router.replace(url.pathname + url.search, { scroll: false });
        const el = url.hash ? document.querySelector<HTMLElement>(url.hash) : null;
        const behavior: ScrollBehavior = prefersReducedMotion() ? "auto" : "smooth";
        if (el) el.scrollIntoView({ behavior });
        else window.scrollTo({ top: 0, behavior });
        return;
      }
      if (covering.current) return;
      const el = overlay.current;
      if (!el || prefersReducedMotion() || !el.animate) {
        router.push(href);
        return;
      }
      // start fetching the next page now, so it loads while the water covers the screen
      router.prefetch(href);
      covering.current = true;
      el.style.visibility = "visible";
      top.current?.animate([{ transform: "scaleY(1.6)" }, { transform: "scaleY(0.5)" }], { duration: 520, easing: "ease-out" });
      el.animate([{ transform: "translateY(100%)" }, { transform: "translateY(0%)" }], {
        duration: 520,
        easing: EASE,
        fill: "forwards",
      }).finished.then(() => router.push(href));
    },
    [router],
  );

  // reveal once the new page has rendered
  useEffect(() => {
    if (pathname === firstPath.current) {
      firstPath.current = "";
      return;
    }
    window.scrollTo({ top: 0, behavior: "instant" });
    const el = overlay.current;
    if (!el || !covering.current) return;
    bottom.current?.animate([{ transform: "rotate(180deg) scaleY(0.5)" }, { transform: "rotate(180deg) scaleY(1.6)" }], {
      duration: 650,
      delay: 40,
      easing: "ease-in",
    });
    const anim = el.animate([{ transform: "translateY(0%)" }, { transform: "translateY(-100%)" }], {
      duration: 650,
      delay: 40,
      easing: EASE,
      fill: "forwards",
    });
    anim.finished.then(() => {
      covering.current = false;
      el.style.visibility = "hidden";
      el.getAnimations().forEach((a) => a.cancel());
    });
  }, [pathname]);

  return (
    <TransitionCtx.Provider value={{ navigate }}>
      {children}
      <div ref={overlay} className="page-wave" aria-hidden="true">
        <svg ref={top} className="page-wave-top" viewBox="0 0 1440 120" preserveAspectRatio="none">
          <path d={WAVE_TOP} />
        </svg>
        <div className="page-wave-body">
          <span className="page-wave-word">SHIZUKA</span>
        </div>
        <svg ref={bottom} className="page-wave-bot" viewBox="0 0 1440 120" preserveAspectRatio="none">
          <path d={WAVE_BOTTOM} />
        </svg>
      </div>
    </TransitionCtx.Provider>
  );
}
