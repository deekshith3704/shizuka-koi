import { Group, Mesh, type ShaderMaterial, type Texture } from "three";
import { Stage } from "./stage";
import { FISH_ASPECT, fishName, fishTexture, loadFishTexture, makeFishGeometry, makeFishMaterial } from "./fishMaterial";

/** One koi swimming slow, wide loops inside its frame (koi detail pages). */
class SpecimenFish {
  private geom = makeFishGeometry(FISH_ASPECT);
  private body: ShaderMaterial;
  private shadowMat: ShaderMaterial;
  private shadow: Mesh;
  private group = new Group();
  private elapsed = 0;

  constructor(
    private stage: Stage,
    tex: Texture,
    private still: boolean,
  ) {
    this.body = makeFishMaterial(tex, false);
    this.shadowMat = makeFishMaterial(tex, true);
    this.shadow = new Mesh(this.geom, this.shadowMat);
    const b = new Mesh(this.geom, this.body);
    this.shadow.renderOrder = 1;
    b.renderOrder = 2;
    this.shadow.scale.setScalar(1.04);
    this.group.add(this.shadow, b);
    stage.scene.add(this.group);
  }

  frame(dt: number) {
    this.elapsed += dt;
    const t = this.still ? 2 : this.elapsed;
    const { width, height } = this.stage;
    const L = Math.min(height * 0.62, width * 0.9);
    const rx = Math.max(0, width * 0.5 - L * 0.32) * 0.55;
    const ry = Math.max(0, height * 0.5 - L * 0.42) * 0.45;
    const w = 0.2; // loop speed
    // a lissajous loop; heading follows the derivative, the body bend the curvature
    const x = Math.sin(t * w) * rx;
    const y = Math.sin(t * w * 2) * ry;
    const dx = Math.cos(t * w) * rx * w;
    const dy = Math.cos(t * w * 2) * ry * w * 2;
    const ddx = -Math.sin(t * w) * rx * w * w;
    const ddy = -Math.sin(t * w * 2) * ry * 4 * w * w;
    const curv = (dx * ddy - dy * ddx) / Math.pow(dx * dx + dy * dy + 1e-3, 1.5);
    this.group.position.set(x, y, 0);
    this.group.rotation.z = Math.atan2(dy, dx) - Math.PI / 2;
    this.group.scale.setScalar(L);
    const r = -this.group.rotation.z;
    const ox = 14 / L;
    const oy = -24 / L;
    this.shadow.position.set(ox * Math.cos(r) - oy * Math.sin(r), ox * Math.sin(r) + oy * Math.cos(r), 0);
    for (const m of [this.body, this.shadowMat]) {
      m.uniforms.uPhase.value = t * 3.8;
      m.uniforms.uAmp.value = this.still ? 0.04 : 0.07;
      m.uniforms.uTurn.value = Math.max(-0.3, Math.min(0.3, -curv * L * 0.25));
      m.uniforms.uOpacity.value = this.still ? 1 : Math.min(1, this.elapsed * 1.5);
    }
  }

  dispose() {
    this.stage.scene.remove(this.group);
    this.body.dispose();
    this.shadowMat.dispose();
    this.geom.dispose();
  }
}

export function mountSpecimen(container: HTMLElement, image: string, still: boolean, onReady: () => void) {
  const stage = new Stage(container, { dpr: 2, alpha: true });
  let fish: SpecimenFish | null = null;
  let alive = true;
  const io = new IntersectionObserver(([e]) => (e.isIntersecting && !still ? stage.start() : stage.stop()));
  loadFishTexture(fishTexture(fishName(image), 1024))
    .then((tex) => {
      if (!alive) return;
      fish = new SpecimenFish(stage, tex, still);
      stage.onFrame = (dt) => fish?.frame(dt);
      stage.renderOnce();
      io.observe(container);
      onReady();
    })
    .catch(() => {});
  return {
    dispose() {
      alive = false;
      io.disconnect();
      fish?.dispose();
      stage.dispose();
    },
  };
}
