import * as THREE from "three";

// A koi texture on a tall plane. The vertex shader bends the body:
// a travelling sine wave that grows towards the tail (the swim stroke),
// plus a curve along the spine when the fish turns.
const vertex = /* glsl */ `
  uniform float uPhase;
  uniform float uAmp;
  uniform float uTurn;
  uniform float uLen;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = position;
    float t = 1.0 - uv.y;               // 0 at the head, 1 at the tail
    float stroke = sin(uPhase - t * 5.2) * uAmp * pow(t, 1.5);
    float headSway = sin(uPhase + 1.2) * uAmp * 0.12 * (1.0 - t);
    float bend = uTurn * t * t;
    p.x += (stroke + headSway + bend) * uLen;
    // pull the tail in slightly as it swings so the body keeps its length
    p.y += abs(stroke + bend) * uLen * 0.18 * t;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const fragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform float uShadow;
  varying vec2 vUv;
  void main() {
    if (uShadow > 0.5) {
      vec2 o = vec2(0.045, 0.02);
      float a = texture2D(uMap, vUv).a * 0.24;
      a += texture2D(uMap, vUv + vec2( o.x, 0.0)).a * 0.12;
      a += texture2D(uMap, vUv + vec2(-o.x, 0.0)).a * 0.12;
      a += texture2D(uMap, vUv + vec2(0.0,  o.y)).a * 0.12;
      a += texture2D(uMap, vUv + vec2(0.0, -o.y)).a * 0.12;
      a += texture2D(uMap, vUv + o).a * 0.07;
      a += texture2D(uMap, vUv - o).a * 0.07;
      a += texture2D(uMap, vUv + vec2(o.x, -o.y)).a * 0.07;
      a += texture2D(uMap, vUv + vec2(-o.x, o.y)).a * 0.07;
      gl_FragColor = vec4(0.02, 0.04, 0.16, a * 0.42 * uOpacity);
    } else {
      vec4 c = texture2D(uMap, vUv);
      if (c.a < 0.01) discard;
      gl_FragColor = vec4(c.rgb, c.a * uOpacity);
    }
  }
`;

export function makeFishMaterial(map: THREE.Texture, shadow: boolean) {
  return new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    uniforms: {
      uMap: { value: map },
      uPhase: { value: 0 },
      uAmp: { value: 0.08 },
      uTurn: { value: 0 },
      uLen: { value: 1 },
      uOpacity: { value: 0 },
      uShadow: { value: shadow ? 1 : 0 },
    },
  });
}

/** Unit-height plane (width = aspect), many rows so the body bends smoothly. */
export function makeFishGeometry(aspect: number) {
  return new THREE.PlaneGeometry(aspect, 1, 1, 48);
}

const cache = new Map<string, Promise<THREE.Texture>>();
export function loadFishTexture(url: string) {
  if (!cache.has(url)) {
    cache.set(
      url,
      new Promise((resolve, reject) => {
        new THREE.TextureLoader().load(
          url,
          (t) => {
            t.generateMipmaps = true;
            t.minFilter = THREE.LinearMipmapLinearFilter;
            t.anisotropy = 4;
            resolve(t);
          },
          undefined,
          reject,
        );
      }),
    );
  }
  return cache.get(url)!;
}

export const FISH_NAMES = ["kohaku", "showa", "karasu", "midori", "ogon"];
export const FISH_ASPECT = 0.5;

/** Light textures made for the GPU: 640 px tall on phones, 800 for the school, 1024 for close-ups. */
export function fishTexture(name: string, size: 640 | 800 | 1024) {
  return `/koi/tex/${name}-${size}.webp`;
}

/** "/koi/kohaku.webp" → "kohaku" */
export function fishName(image: string) {
  return image.split("/").pop()!.replace(".webp", "");
}
