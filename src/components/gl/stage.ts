import { LinearSRGBColorSpace, NoToneMapping, OrthographicCamera, Scene, WebGLRenderer } from "three";

/**
 * A canvas that fills its container: one renderer, one scene, an orthographic camera
 * in CSS pixels (origin at the centre, y up) and a requestAnimationFrame loop.
 */
export class Stage {
  renderer: WebGLRenderer;
  scene = new Scene();
  camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 1000);
  width = 1;
  height = 1;
  onFrame: ((dt: number, t: number) => void) | null = null;
  onResize: ((w: number, h: number) => void) | null = null;

  private raf = 0;
  private last = 0;
  private time = 0;
  private running = false;
  private wanted = false;
  private ro: ResizeObserver;

  constructor(
    private container: HTMLElement,
    { dpr, alpha }: { dpr: number; alpha: boolean },
  ) {
    this.renderer = new WebGLRenderer({ alpha, antialias: false, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, dpr));
    this.renderer.outputColorSpace = LinearSRGBColorSpace;
    this.renderer.toneMapping = NoToneMapping;
    if (alpha) this.renderer.setClearColor(0x000000, 0);
    const c = this.renderer.domElement;
    c.style.cssText = "display:block;width:100%;height:100%";
    container.appendChild(c);
    this.camera.position.z = 100;
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(container);
    this.resize();
    document.addEventListener("visibilitychange", this.onVisibility);
  }

  resize() {
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    if (w === this.width && h === this.height) return;
    this.width = w;
    this.height = h;
    this.renderer.setSize(w, h, false);
    this.camera.left = -w / 2;
    this.camera.right = w / 2;
    this.camera.top = h / 2;
    this.camera.bottom = -h / 2;
    this.camera.updateProjectionMatrix();
    this.onResize?.(w, h);
    if (!this.running) this.renderOnce();
  }

  /** Start the loop (it also pauses by itself while the tab is hidden). */
  start() {
    this.wanted = true;
    if (this.running || document.hidden) return;
    this.running = true;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.loop);
  }

  stop() {
    this.wanted = false;
    this.halt();
  }

  renderOnce() {
    this.onFrame?.(0, this.time);
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.stop();
    this.ro.disconnect();
    document.removeEventListener("visibilitychange", this.onVisibility);
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }

  private halt() {
    this.running = false;
    cancelAnimationFrame(this.raf);
  }

  private onVisibility = () => {
    if (document.hidden) this.halt();
    else if (this.wanted) this.start();
  };

  private loop = (now: number) => {
    if (!this.running) return;
    const dt = Math.min((now - this.last) / 1000, 0.1);
    this.last = now;
    this.time += dt;
    this.onFrame?.(dt, this.time);
    this.renderer.render(this.scene, this.camera);
    this.raf = requestAnimationFrame(this.loop);
  };
}
