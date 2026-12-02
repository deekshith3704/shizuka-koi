/// <reference lib="webworker" />
// Runs the koi off the main thread: scrolling, React and images can never make them stutter.
import { KoiSim, type KoiInit, type KoiMessage } from "./koiSim";

type In = { type: "init"; canvas: OffscreenCanvas; init: KoiInit } | KoiMessage | { type: "dispose" };

let sim: KoiSim | null = null;
let raf = 0;
let last = 0;
let frameNo = 0;

const scope = self as unknown as DedicatedWorkerGlobalScope;
const rafFn: (cb: (t: number) => void) => number =
  typeof scope.requestAnimationFrame === "function" ? scope.requestAnimationFrame.bind(scope) : (cb) => setTimeout(() => cb(performance.now()), 16) as unknown as number;
const cancelFn: (id: number) => void =
  typeof scope.cancelAnimationFrame === "function" ? scope.cancelAnimationFrame.bind(scope) : (id) => clearTimeout(id);

async function loadBitmaps(urls: string[]) {
  return Promise.all(
    urls.map(async (u) => {
      const blob = await (await fetch(u)).blob();
      return createImageBitmap(blob, { imageOrientation: "flipY", premultiplyAlpha: "none" });
    }),
  );
}

function loop(now: number) {
  if (!sim) return;
  const dt = last ? (now - last) / 1000 : 0;
  last = now;
  sim.frame(dt);
  // send positions back for the hero water every other frame
  if (++frameNo % 2 === 0) scope.postMessage({ type: "fish", fish: sim.states() });
  raf = rafFn(loop);
}

scope.onmessage = async (e: MessageEvent<In>) => {
  const m = e.data;
  if (m.type === "init") {
    sim = new KoiSim(m.canvas, m.init);
    try {
      sim.addFish(await loadBitmaps(m.init.textures));
      scope.postMessage({ type: "ready" });
    } catch (err) {
      scope.postMessage({ type: "error", message: String(err) });
      return;
    }
    if (m.init.still) sim.frame(0);
    else raf = rafFn(loop);
  } else if (m.type === "dispose") {
    cancelFn(raf);
    sim?.dispose();
    sim = null;
  } else if (sim) {
    sim.handle(m);
    if (!raf) sim.frame(0); // reduced motion: redraw once on change
  }
};
