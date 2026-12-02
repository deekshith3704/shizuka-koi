import * as THREE from "three";
import { Stage } from "./stage";
import { pond } from "@/lib/pond";

/*
  A height-field water simulation on the GPU (two half-float render targets, ping-ponged).
  r = height, g = velocity. The pointer, taps, the swimming koi and a light rain drop into it.
  The headline is drawn to a texture and refracted through the water's slope, with the
  red, green and blue channels bent by slightly different amounts for a soft colour fringe.
*/

const MAX_DROPS = 8;

const quadVert = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

const simFrag = /* glsl */ `
  uniform sampler2D uPrev;
  uniform vec2 uTexel;
  uniform float uAspect;
  uniform vec4 uDrops[${MAX_DROPS}];
  uniform int uCount;
  varying vec2 vUv;
  void main() {
    vec4 d = texture2D(uPrev, vUv);
    float avg = (
      texture2D(uPrev, vUv + vec2(uTexel.x, 0.0)).r +
      texture2D(uPrev, vUv - vec2(uTexel.x, 0.0)).r +
      texture2D(uPrev, vUv + vec2(0.0, uTexel.y)).r +
      texture2D(uPrev, vUv - vec2(0.0, uTexel.y)).r) * 0.25;
    d.g += (avg - d.r) * 2.0;
    d.g *= 0.986;
    d.r += d.g;
    d.r *= 0.996;
    for (int i = 0; i < ${MAX_DROPS}; i++) {
      if (i >= uCount) break;
      vec4 drop = uDrops[i];
      vec2 diff = vUv - drop.xy;
      diff.x *= uAspect;
      float k = max(0.0, 1.0 - length(diff) / drop.z);
      k = 0.5 - cos(k * 3.14159265) * 0.5;
      d.r -= k * drop.w;
    }
    gl_FragColor = d;
  }
`;

const showFrag = /* glsl */ `
  uniform sampler2D uWater;
  uniform sampler2D uText;
  uniform vec2 uTexel;
  uniform float uReveal;
  uniform float uTime;
  uniform float uAspect;
  uniform sampler2D uSkyTex;
  uniform float uSkyMix;
  uniform vec2 uSkyScale;
  varying vec2 vUv;

  // soft value noise + fbm for the clouds
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise(p); p = p * 2.03 + vec2(1.7, 9.2); a *= 0.5; }
    return v;
  }

  // A bright day sky with big soft cumulus clouds, as if reflected in a still pond.
  // Clouds: domain-warped fbm for the shapes, a second sample towards the sun for
  // self-shadowing (bright tops, soft grey-blue undersides), drifting slowly.
  float cloudDensity(vec2 p) {
    vec2 q = vec2(fbm(p + vec2(0.0, uTime * 0.01)), fbm(p + vec2(5.2, 1.3)));
    float d = fbm(p + q * 1.6);
    return smoothstep(0.48, 0.78, d);
  }
  vec3 proceduralSky(vec2 uv) {
    vec3 zenith = vec3(0.20, 0.44, 0.82);
    vec3 mid = vec3(0.40, 0.63, 0.90);
    vec3 haze = vec3(0.76, 0.86, 0.96);
    vec3 col = mix(haze, mid, smoothstep(0.0, 0.5, uv.y));
    col = mix(col, zenith, smoothstep(0.45, 1.05, uv.y));
    // the sun is off to the upper left: a soft bright patch
    vec2 sp = vec2((uv.x - 0.18) * uAspect, uv.y - 0.92);
    col += vec3(0.16, 0.14, 0.10) * exp(-dot(sp, sp) * 3.5);
    // clouds
    vec2 cp = vec2(uv.x * uAspect, uv.y) * 2.1 + vec2(uTime * 0.012, 0.0);
    float d = cloudDensity(cp);
    float lit = cloudDensity(cp + vec2(-0.05, 0.07));
    float shade = clamp(d - lit + 0.5, 0.0, 1.0);
    vec3 cloudCol = mix(vec3(1.0, 0.995, 0.98), vec3(0.70, 0.77, 0.88), smoothstep(0.45, 0.85, shade));
    col = mix(col, cloudCol, d * 0.92);
    return col;
  }
  vec3 sky(vec2 uv) {
    vec3 col = proceduralSky(uv);
    if (uSkyMix > 0.001) {
      // a real sky photograph, covering the hero and drifting very slowly
      vec2 p = (uv - 0.5) * uSkyScale + 0.5 + vec2(sin(uTime * 0.03) * 0.02, cos(uTime * 0.025) * 0.012);
      vec3 photo = texture2D(uSkyTex, clamp(p, 0.0, 1.0)).rgb;
      col = mix(col, photo, uSkyMix);
    }
    return col;
  }

  void main() {
    float h  = texture2D(uWater, vUv).r;
    float hx = texture2D(uWater, vUv + vec2(uTexel.x, 0.0)).r - texture2D(uWater, vUv - vec2(uTexel.x, 0.0)).r;
    float hy = texture2D(uWater, vUv + vec2(0.0, uTexel.y)).r - texture2D(uWater, vUv - vec2(0.0, uTexel.y)).r;
    vec2 n = vec2(hx, hy);
    vec2 off = n * 0.42;

    // the reflection bends with the ripples too
    vec3 bg = sky(vUv + off * 0.8);
    bg += h * vec3(0.05, 0.06, 0.08);
    // a faint darker rim, like the edge of a pond
    float r = distance(vUv, vec2(0.5, 0.5));
    bg *= 1.0 - smoothstep(0.6, 1.0, r) * 0.08;

    float aR = texture2D(uText, vUv + off * 1.1).a;
    float aG = texture2D(uText, vUv + off).a;
    float aB = texture2D(uText, vUv + off * 0.92).a;
    vec3 ink = vec3(0.05, 0.075, 0.19);
    vec3 a = vec3(aR, aG, aB) * uReveal;
    vec3 col = mix(bg, ink, a);

    // light catching the slopes of the ripples
    float s = dot(n, normalize(vec2(-0.6, 0.8)));
    col += smoothstep(0.002, 0.03, s) * 0.2;
    col -= vec3(0.10, 0.08, 0.04) * smoothstep(0.002, 0.03, -s);

    gl_FragColor = vec4(col, 1.0);
  }
`;

function makeTarget(w: number, h: number) {
  return new THREE.WebGLRenderTarget(w, h, {
    type: THREE.HalfFloatType,
    format: THREE.RGBAFormat,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: false,
    stencilBuffer: false,
  });
}

function drawText(section: HTMLElement, canvas: HTMLCanvasElement, dpr: number) {
  const box = section.getBoundingClientRect();
  canvas.width = Math.max(2, Math.round(box.width * dpr));
  canvas.height = Math.max(2, Math.round(box.height * dpr));
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.scale(dpr, dpr);
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  section.querySelectorAll<HTMLElement>("[data-water-text] > span").forEach((span) => {
    const cs = getComputedStyle(span);
    const r = span.getBoundingClientRect();
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const c = ctx as CanvasRenderingContext2D & { letterSpacing?: string };
    if ("letterSpacing" in c) c.letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
    let text = span.textContent || "";
    if (cs.textTransform === "uppercase") text = text.toUpperCase();
    ctx.fillText(text, r.left - box.left, r.top - box.top + r.height / 2);
  });
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

/** Owns every WebGL object of the water. */
class WaterEngine {
  private targets: THREE.WebGLRenderTarget[] = [];
  private flip = 0;
  private simW = 2;
  private simH = 2;
  private textCanvas = document.createElement("canvas");
  private textTex: THREE.CanvasTexture;
  private drops = Array.from({ length: MAX_DROPS }, () => new THREE.Vector4());
  private simMat: THREE.ShaderMaterial;
  private simScene = new THREE.Scene();
  private simCam = new THREE.Camera();
  private showMat: THREE.ShaderMaterial;
  private showMesh: THREE.Mesh;
  private queue: [number, number, number, number][] = [];
  private st = { t: 0, rain: 1.2, fishT: 0, lastX: -1, lastY: -1, taps: pond.tap.count, entrance: 0, reveal: 0 };
  private mobile = false;
  private skyAspect = 0; // width / height of the sky photo, once loaded
  private skyTarget = 0;
  private screenAspect = 1;

  constructor(
    private gl: THREE.WebGLRenderer,
    private scene: THREE.Scene,
    private section: HTMLElement,
  ) {
    this.textTex = new THREE.CanvasTexture(this.textCanvas);
    this.textTex.minFilter = THREE.LinearFilter;
    this.textTex.generateMipmaps = false;

    this.simMat = new THREE.ShaderMaterial({
      vertexShader: quadVert,
      fragmentShader: simFrag,
      uniforms: {
        uPrev: { value: null },
        uTexel: { value: new THREE.Vector2() },
        uAspect: { value: 1 },
        uDrops: { value: this.drops },
        uCount: { value: 0 },
      },
    });
    const simMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.simMat);
    simMesh.frustumCulled = false;
    this.simScene.add(simMesh);

    this.showMat = new THREE.ShaderMaterial({
      vertexShader: quadVert,
      fragmentShader: showFrag,
      uniforms: {
        uWater: { value: null },
        uText: { value: this.textTex },
        uTexel: { value: new THREE.Vector2() },
        uReveal: { value: 0 },
        uTime: { value: 0 },
        uAspect: { value: 1 },
        uSkyTex: { value: null },
        uSkyMix: { value: 0 },
        uSkyScale: { value: new THREE.Vector2(1, 1) },
      },
    });
    this.showMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.showMat);
    this.showMesh.frustumCulled = false;
    scene.add(this.showMesh);
  }

  setSize(width: number, height: number) {
    this.mobile = width < 700;
    const w = this.mobile ? 128 : 256;
    const h = Math.max(32, Math.round((w * height) / Math.max(1, width)));
    if (w === this.simW && h === this.simH && this.targets.length) return;
    this.simW = w;
    this.simH = h;
    this.targets.forEach((t) => t.dispose());
    this.targets = [makeTarget(w, h), makeTarget(w, h)];
    const prev = this.gl.getClearColor(new THREE.Color());
    const prevAlpha = this.gl.getClearAlpha();
    this.gl.setClearColor(0x000000, 0);
    for (const t of this.targets) {
      this.gl.setRenderTarget(t);
      this.gl.clear();
    }
    this.gl.setRenderTarget(null);
    this.gl.setClearColor(prev, prevAlpha);
    this.simMat.uniforms.uTexel.value.set(1 / w, 1 / h);
    this.simMat.uniforms.uAspect.value = w / h;
    this.showMat.uniforms.uTexel.value.set(1 / w, 1 / h);
    this.showMat.uniforms.uAspect.value = width / Math.max(1, height);
    this.screenAspect = width / Math.max(1, height);
    this.fitSky();
  }

  /** Load a sky photograph; it fades in over the painted sky once ready. */
  loadSky(url: string) {
    new THREE.TextureLoader().load(
      url,
      (tex) => {
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.generateMipmaps = true;
        const img = tex.image as { width: number; height: number };
        this.skyAspect = img.width / Math.max(1, img.height);
        this.showMat.uniforms.uSkyTex.value = tex;
        this.fitSky();
        this.skyTarget = 1;
      },
      undefined,
      () => {},
    );
  }

  /** Cover the hero with the photo (like CSS background-size: cover), zoomed in a touch so it can sway. */
  private fitSky() {
    if (!this.skyAspect) return;
    const zoom = 0.92;
    const sx = Math.min(1, this.screenAspect / this.skyAspect) * zoom;
    const sy = Math.min(1, this.skyAspect / this.screenAspect) * zoom;
    this.showMat.uniforms.uSkyScale.value.set(sx, sy);
  }

  drawText() {
    drawText(this.section, this.textCanvas, Math.min(2, window.devicePixelRatio || 1));
    this.textTex.needsUpdate = true;
  }

  private add(u: number, v: number, r: number, s: number) {
    if (this.queue.length < MAX_DROPS) this.queue.push([u, v, r, s]);
  }

  step(rawDt: number) {
    if (!this.targets.length) return;
    const dt = Math.min(rawDt, 1 / 20);
    const st = this.st;
    st.t += dt;
    const rect = this.section.getBoundingClientRect();
    const toUv = (x: number, y: number) => [(x - rect.left) / rect.width, 1 - (y - rect.top) / rect.height] as const;
    const inside = (x: number, y: number) => x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;

    // entrance: a stone dropped into the middle of the headline
    if (st.entrance === 0 && st.t > 0.15) {
      this.add(0.5, 0.52, 0.09, 0.5);
      st.entrance = 1;
    }
    if (st.entrance === 1 && st.t > 0.7) {
      this.add(0.32, 0.6, 0.05, 0.25);
      this.add(0.68, 0.42, 0.05, 0.25);
      st.entrance = 2;
    }

    // pointer: trails while moving, a splash on tap or click
    const p = pond.pointer;
    if (p.active && inside(p.x, p.y)) {
      const moved = Math.hypot(p.x - st.lastX, p.y - st.lastY);
      if (moved > 1 && st.lastX >= 0) {
        const [u, v] = toUv(p.x, p.y);
        this.add(u, v, this.mobile ? 0.04 : 0.028, Math.min(0.05, 0.008 + moved * 0.0012));
      }
    }
    st.lastX = p.x;
    st.lastY = p.y;
    // a splash for a real tap or click (not for the touch that starts a scroll)
    if (pond.tap.count !== st.taps) {
      st.taps = pond.tap.count;
      if (inside(pond.tap.x, pond.tap.y)) {
        const [u, v] = toUv(pond.tap.x, pond.tap.y);
        this.add(u, v, 0.06, 0.22);
      }
    }

    // the koi stir the surface behind their tails
    st.fishT -= dt;
    if (st.fishT <= 0) {
      st.fishT = 0.12;
      for (const f of pond.fish) {
        if (!f.visible || !inside(f.x, f.y)) continue;
        const tx = f.x - Math.cos(f.angle) * f.length * 0.45;
        const ty = f.y - Math.sin(f.angle) * f.length * 0.45;
        const [u, v] = toUv(tx, ty);
        this.add(u, v, 0.02, 0.012 + Math.min(0.02, f.speed * 0.0001));
      }
    }

    // light rain so the water is never dead (and alive on phones without a pointer)
    st.rain -= dt;
    if (st.rain <= 0) {
      st.rain = 0.9 + Math.random() * 1.6;
      this.add(Math.random(), Math.random(), 0.025, 0.05);
    }

    // step the simulation
    const read = this.targets[this.flip];
    const write = this.targets[1 - this.flip];
    for (let i = 0; i < MAX_DROPS; i++) {
      const d = this.queue[i];
      if (d) this.drops[i].set(d[0], d[1], d[2], d[3]);
      else this.drops[i].set(0, 0, 0, 0);
    }
    this.simMat.uniforms.uCount.value = this.queue.length;
    this.simMat.uniforms.uPrev.value = read.texture;
    this.gl.setRenderTarget(write);
    this.gl.render(this.simScene, this.simCam);
    this.gl.setRenderTarget(null);
    this.flip = 1 - this.flip;
    this.queue.length = 0;

    st.reveal = Math.min(1, st.reveal + dt * 1.4);
    this.showMat.uniforms.uWater.value = write.texture;
    this.showMat.uniforms.uTime.value = st.t;
    this.showMat.uniforms.uReveal.value = st.reveal;
    const mix = this.showMat.uniforms.uSkyMix;
    mix.value += (this.skyTarget - mix.value) * Math.min(1, dt * 1.5);
  }

  dispose() {
    this.scene.remove(this.showMesh);
    this.targets.forEach((t) => t.dispose());
    this.simMat.dispose();
    this.showMat.dispose();
    this.textTex.dispose();
    this.showMesh.geometry.dispose();
  }
}


export type WaterController = { dispose: () => void };

/**
 * Mount the water into `container` (absolutely filling `section`).
 * Sets data-gl="on" on the section once the headline is drawn, so the DOM copy can hide.
 */
export function mountWater(container: HTMLElement, section: HTMLElement, skyImage?: string): WaterController {
  const mobile = window.innerWidth < 700;
  const stage = new Stage(container, { dpr: mobile ? 1 : 1.5, alpha: false });
  const engine = new WaterEngine(stage.renderer, stage.scene, section);
  if (skyImage) engine.loadSky(skyImage);
  engine.setSize(stage.width, stage.height);
  stage.onResize = (w, h) => engine.setSize(w, h);
  stage.onFrame = (dt) => engine.step(dt);

  let alive = true;
  document.fonts.ready.then(() => {
    if (!alive) return;
    engine.drawText();
    section.setAttribute("data-gl", "on");
  });
  const ro = new ResizeObserver(() => engine.drawText());
  ro.observe(section);
  section.querySelectorAll("[data-water-text] > span").forEach((el) => ro.observe(el));

  // only run while the hero is on screen
  const io = new IntersectionObserver(([e]) => (e.isIntersecting ? stage.start() : stage.stop()), { threshold: 0 });
  io.observe(section);

  return {
    dispose() {
      alive = false;
      io.disconnect();
      ro.disconnect();
      engine.dispose();
      stage.dispose();
      section.removeAttribute("data-gl");
    },
  };
}
