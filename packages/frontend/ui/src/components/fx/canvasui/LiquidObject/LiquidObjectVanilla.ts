import * as THREE from "three";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { createRectCache } from "../rect-cache";
import { disposeThreeObject, createThreeStage } from "../shared/object3d/threeCommon";
import { buildStudioRoom } from "../shared/object3d/studioRoom";
import { bindStandardObservers } from "../shared/glCanvasLifecycle";
import {
  DEFAULTS, CAMERA_DIR, MODEL_LIFT,
  type LiquidObjectOptions, type LiquidObjectElements, type LiquidObjectInstance, type AssetSource,
} from "./LiquidObjectTypes";
import { rememberMaterialLook, buildLiquidShapeMesh, fetchLiquidAsset, type BaseLook } from "./LiquidObjectModel";
import { createLiquidSim } from "./LiquidObjectSim";
export * from "./LiquidObjectTypes";

export function createLiquidObject(
  elements: LiquidObjectElements,
  options: LiquidObjectOptions = {},
): LiquidObjectInstance | null {
  const { canvas } = elements;
  const config: Required<LiquidObjectOptions> = { ...DEFAULTS, ...options };
  const stage = createThreeStage(canvas, config.fov, CAMERA_DIR, config.cameraDistance, MODEL_LIFT, { antialias: true });
  if (!stage) return null;
  const { renderer, scene, camera, floatGroup, fitGroup, controls } = stage;
  scene.add(camera);

  const surface = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.35, envMapIntensity: 1 });
  const baseLooks = new Map<THREE.Material, BaseLook>();
  const pmrem = new THREE.PMREMGenerator(renderer);
  let roomScene: THREE.Scene | null = null;
  let ringMaterial: THREE.MeshBasicMaterial | null = null;
  let envTarget: THREE.WebGLRenderTarget | null = null;
  let envDirty = true;
  function refreshEnvironment() {
    if (!roomScene) { const r = buildStudioRoom(config.highlight); roomScene = r.roomScene; ringMaterial = r.ringMaterial; }
    if (ringMaterial) ringMaterial.color.set(config.highlight).multiplyScalar(15);
    envTarget?.dispose();
    envTarget = pmrem.fromScene(roomScene!, 0, 0.1, 1000);
    scene.environment = envTarget.texture;
  }

  let model: THREE.Object3D | null = null;
  let modelMaxDim = 1;
  let loadedSrc: string | null = null;
  let loadToken = 0;
  let disposed = false;
  let assetSource: AssetSource | null = null;
  let builtDepth = 0;
  let builtBevel = -1;
  const loader = new GLTFLoader();
  const draco = new DRACOLoader();
  draco.setDecoderPath(config.dracoDecoderPath);
  loader.setDRACOLoader(draco);

  function applyFit() { if (model) fitGroup.scale.setScalar(config.scale / modelMaxDim); }
  function clearModel() {
    if (!model) return;
    fitGroup.remove(model);
    disposeThreeObject(model, surface);
    model = null;
    baseLooks.clear();
  }
  function clearAsset() {
    clearModel();
    if (assetSource?.kind === "shapes") assetSource.texture?.dispose();
    assetSource = null;
    builtDepth = 0; builtBevel = -1;
  }
  function mountModel(next: THREE.Object3D) {
    clearModel();
    model = next;
    const bounds = new THREE.Box3().setFromObject(model);
    const size = bounds.getSize(new THREE.Vector3());
    const offset = bounds.getCenter(new THREE.Vector3());
    modelMaxDim = Math.max(size.x, size.y, size.z, 1e-4);
    model.position.sub(offset);
    applyFit();
    fitGroup.add(model);
  }
  function buildModel() {
    if (!assetSource) return;
    if (assetSource.kind === "mesh") {
      if (model) return;
      assetSource.scene.traverse((node) => {
        const mesh = node as THREE.Mesh;
        if (!mesh.isMesh) return;
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        for (const m of mats) if (m) rememberMaterialLook(baseLooks, m);
        if (!mesh.geometry.getAttribute("normal")) mesh.geometry.computeVertexNormals();
      });
      mountModel(assetSource.scene);
      return;
    }
    const depth = Math.min(Math.max(config.depth, 0.02), 1);
    const bevel = Math.min(Math.max(config.bevel, 0), 1);
    if (model && depth === builtDepth && bevel === builtBevel) return;
    builtDepth = depth; builtBevel = bevel;
    mountModel(buildLiquidShapeMesh(assetSource, depth, bevel, surface));
  }
  async function loadAsset() {
    const src = config.src; if (src === loadedSrc) return;
    loadedSrc = src; const token = ++loadToken;
    if (!src) { clearAsset(); return; }
    try {
      const next = await fetchLiquidAsset(src, config.dracoDecoderPath, loader, draco, () => disposed || token !== loadToken);
      if (!next) return;
      clearAsset();
      assetSource = next;
      buildModel();
      config.onLoad?.();
    } catch (error) {
      if (!disposed && token === loadToken) config.onError?.(error);
    }
  }

  const sceneTarget = new THREE.WebGLRenderTarget(1, 1, {
    type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter,
    wrapS: THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping, samples: 4,
  });
  sceneTarget.texture.colorSpace = THREE.LinearSRGBColorSpace;
  sceneTarget.texture.generateMipmaps = false;
  const sim = createLiquidSim(renderer, sceneTarget);

  const backgroundColor = new THREE.Color();
  const tintColor = new THREE.Color();
  const pointers = new Map<number, { x: number; y: number }>();
  const cursorUv = new THREE.Vector2(0.5, 0.5);
  let glow = 0;
  const wobbleTilt = new THREE.Vector2();
  const wobbleTiltVel = new THREE.Vector2();
  let squash = 0;
  let squashVel = 0;
  const rectCache = createRectCache(canvas);

  function onPointerMove(event: PointerEvent) {
    const rect = rectCache.current;
    if (rect.width < 1 || rect.height < 1) return;
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;
    const prev = pointers.get(event.pointerId);
    pointers.set(event.pointerId, { x: px, y: py });
    cursorUv.set(px / rect.width, 1 - py / rect.height);
    if (!prev) return;
    const force = Math.max(config.cursorForce, 0) * 1.1;
    const dx = (px - prev.x) * force;
    const dy = -(py - prev.y) * force;
    if (dx * dx + dy * dy < 1e-8) return;
    sim.queueSplat(px / rect.width, 1 - py / rect.height, dx, dy, 1);
    const kick = Math.max(config.wobble, 0) * 0.0025;
    wobbleTiltVel.x -= dy * kick; wobbleTiltVel.y += dx * kick;
  }
  function onPointerDown(event: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return;
    const px = event.clientX - rect.left;
    const py = event.clientY - rect.top;
    pointers.set(event.pointerId, { x: px, y: py });
    cursorUv.set(px / rect.width, 1 - py / rect.height);
    const strength = Math.max(config.splash, 0);
    if (strength <= 0) return;
    squashVel -= 1.8 * Math.min(strength, 2) * Math.max(config.wobble, 0);
    const x = px / rect.width; const y = 1 - py / rect.height;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const cx = Math.cos(a); const cy = Math.sin(a);
      sim.queueSplat(x + cx * 0.02, y + cy * 0.02, cx * 70 * strength, cy * 70 * strength, 2.2);
    }
  }
  function onPointerLeave(event: PointerEvent) { pointers.delete(event.pointerId); }
  canvas.addEventListener("pointermove", onPointerMove, { passive: true });
  canvas.addEventListener("pointerdown", onPointerDown, { passive: true });
  canvas.addEventListener("pointerleave", onPointerLeave, { passive: true });
  canvas.addEventListener("pointercancel", onPointerLeave, { passive: true });

  let reducedMotion = false;
  function applyOptions() {
    scene.background = null;
    renderer.setClearColor(0x000000, 0);
    scene.environmentIntensity = config.environmentIntensity;
    controls.enableRotate = config.orbit; controls.enableZoom = config.zoom;
    controls.autoRotate = config.autoRotate && !reducedMotion;
    controls.autoRotateSpeed = config.autoRotateSpeed;
    camera.fov = config.fov; camera.updateProjectionMatrix();
    floatGroup.position.x = config.xOffset; floatGroup.position.y = MODEL_LIFT + config.yOffset;
    const gloss = Math.min(Math.max(config.gloss, 0), 1);
    const metallic = Math.min(Math.max(config.metallic, 0), 1);
    if (config.tint) tintColor.set(config.tint); else tintColor.set(0xffffff);
    surface.roughness = 1 - gloss; surface.metalness = metallic; surface.color.copy(tintColor);
    for (const [material, base] of baseLooks) {
      const standard = material as THREE.MeshStandardMaterial;
      if (standard.color) standard.color.copy(base.color).multiply(tintColor);
      if (typeof standard.metalness === "number") standard.metalness = base.metalness + (1 - base.metalness) * metallic;
      if (typeof standard.roughness === "number") standard.roughness = base.roughness + (0.25 - base.roughness) * metallic;
    }
    const cu = sim.compositePass.uniforms;
    cu.uDistortion.value = Math.max(config.distortion, 0);
    cu.uAberration.value = Math.min(Math.max(config.aberration, 0), 1);
    cu.uGrain.value = Math.min(Math.max(config.grain, 0), 1);
    cu.uLensRadius.value = 0.12 + Math.min(Math.max(config.cursorSize, 0.02), 1) * 0.45;
    cu.uSheen.value = Math.max(config.sheen, 0);
    cu.uIridescence.value = Math.max(config.iridescence, 0);
    cu.uAmbient.value = reducedMotion ? 0 : Math.max(config.ambient, 0);
    cu.uBrightness.value = Math.max(config.brightness, 0);
    cu.uSaturation.value = Math.max(config.saturation, 0);
    if (config.background) {
      backgroundColor.set(config.background);
      (cu.uBackground.value as THREE.Vector3).set(backgroundColor.r, backgroundColor.g, backgroundColor.b);
      cu.uHasBackground.value = 1;
    } else cu.uHasBackground.value = 0;
    applyFit(); buildModel();
  }

  function resize() {
    const width = Math.max(canvas.clientWidth, 1); const height = Math.max(canvas.clientHeight, 1);
    const pr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(pr); renderer.setSize(width, height, false);
    sceneTarget.setSize(Math.max(1, Math.round(width * pr)), Math.max(1, Math.round(height * pr)));
    camera.aspect = width / height; camera.updateProjectionMatrix();
    sim.setAspect(width / height);
  }
  resize(); sim.clearSimulation(); applyOptions(); loadAsset();

  let inView = true; let loopRunning = false; let lastTime = 0; let elapsed = Math.random() * 100;
  function tick(time: number) {
    if (!inView) { lastTime = 0; stopLoop(); return; }
    const delta = lastTime ? Math.min((time - lastTime) / 1000, 0.05) : 0;
    lastTime = time;
    if (envDirty) { envDirty = false; refreshEnvironment(); }
    controls.update();
    if (!reducedMotion) {
      elapsed += delta * config.floatSpeed;
      wobbleTiltVel.x += (wobbleTilt.x * -46 - wobbleTiltVel.x * 4.6) * delta;
      wobbleTiltVel.y += (wobbleTilt.y * -46 - wobbleTiltVel.y * 4.6) * delta;
      if (wobbleTiltVel.length() > 3) wobbleTiltVel.setLength(3);
      wobbleTilt.addScaledVector(wobbleTiltVel, delta);
      if (wobbleTilt.length() > 0.3) wobbleTilt.setLength(0.3);
      squashVel += (squash * -64 - squashVel * 5.2) * delta;
      squash = Math.min(Math.max(squash + squashVel * delta, -0.3), 0.3);
      const bulge = 1 - squash * 0.5;
      floatGroup.scale.set(bulge, 1 + squash, bulge);
      floatGroup.rotation.set(
        (Math.cos(elapsed / 4) / 8) * config.rotationIntensity + wobbleTilt.x,
        (Math.sin(elapsed / 4) / 8) * config.rotationIntensity + wobbleTilt.y,
        (Math.sin(elapsed / 4) / 20) * config.rotationIntensity,
      );
      floatGroup.position.y = MODEL_LIFT + config.yOffset + (Math.sin(elapsed / 1.5) / 10) * config.floatIntensity;
    }
    sim.step(delta, config.cursorSize, config.swirl, config.persistence);
    renderer.setRenderTarget(sceneTarget);
    renderer.setClearColor(0x000000, 0);
    renderer.clear();
    renderer.render(scene, camera);
    glow += ((pointers.size > 0 ? 1 : 0) - glow) * Math.min(delta * 6, 1);
    sim.renderComposite(time, glow, cursorUv, renderer.toneMappingExposure);
  }
  function startLoop() { if (!loopRunning && inView && !disposed) { loopRunning = true; renderer.setAnimationLoop(tick); } }
  function stopLoop() { if (loopRunning) { loopRunning = false; renderer.setAnimationLoop(null); } }

  const observers = bindStandardObservers({
    output: canvas, onResize: resize,
    onVisibleChange: (v) => { inView = v; if (v) startLoop(); else stopLoop(); },
    onMotionChange: (r) => { reducedMotion = r; if (r) { floatGroup.rotation.set(0, 0, 0); floatGroup.scale.setScalar(1); } applyOptions(); },
  });
  reducedMotion = observers.initialReducedMotion;
  startLoop();

  return {
    setOptions(next: LiquidObjectOptions) {
      const changed = Object.entries(next).some(([k, v]) => typeof v !== "function" && (config as any)[k] !== v);
      if (!changed) { Object.assign(config, next); return; }
      const prevH = config.highlight; const prevD = config.cameraDistance;
      Object.assign(config, next);
      if (config.highlight !== prevH) envDirty = true;
      if (config.cameraDistance !== prevD) camera.position.copy(CAMERA_DIR).multiplyScalar(config.cameraDistance);
      applyOptions(); loadAsset(); startLoop();
    },
    resize,
    destroy() {
      disposed = true; rectCache.destroy(); loadToken += 1; stopLoop(); observers.dispose();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      canvas.removeEventListener("pointercancel", onPointerLeave);
      controls.dispose(); clearAsset(); if (roomScene) disposeThreeObject(roomScene);
      envTarget?.dispose(); pmrem.dispose(); draco.dispose(); surface.dispose();
      sim.dispose(); sceneTarget.dispose(); renderer.dispose();
    },
  };
}
