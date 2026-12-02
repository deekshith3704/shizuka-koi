// Shared, mutable state between the swimming koi layer and the hero water.
// Plain module state (not React state) so it can be read every frame cheaply.

export type FishState = {
  x: number; // viewport px
  y: number;
  angle: number; // radians, screen space (y down)
  speed: number;
  length: number;
  visible: boolean;
};

export const pond = {
  fish: [] as FishState[],
  pointer: { x: -9999, y: -9999, vx: 0, vy: 0, active: false, down: false },
  /** Increments on every real tap or click (not the touch that starts a scroll). */
  tap: { count: 0, x: 0, y: 0 },
};

let listening = false;
export function listenPointer() {
  if (listening || typeof window === "undefined") return;
  listening = true;
  let lx = 0,
    ly = 0,
    lt = performance.now();
  let downX = 0,
    downY = 0,
    downT = 0,
    downType = "";
  const move = (e: PointerEvent) => {
    const now = performance.now();
    const dt = Math.max(1, now - lt);
    const p = pond.pointer;
    p.vx = ((e.clientX - lx) / dt) * 16;
    p.vy = ((e.clientY - ly) / dt) * 16;
    p.x = e.clientX;
    p.y = e.clientY;
    p.active = true;
    lx = e.clientX;
    ly = e.clientY;
    lt = now;
  };
  const tapAt = (x: number, y: number) => {
    pond.tap = { count: pond.tap.count + 1, x, y };
    window.dispatchEvent(new CustomEvent("pond-tap", { detail: { x, y } }));
  };
  window.addEventListener("pointermove", move, { passive: true });
  window.addEventListener(
    "pointerdown",
    (e) => {
      move(e);
      pond.pointer.down = true;
      downX = e.clientX;
      downY = e.clientY;
      downT = performance.now();
      downType = e.pointerType;
      // a mouse click counts at once; a finger only counts once we know it was a tap
      if (e.pointerType === "mouse") tapAt(e.clientX, e.clientY);
    },
    { passive: true },
  );
  const release = (e: PointerEvent) => {
    pond.pointer.down = false;
    if (downType !== "mouse") {
      const still = Math.hypot(e.clientX - downX, e.clientY - downY) < 12;
      const quick = performance.now() - downT < 400;
      if (e.type === "pointerup" && still && quick) tapAt(e.clientX, e.clientY);
      // a lifted finger is no longer "there": the fish stop avoiding that spot
      pond.pointer.active = false;
    }
  };
  window.addEventListener("pointerup", release, { passive: true });
  // the browser cancels the pointer when a touch turns into a scroll
  window.addEventListener("pointercancel", release, { passive: true });
  document.addEventListener("pointerleave", () => (pond.pointer.active = false));
  window.addEventListener("blur", () => (pond.pointer.active = false));
}

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function isCoarse() {
  return typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
}
