"use client";

import { useEffect, useRef, useState } from "react";
import { useMedia, useReducedMotion } from "@/lib/hooks";

/**
 * Muted looping drone film of the mud ponds. It downloads only when it is about to come
 * on screen, uses a smaller file on phones, and stays a still poster under reduced motion.
 */
export default function PondVideo({ className = "", eager = false }: { className?: string; eager?: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();
  const narrow = useMedia("(max-width: 899px)");
  // `eager` (the film is the page's hero): show the poster in the first HTML instead of waiting to scroll near
  const [near, setNear] = useState(eager);
  const [inView, setInView] = useState(false);
  // null until the visitor presses the button; then their choice wins
  const [choice, setChoice] = useState<boolean | null>(null);
  const playing = choice ?? !reduced;
  const src = near && (playing || choice !== null) ? (narrow ? "/story/ponds-mobile.mp4" : "/story/ponds.mp4") : undefined;

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setInView(e.isIntersecting);
        if (e.isIntersecting) setNear(true);
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // play only while near the screen, to save battery
  useEffect(() => {
    const v = ref.current;
    if (!v || !src) return;
    if (playing && inView) v.play().catch(() => {});
    else v.pause();
  }, [playing, inView, src]);

  return (
    <div ref={wrap} className={`pond-video ${className}`}>
      <video
        ref={ref}
        src={src}
        poster={near ? (narrow ? "/story/ponds-poster-sm.webp" : "/story/ponds-poster.webp") : undefined}
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
      />
      <button type="button" className="video-toggle" onClick={() => setChoice(!playing)} aria-label={playing ? "Pause the film" : "Play the film"}>
        {playing ? (
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <rect x="3" y="2" width="2.5" height="10" fill="currentColor" />
            <rect x="8.5" y="2" width="2.5" height="10" fill="currentColor" />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
            <path d="M4 2 L12 7 L4 12 Z" fill="currentColor" />
          </svg>
        )}
      </button>
    </div>
  );
}
