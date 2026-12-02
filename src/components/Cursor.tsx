"use client";

import { useEffect, useRef } from "react";

/** A ring that trails the pointer and fills over links. Fine pointers only (CSS hides it elsewhere). */
export default function Cursor() {
  const el = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const node = el.current!;
    let x = -100,
      y = -100,
      cx = -100,
      cy = -100,
      raf = 0;
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      node.classList.add("is-on");
      const t = e.target as HTMLElement | null;
      const link = t?.closest?.("a, button, summary, label, [data-cursor]");
      node.classList.toggle("is-link", !!link);
    };
    const leave = () => node.classList.remove("is-on");
    const loop = () => {
      cx += (x - cx) * 0.2;
      cy += (y - cy) * 0.2;
      node.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerleave", leave);
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
    };
  }, []);

  return <div ref={el} className="cursor" aria-hidden="true" />;
}
