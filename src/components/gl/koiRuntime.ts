import { KoiSim, type KoiInit, type KoiMessage } from "./koiSim";
import { FISH_NAMES, fishTexture } from "./fishMaterial";
import { pond, type FishState } from "@/lib/pond";

export type KoiController = { setCount: (n: number) => void; setRest: (on: boolean) => void; dispose: () => void };

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const smooth = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

/** How much of the screen the home hero fills: 1 while it's in view, easing to 0 as it scrolls away. */
function heroFraction() {
  const el = document.getElementById("hero");
  if (!el) return 0;
  const r = el.getBoundingClientRect();
  const H = window.innerHeight;
  const covered = clamp((Math.min(r.bottom, H) - Math.max(r.top, 0)) / H, 0, 1);
  return smooth(0.3, 0.8, covered);
}

/**
 * Mount the koi into a fixed full-screen container. The simulation and drawing run in a
 * Web Worker on an OffscreenCanvas where the browser supports it, otherwise on this thread.
 */
export function mountKoi(
  container: HTMLElement,
  { still, count, rest }: { still: boolean; count: number; rest: boolean },
): KoiController {
  const mobile = window.innerWidth < 700;
  const canvas = document.createElement("canvas");
  canvas.style.cssText = "display:block;width:100%;height:100%";
  container.appendChild(canvas);

  // phones show at most three fish, so they only download three
  const names = mobile ? FISH_NAMES.slice(0, 3) : FISH_NAMES;
  const init: KoiInit = {
    width: container.clientWidth || window.innerWidth,
    height: container.clientHeight || window.innerHeight,
    // phones have 2–3× screens: drawing at only 1.25× made the koi visibly soft, and three
    // small fish are cheap enough to draw at 2×
    dpr: Math.min(window.devicePixelRatio || 1, mobile ? 2 : 1.75),
    still,
    count,
    heroFraction: heroFraction(),
    rest,
    textures: names.map((n) => new URL(fishTexture(n, mobile ? 640 : 800), location.href).href),
  };

  let send: (m: KoiMessage) => void;
  let teardown: () => void;

  if ("transferControlToOffscreen" in canvas && typeof Worker !== "undefined") {
    const worker = new Worker(new URL("./koi.worker.ts", import.meta.url), { type: "module" });
    const off = canvas.transferControlToOffscreen();
    worker.postMessage({ type: "init", canvas: off, init }, [off]);
    worker.onmessage = (e: MessageEvent<{ type: string; fish: FishState[]; message?: string }>) => {
      if (e.data.type === "fish") pond.fish = e.data.fish;
      else if (e.data.type === "ready") container.dataset.koi = "worker";
      else if (e.data.type === "error") container.dataset.koi = "error: " + e.data.message;
    };
    worker.onerror = (e) => {
      container.dataset.koi = "worker failed: " + e.message;
    };
    send = (m) => worker.postMessage(m);
    teardown = () => {
      worker.postMessage({ type: "dispose" });
      worker.terminate();
    };
  } else {
    // main-thread fallback
    const sim = new KoiSim(canvas, init);
    let raf = 0;
    let last = 0;
    let alive = true;
    const loop = (now: number) => {
      sim.frame(last ? (now - last) / 1000 : 0);
      last = now;
      pond.fish = sim.states();
      raf = requestAnimationFrame(loop);
    };
    Promise.all(
      init.textures.map(
        (src) =>
          new Promise<HTMLImageElement>((res, rej) => {
            const img = new Image();
            img.onload = () => res(img);
            img.onerror = rej;
            img.src = src;
          }),
      ),
    )
      .then((imgs) => {
        if (!alive) return;
        sim.addFish(imgs);
        container.dataset.koi = "main";
        if (still) sim.frame(0);
        else raf = requestAnimationFrame(loop);
      })
      .catch(() => {});
    send = (m) => {
      sim.handle(m);
      if (still) sim.frame(0);
    };
    teardown = () => {
      alive = false;
      cancelAnimationFrame(raf);
      sim.dispose();
    };
  }

  // size
  let lastW = init.width;
  let lastH = init.height;
  const ro = new ResizeObserver(() => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    // ignore the small height changes of a phone's address bar sliding in and out
    if (w === lastW && Math.abs(h - lastH) < 160) return;
    lastW = w;
    lastH = h;
    send({ type: "resize", width: w, height: h });
  });
  ro.observe(container);

  // pointer and hero position, coalesced to one message per frame
  let queued = false;
  let lastHero = init.heroFraction;
  const flush = () => {
    queued = false;
    const p = pond.pointer;
    send({ type: "pointer", x: p.x, y: p.y, active: p.active });
    const h = heroFraction();
    if (Math.abs(h - lastHero) > 0.01 || (h === 0) !== (lastHero === 0)) {
      lastHero = h;
      send({ type: "hero", fraction: h });
    }
  };
  const queue = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(flush);
    }
  };
  // a tap or click anywhere scares the koi away from that spot
  // (pond-tap fires for a click, or a finger tap — never for the touch that starts a scroll)
  const tap = (e: Event) => {
    const { x, y } = (e as CustomEvent<{ x: number; y: number }>).detail;
    send({ type: "tap", x, y });
    queue();
  };
  window.addEventListener("pointermove", queue, { passive: true });
  window.addEventListener("pointerup", queue, { passive: true });
  window.addEventListener("pond-tap", tap);
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue, { passive: true });
  // pages change without scrolling (client navigation), so check the hero now and then too
  const poll = window.setInterval(queue, 400);

  return {
    setCount(n) {
      send({ type: "count", count: n });
      queue();
    },
    setRest(on) {
      send({ type: "rest", on });
      queue();
    },
    dispose() {
      ro.disconnect();
      window.clearInterval(poll);
      window.removeEventListener("pointermove", queue);
      window.removeEventListener("pointerup", queue);
      window.removeEventListener("pond-tap", tap);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      teardown();
      canvas.remove();
      pond.fish = [];
    },
  };
}
