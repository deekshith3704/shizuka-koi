/*
  The swimming koi, independent of the DOM so it can run inside a Web Worker
  (on an OffscreenCanvas) or, as a fallback, on the main thread.

  How the motion stays smooth:
  - Each fish swims towards a goal point that always lies inside the screen. A new goal
    is picked well before the old one is reached, so the fish never circles a point.
  - The fish turns by angular velocity, and that angular velocity can only change slowly
    (bounded angular acceleration). So heading, and therefore the path, have no corners.
  - Turning speed is capped, and the fish slows down in a turn like a real koi, which
    keeps the turning circle small enough to stay on screen without ever spinning.
  - Everything eases with exponential smoothing in fixed 1/120 s sub-steps, so the
    motion is identical at any frame rate.
*/
import {
  Group,
  LinearMipmapLinearFilter,
  LinearSRGBColorSpace,
  Mesh,
  NoToneMapping,
  OrthographicCamera,
  Scene,
  Texture,
  WebGLRenderer,
  type Material,
  type ShaderMaterial,
} from "three";
import { FISH_ASPECT, makeFishGeometry, makeFishMaterial } from "./fishMaterial";

export type KoiInit = {
  width: number;
  height: number;
  dpr: number;
  still: boolean;
  count: number;
  heroFraction: number;
  rest: boolean;
  textures: string[]; // absolute URLs
};

export type KoiMessage =
  | { type: "resize"; width: number; height: number }
  | { type: "pointer"; x: number; y: number; active: boolean }
  | { type: "count"; count: number }
  | { type: "hero"; fraction: number }
  | { type: "tap"; x: number; y: number }
  | { type: "rest"; on: boolean };

type Fish = {
  x: number;
  y: number;
  angle: number; // heading, screen space (y down)
  omega: number; // angular velocity, rad/s
  gx: number; // goal
  gy: number;
  goalAge: number;
  speed: number;
  bend: number;
  phase: number;
  amp: number;
  scale: number;
  cruise: number;
  seed: number;
  startle: number;
  fright: number; // 0 … 1, how scared: set by a tap, fades with the startle
  fx: number; // where the fright came from
  fy: number;
  opacity: number;
  target: number;
  out: 0 | 1 | 2; // 0 swimming · 1 leaving through an edge · 2 waiting off-screen
  body: Mesh;
  shadow: Mesh;
  group: Group;
};

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const ease = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);
const rand = (a: number, b: number) => a + Math.random() * (b - a);
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

const STEP = 1 / 120;
const MAX_OMEGA = 0.75; // rad/s while calm
const MAX_OMEGA_STARTLED = 1.5;
const MAX_ALPHA = 1.1; // rad/s² — how quickly the turning itself may change

export class KoiSim {
  renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 1000);
  private geom = makeFishGeometry(FISH_ASPECT);
  private fish: Fish[] = [];
  private W: number;
  private H: number;
  private still: boolean;
  private count: number;
  private hero: number;
  private heroEased: number;
  // "return to the pond": past the hero the koi swim off the screen and wait there
  private rest: boolean;
  private away = false;
  private time = 0;
  private pointer = { x: -9999, y: -9999, active: false };

  constructor(canvas: HTMLCanvasElement | OffscreenCanvas, init: KoiInit) {
    this.W = init.width;
    this.H = init.height;
    this.still = init.still;
    this.count = init.count;
    this.hero = init.heroFraction;
    this.heroEased = init.heroFraction;
    this.rest = init.rest;
    this.renderer =new WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(init.dpr);
    this.renderer.outputColorSpace = LinearSRGBColorSpace;
    this.renderer.toneMapping = NoToneMapping;
    this.renderer.setClearColor(0x000000, 0);
    this.camera.position.z = 100;
    this.resize(init.width, init.height);
  }

  /** Create the fish once their textures (ImageBitmaps or images) are ready. */
  addFish(sources: (ImageBitmap | HTMLImageElement)[]) {
    sources.forEach((src, i) => {
      const tex = new Texture(src);
      tex.flipY = !(typeof ImageBitmap !== "undefined" && src instanceof ImageBitmap);
      tex.generateMipmaps = true;
      tex.minFilter = LinearMipmapLinearFilter;
      tex.anisotropy = 4;
      tex.needsUpdate = true;
      const body = new Mesh(this.geom, makeFishMaterial(tex, false));
      const shadow = new Mesh(this.geom, makeFishMaterial(tex, true));
      shadow.renderOrder = 1;
      body.renderOrder = 2;
      shadow.scale.setScalar(1.04);
      body.frustumCulled = false;
      shadow.frustumCulled = false;
      const group = new Group();
      group.add(shadow, body);
      this.scene.add(group);

      // enter from just outside an edge, already heading in
      const W = this.W;
      const H = this.H;
      const side = i % 4;
      const x = this.still ? rand(0.15, 0.85) * W : side === 0 ? -0.1 * W : side === 1 ? 1.1 * W : rand(0.2, 0.8) * W;
      const y = this.still ? rand(0.2, 0.8) * H : side === 2 ? -0.12 * H : side === 3 ? 1.12 * H : rand(0.25, 0.75) * H;
      const f: Fish = {
        x,
        y,
        angle: Math.atan2(H / 2 - y, W / 2 - x) + rand(-0.25, 0.25),
        omega: 0,
        gx: W / 2,
        gy: H / 2,
        goalAge: 0,
        speed: 0,
        bend: 0,
        phase: rand(0, Math.PI * 2),
        amp: 0.05,
        scale: [1.08, 1.0, 1.04, 0.92, 0.96][i] ?? 1,
        cruise: rand(0.9, 1.1),
        seed: rand(0, 100),
        startle: 0,
        fright: 0,
        fx: 0,
        fy: 0,
        opacity: this.still ? (i < this.count ? 1 : 0) : 0,
        target: i < this.count ? 1 : 0,
        out: 0,
        body,
        shadow,
        group,
      };
      this.fish.push(f);
      this.pickGoal(f);
    });
  }

  handle(m: KoiMessage) {
    if (m.type === "resize") this.resize(m.width, m.height);
    else if (m.type === "pointer") this.pointer = { x: m.x, y: m.y, active: m.active };
    else if (m.type === "count") {
      this.count = m.count;
      this.fish.forEach((f, i) => (f.target = i < m.count ? 1 : 0));
    } else if (m.type === "hero") this.hero = m.fraction;
    else if (m.type === "tap") this.scare(m.x, m.y);
    else if (m.type === "rest") this.rest = m.on;
  }

  /** Head for the nearest screen edge (preferring one ahead, so there is no sharp turn) and swim out. */
  private leave(f: Fish) {
    if (this.still) return;
    const W = this.W;
    const H = this.H;
    // a fish still waiting outside from its entrance simply stays there
    if (f.x < 0 || f.x > W || f.y < 0 || f.y > H) {
      f.out = 2;
      return;
    }
    const m = this.baseLength() * f.scale * 1.5;
    const exits = [
      { x: -m, y: f.y, d: f.x },
      { x: W + m, y: f.y, d: W - f.x },
      { x: f.x, y: -m, d: f.y },
      { x: f.x, y: H + m, d: H - f.y },
    ];
    let best = exits[0];
    let bestScore = Infinity;
    for (const e of exits) {
      const ahead = Math.cos(Math.atan2(e.y - f.y, e.x - f.x) - f.angle); // -1 behind … 1 ahead
      const score = e.d - ahead * Math.min(W, H) * 0.25;
      if (score < bestScore) {
        bestScore = score;
        best = e;
      }
    }
    f.gx = best.x;
    f.gy = best.y;
    f.out = 1;
    f.startle = 0;
    f.fright = 0;
  }

  /** Back into the pond: a fish waiting off-screen turns in from where it left. */
  private comeBack(f: Fish) {
    if (f.out === 2) {
      f.angle = Math.atan2(this.H / 2 - f.y, this.W / 2 - f.x) + rand(-0.3, 0.3);
      f.omega = 0;
      f.bend = 0;
    }
    f.out = 0;
    this.pickGoal(f);
  }

  /** A tap or click: every koi within reach darts away from it, the closest ones hardest. */
  private scare(x: number, y: number) {
    const reach = Math.max(this.W, this.H) * 0.6;
    for (const f of this.fish) {
      if (f.target === 0 || f.out !== 0) continue;
      const d = Math.hypot(f.x - x, f.y - y);
      if (d > reach) continue;
      const near = 1 - d / reach;
      f.fright = Math.max(f.fright, 0.45 + 0.55 * near);
      f.startle = 2.2;
      f.fx = x;
      f.fy = y;
      this.pickGoal(f, { x, y });
      // a quick flick of the tail: an instant push of speed, which then keeps building
      // (only a fish already facing away bolts at once; one facing the tap turns first)
      const L = this.baseLength() * f.scale;
      const facingAway = Math.cos(Math.atan2(f.y - y, f.x - x) - f.angle);
      f.speed += (0.3 * L + 22) * 0.9 * f.fright * Math.max(0, facingAway);
      if (facingAway < 0) f.speed *= 0.75;
    }
  }

  resize(w: number, h: number) {
    this.W = Math.max(1, w);
    this.H = Math.max(1, h);
    this.renderer.setSize(this.W, this.H, false);
    this.camera.left = -this.W / 2;
    this.camera.right = this.W / 2;
    this.camera.top = this.H / 2;
    this.camera.bottom = -this.H / 2;
    this.camera.updateProjectionMatrix();
  }

  /** Body length in CSS px: large over the hero, small over the rest of the site. */
  private baseLength() {
    const W = this.W;
    const mobile = W < 700;
    const big = mobile ? Math.min(W * 0.42, 190) : clamp(W * 0.22, 260, 420);
    // past the hero the koi shrink to about half their hero size, on phones as on desktop
    const small = mobile ? Math.min(W * 0.2, 90) : clamp(W * 0.105, 130, 185);
    return small + (big - small) * this.heroEased;
  }

  /**
   * A new goal ahead of the fish (never behind it, so it never has to U-turn on the spot),
   * inside the screen, away from the other fish and, when startled, away from the pointer.
   */
  private pickGoal(f: Fish, fleeFrom?: { x: number; y: number }) {
    const W = this.W;
    const H = this.H;
    const L = this.baseLength() * f.scale;
    const mx = Math.min(W * 0.14, Math.max(L * 0.45, 60));
    const my = Math.min(H * 0.16, Math.max(L * 0.45, 60));
    const spread = Math.min(W, H) * 0.28; // how far apart the goals should sit
    let best = { x: W / 2, y: H / 2 };
    let bestScore = -Infinity;
    for (let k = 0; k < 24; k++) {
      const p = { x: rand(mx, W - mx), y: rand(my, H - my) };
      const dx = p.x - f.x;
      const dy = p.y - f.y;
      const d = Math.hypot(dx, dy) || 1;
      const ahead = (dx * Math.cos(f.angle) + dy * Math.sin(f.angle)) / d; // -1 behind … 1 ahead
      // open water: far from where the other fish are and where they are going
      let crowd = 0;
      for (const o of this.fish) {
        if (o === f || !o.target) continue;
        const dg = Math.hypot(o.gx - p.x, o.gy - p.y) / spread;
        const dp = Math.hypot(o.x - p.x, o.y - p.y) / spread;
        crowd += Math.exp(-dg * dg) + 0.7 * Math.exp(-dp * dp);
      }
      let score = ahead * 1.2 - Math.abs(d - Math.min(W, H) * 0.55) / Math.min(W, H) - crowd * 2.6;
      if (fleeFrom) score += ((p.x - fleeFrom.x) * (f.x - fleeFrom.x) + (p.y - fleeFrom.y) * (f.y - fleeFrom.y)) > 0 ? 1.5 : -1.5;
      if (score > bestScore) {
        bestScore = score;
        best = p;
      }
    }
    f.gx = best.x;
    f.gy = best.y;
    f.goalAge = 0;
  }

  /** Advance by dt seconds and draw. */
  frame(dt: number) {
    dt = Math.min(dt, 0.1);
    this.heroEased += (this.hero - this.heroEased) * ease(2.2, dt);
    // resting: the hero always keeps its koi; everywhere past it they leave the screen
    const away = this.rest && this.hero < 0.3;
    if (away !== this.away) {
      this.away = away;
      for (const f of this.fish) {
        if (away) this.leave(f);
        else this.comeBack(f);
      }
    }
    // (with reduced motion nothing swims, so resting koi simply fade out)
    const shown = this.still && away ? 0 : this.count;
    this.fish.forEach((f, i) => (f.target = i < shown ? 1 : 0));
    if (!this.still) {
      let left = dt;
      while (left > 1e-5) {
        const h = Math.min(STEP, left);
        this.time += h;
        for (const f of this.fish) this.swim(f, h);
        left -= h;
      }
    }
    this.draw();
    this.renderer.render(this.scene, this.camera);
  }

  states() {
    return this.fish.map((f) => ({
      x: f.x,
      y: f.y,
      angle: f.angle,
      speed: f.speed,
      length: this.baseLength() * f.scale,
      visible: f.opacity > 0.02 && f.out !== 2,
    }));
  }

  private swim(f: Fish, dt: number) {
    if (f.out === 2) return; // waiting off-screen until the koi are called back
    const L = this.baseLength() * f.scale;
    const base = 0.3 * L + 22; // px/s: calm, a little faster for bigger fish
    f.goalAge += dt;

    // startled by a close pointer: new goal away from it, and a short burst
    const p = this.pointer;
    if (p.active && f.out === 0) {
      const d = Math.hypot(f.x - p.x, f.y - p.y);
      const R = this.W < 700 ? 120 : 190;
      if (d < R && f.startle <= 0.2) {
        f.startle = 1.4;
        this.pickGoal(f, p);
      }
    }
    f.startle = Math.max(0, f.startle - dt);

    // choose the next goal well before arriving, or if this one has taken too long
    const toGoal = Math.hypot(f.gx - f.x, f.gy - f.y);
    // (a leaving koi keeps its exit as the goal)
    if (f.out === 0 && (toGoal < L * 1.6 || f.goalAge > 12)) this.pickGoal(f);

    // where it wants to go: towards the goal, nudged apart from close neighbours
    let wx = (f.gx - f.x) / (toGoal || 1);
    let wy = (f.gy - f.y) / (toGoal || 1);
    const R = L * 1.3;
    for (const o of this.fish) {
      if (o === f || o.opacity < 0.1 || o.out === 2) continue;
      const dx = f.x - o.x;
      const dy = f.y - o.y;
      const d = Math.hypot(dx, dy);
      if (d < R && d > 0.01) {
        const k = (1 - d / R) * (1 - d / R) * 2.4;
        wx += (dx / d) * k;
        wy += (dy / d) * k;
      }
    }
    // look ahead along the heading: if the fish would soon cross an edge, start turning in now
    // (skipped while it is leaving, since then crossing the edge is the point)
    if (f.out === 0) {
      const look = L * 1.4 + f.speed * 1.2;
      const ax = f.x + Math.cos(f.angle) * look;
      const ay = f.y + Math.sin(f.angle) * look;
      const m = Math.min(this.W, this.H) * 0.06;
      // (a frightened koi may dart briefly past the edge to get away)
      const push = (2.2 / Math.max(1, L)) * (1 - 0.7 * Math.min(1, f.fright * (f.startle / 2.2)));
      if (ax < m) wx += (m - ax) * push;
      if (ax > this.W - m) wx -= (ax - (this.W - m)) * push;
      if (ay < m) wy += (m - ay) * push;
      if (ay > this.H - m) wy -= (ay - (this.H - m)) * push;
    }
    // frightened: swim straight away from where the tap landed
    if (f.fright > 0 && f.startle > 0) {
      const ax = f.x - f.fx;
      const ay = f.y - f.fy;
      const ad = Math.hypot(ax, ay) || 1;
      const k = 3.5 * f.fright * Math.min(1, f.startle / 1.2);
      wx += (ax / ad) * k;
      wy += (ay / ad) * k;
    }
    // a slow, gentle meander on top
    const meander = 0.2 * Math.sin(this.time * 0.35 + f.seed) + 0.1 * Math.sin(this.time * 0.83 + f.seed * 1.7);
    const err = wrap(Math.atan2(wy, wx) + meander - f.angle);

    // speed: a slow breathing cruise, a little slower in turns, brisker when startled,
    // and never below a steady minimum, so a koi never stalls or pivots on the spot
    const breathe = 0.9 + 0.15 * Math.sin(this.time * 0.23 + f.seed);
    const turning = clamp(Math.abs(f.omega) / MAX_OMEGA, 0, 1);
    const scared = f.fright * Math.min(1, f.startle / 2.2); // fades out as it calms down
    const leaving = f.out === 1 ? 1.3 : 1; // a purposeful, unhurried swim home
    const target = Math.max(
      base * 0.7,
      base * f.cruise * breathe * leaving * (1 - 0.25 * turning) * (1 + f.startle * 0.6 + scared * 2.4),
    );
    f.speed += (target - f.speed) * ease(f.startle > 0 ? (scared > 0.05 ? 5 : 2.5) : 0.9, dt);
    if (f.startle <= 0) f.fright = 0;

    // turning: angular velocity eases towards what is needed, its change is bounded,
    // and it can never exceed speed / (0.8 × body length): the turning circle is always
    // wider than the fish, so it reads as swimming round, never spinning
    const maxOmega = Math.min(f.fright > 0 ? 2.4 : f.startle > 0 ? MAX_OMEGA_STARTLED : MAX_OMEGA, f.speed / (L * (f.fright > 0 ? 0.3 : 0.55)));
    const targetOmega = clamp(err * (f.fright > 0 ? 2 : 0.9), -maxOmega, maxOmega);
    const maxAlpha = f.fright > 0 ? MAX_ALPHA * 10 : f.startle > 0 ? MAX_ALPHA * 2 : MAX_ALPHA;
    f.omega += clamp((targetOmega - f.omega) * ease(2.5, dt), -maxAlpha * dt, maxAlpha * dt);
    f.omega = clamp(f.omega, -maxOmega, maxOmega);
    f.angle = wrap(f.angle + f.omega * dt);

    const hx = Math.cos(f.angle);
    const hy = Math.sin(f.angle);
    f.x += hx * f.speed * dt;
    f.y += hy * f.speed * dt;
    // fully past the edge (body and shadow): it has left, and waits there
    const gone = L * 0.75;
    if (f.out === 1 && (f.x < -gone || f.x > this.W + gone || f.y < -gone || f.y > this.H + gone)) f.out = 2;

    // body bend follows the turn: curvature = ω / v, tail offset ≈ L / 2R towards the inside
    const curv = f.omega / Math.max(f.speed, 10);
    f.bend += (clamp(curv * L * 0.5, -0.3, 0.3) - f.bend) * ease(4, dt);

    // tail: a slow, graceful beat that quickens and widens with speed
    const ratio = f.speed / base;
    f.phase += dt * Math.PI * 2 * (0.5 + 0.55 * ratio);
    const targetAmp = 0.05 + 0.035 * clamp(ratio - 0.8, 0, 1.5);
    f.amp += (targetAmp - f.amp) * ease(3, dt);

    f.opacity += (f.target - f.opacity) * ease(1.4, dt);
  }

  private draw() {
    const W = this.W;
    const H = this.H;
    for (const f of this.fish) {
      if (this.still) f.opacity = f.target;
      const visible = f.opacity > 0.02 && f.out !== 2;
      f.group.visible = visible;
      if (!visible) continue;
      const L = this.baseLength() * f.scale;
      f.group.position.set(f.x - W / 2, H / 2 - f.y, 0);
      f.group.rotation.z = -f.angle - Math.PI / 2;
      f.group.scale.setScalar(L);
      for (const m of [f.body, f.shadow]) {
        const u = (m.material as ShaderMaterial).uniforms;
        u.uPhase.value = f.phase;
        u.uAmp.value = this.still ? 0.04 : f.amp;
        u.uTurn.value = f.bend;
        u.uOpacity.value = f.opacity;
      }
      // the shadow falls the same way on screen whatever the heading; deeper for big fish
      const depth = 0.6 + 0.4 * this.heroEased;
      const ox = (12 * depth) / L;
      const oy = (-20 * depth) / L;
      const r = -f.group.rotation.z;
      f.shadow.position.set(ox * Math.cos(r) - oy * Math.sin(r), ox * Math.sin(r) + oy * Math.cos(r), 0);
    }
  }

  dispose() {
    for (const f of this.fish) {
      this.scene.remove(f.group);
      (f.body.material as Material).dispose();
      (f.shadow.material as Material).dispose();
    }
    this.geom.dispose();
    this.renderer.dispose();
  }
}
