import * as THREE from "three";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { disposeThreeObject, createThreeStage } from "../shared/object3d/threeCommon";
import { createImageExtrudedObject } from "../shared/object3d/imageContourShapes";
import { buildStudioRoom } from "../shared/object3d/studioRoom";
import { bindStandardObservers } from "../shared/glCanvasLifecycle";
import { DEFAULTS, type InkObjectOptions, type InkObjectElements, type InkObjectInstance } from "./InkObjectTypes";
import { POST_VERT, POST_FRAG, CAMERA_DIR, MODEL_LIFT } from "./InkObjectShaders";
import { applyInkRoughness, fetchInkAssetObject } from "./InkObjectModel";
export * from "./InkObjectTypes";

export function createInkObject(
  elements: InkObjectElements,
  options: InkObjectOptions = {},
): InkObjectInstance | null {
  const { canvas } = elements;
  const config: Required<InkObjectOptions> = { ...DEFAULTS, ...options };
  const stage = createThreeStage(canvas, config.fov, CAMERA_DIR, config.cameraDistance, MODEL_LIFT, { antialias: true });
  if (!stage) return null;
  const { renderer, scene, camera, floatGroup, fitGroup, controls } = stage;
  const target = new THREE.WebGLRenderTarget(1, 1, { samples: 4 });
  target.texture.colorSpace = THREE.SRGBColorSpace;
  // Surface height for the ink pass comes straight from the scene depth buffer,
  // so strokes can ride the form instead of lying flat on the silhouette.
  target.depthTexture = new THREE.DepthTexture(1, 1, THREE.UnsignedIntType);
  target.depthTexture.format = THREE.DepthFormat;
  const postMaterial = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: POST_VERT,
    fragmentShader: POST_FRAG,
    uniforms: {
      tDiffuse: { value: target.texture },
      tDepth: { value: target.depthTexture },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uDir: { value: new THREE.Vector2(1, 0) },
      uPixelRatio: { value: 1 },
      uCamNear: { value: 0.1 },
      uCamFar: { value: 200 },
      uHeightCenter: { value: 4.2 },
      uHeightSpan: { value: 1.5 },
      uRelief: { value: 0.5 },
      uSpacing: { value: 8 },
      uWeight: { value: 1 },
      uDash: { value: 14 },
      uVariation: { value: 1 },
      uBleed: { value: 0.35 },
      uGrain: { value: 0.4 },
      uWobble: { value: 0.3 },
      uContrast: { value: 3.4 },
      uThreshold: { value: 0.45 },
      uSoftness: { value: 0.35 },
      uInvert: { value: 0 },
      uInk: { value: 1 },
      uPaperAlpha: { value: 0 },
      uInkColor: { value: new THREE.Color("#111111") },
      uPaperColor: { value: new THREE.Color("#ffffff") },
    },
    depthTest: false,
    depthWrite: false,
    blending: THREE.NoBlending,
  });
  const postGeometry = new THREE.BufferGeometry();
  postGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(
      new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]),
      3,
    ),
  );
  const postMesh = new THREE.Mesh(postGeometry, postMaterial);
  postMesh.frustumCulled = false;
  const postScene = new THREE.Scene();
  postScene.add(postMesh);
  const postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const pmrem = new THREE.PMREMGenerator(renderer);
  let roomScene: THREE.Scene | null = null;
  let ringMaterial: THREE.MeshBasicMaterial | null = null;
  let envTarget: THREE.WebGLRenderTarget | null = null;
  let envDirty = true;
  function buildRoom() { const r = buildStudioRoom(config.highlight); roomScene = r.roomScene; ringMaterial = r.ringMaterial; }
  function refreshEnvironment() {
    if (!roomScene) buildRoom();
    if (ringMaterial) {
      ringMaterial.color.set(config.highlight).multiplyScalar(15);
    }
    envTarget?.dispose();
    envTarget = pmrem.fromScene(roomScene!, 0, 0.1, 1000);
    scene.environment = envTarget.texture;
  }
  let model: THREE.Object3D | null = null;
  let modelMaxDim = 1;
  let loadedSrc: string | null = null;
  let loadToken = 0;
  let imageSource: HTMLCanvasElement | null = null;
  let builtDepth = 0;
  let disposed = false;
  const loader = new GLTFLoader();
  const draco = new DRACOLoader();
  draco.setDecoderPath(config.dracoDecoderPath);
  loader.setDRACOLoader(draco);
  function applyRoughness() { applyInkRoughness(model, config.roughness); }
  function applyFit() {
    if (!model) return;
    fitGroup.scale.setScalar(config.scale / modelMaxDim);
  }
  function clearModel() {
    if (!model) return;
    fitGroup.remove(model);
    disposeThreeObject(model);
    model = null;
  }
  function adoptModel(object: THREE.Object3D) {
    clearModel();
    model = object;
    const bounds = new THREE.Box3().setFromObject(model);
    const size = bounds.getSize(new THREE.Vector3());
    const offset = bounds.getCenter(new THREE.Vector3());
    modelMaxDim = Math.max(size.x, size.y, size.z, 1e-4);
    model.position.sub(offset);
    applyRoughness();
    applyFit();
    fitGroup.add(model);
  }
  function buildImageModel() {
    if (!imageSource) return;
    builtDepth = Math.min(Math.max(config.depth, 0.002), 1);
    adoptModel(createImageExtrudedObject(imageSource, renderer.capabilities.getMaxAnisotropy(), builtDepth));
  }
  async function loadAsset() {
    const src = config.src; if (src === loadedSrc) return;
    loadedSrc = src; const token = ++loadToken;
    if (!src) { imageSource = null; clearModel(); return; }
    try {
      const res = await fetchInkAssetObject(src, config.dracoDecoderPath, loader, draco, () => disposed || token !== loadToken);
      if (!res) return;
      if (res.object) { imageSource = null; adoptModel(res.object); }
      else if (res.imageCanvas) { imageSource = res.imageCanvas; buildImageModel(); }
      config.onLoad?.();
    } catch (e) { if (!disposed && token === loadToken) config.onError?.(e); }
  }
  const modelCenter = new THREE.Vector3();
  let reducedMotion = false;
  function applyOptions() {
    renderer.setClearColor(
      new THREE.Color(config.background || "#000000"),
      config.background ? 1 : 0,
    );
    scene.environmentIntensity = config.environmentIntensity;
    if (
      imageSource &&
      Math.min(Math.max(config.depth, 0.002), 1) !== builtDepth
    ) {
      buildImageModel();
    }
    controls.enableRotate = config.orbit;
    controls.enableZoom = config.zoom;
    controls.autoRotate = config.autoRotate && !reducedMotion;
    controls.autoRotateSpeed = config.autoRotateSpeed;
    camera.fov = config.fov;
    camera.updateProjectionMatrix();
    floatGroup.position.x = config.xOffset;
    floatGroup.position.y = MODEL_LIFT + config.yOffset;
    const pr = renderer.getPixelRatio();
    const uniforms = postMaterial.uniforms;
    const radians = (config.angle * Math.PI) / 180;
    uniforms.uPixelRatio.value = pr;
    uniforms.uDir.value.set(Math.cos(radians), Math.sin(radians));
    uniforms.uSpacing.value = Math.max(config.lineSpacing, 1) * pr;
    uniforms.uWeight.value = Math.max(config.strokeWeight, 0);
    uniforms.uDash.value = Math.max(config.dashLength, 1) * pr;
    uniforms.uVariation.value = Math.max(config.variation, 0);
    uniforms.uBleed.value = Math.max(config.bleed, 0);
    uniforms.uGrain.value = Math.max(config.grain, 0);
    uniforms.uWobble.value = Math.max(config.wobble, 0);
    uniforms.uRelief.value = Math.max(config.relief, 0);
    uniforms.uHeightSpan.value = Math.max(config.scale, 0.001) * 0.5;
    uniforms.uContrast.value = Math.max(config.contrast, 0);
    uniforms.uThreshold.value = config.threshold;
    uniforms.uSoftness.value = config.softness;
    uniforms.uInvert.value = config.invert ? 1 : 0;
    uniforms.uInk.value = config.ink ? 1 : 0;
    uniforms.uInkColor.value.set(config.inkColor || "#111111");
    uniforms.uPaperColor.value.set(config.background || "#ffffff");
    uniforms.uPaperAlpha.value = config.background ? 1 : 0;
    applyRoughness();
    applyFit();
  }
  function resize() {
    const width = Math.max(canvas.clientWidth, 1);
    const height = Math.max(canvas.clientHeight, 1);
    const pr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(pr);
    renderer.setSize(width, height, false);
    target.setSize(
      Math.max(Math.round(width * pr), 1),
      Math.max(Math.round(height * pr), 1),
    );
    postMaterial.uniforms.uResolution.value.set(
      Math.round(width * pr),
      Math.round(height * pr),
    );
    postMaterial.uniforms.uPixelRatio.value = pr;
    postMaterial.uniforms.uSpacing.value = Math.max(config.lineSpacing, 1) * pr;
    postMaterial.uniforms.uDash.value = Math.max(config.dashLength, 1) * pr;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  resize();
  applyOptions();
  loadAsset();
  let inView = true;
  let pageVisible = typeof document === "undefined" || document.visibilityState !== "hidden";
  let loopRunning = false;
  function tick(time: number) {
    if (!inView || !pageVisible) { lastTime = 0; stopLoop(); return; }
    const delta = lastTime ? Math.min((time - lastTime) / 1000, 0.1) : 0;
    lastTime = time;
    if (envDirty) { envDirty = false; refreshEnvironment(); }
    controls.update();
    if (!reducedMotion) {
      elapsed += delta * config.floatSpeed;
      floatGroup.rotation.set((Math.cos(elapsed / 4) / 8) * config.rotationIntensity, (Math.sin(elapsed / 4) / 8) * config.rotationIntensity, (Math.sin(elapsed / 4) / 20) * config.rotationIntensity);
      floatGroup.position.y = MODEL_LIFT + config.yOffset + (Math.sin(elapsed / 1.5) / 10) * config.floatIntensity;
    }
    camera.updateMatrixWorld();
    const uniforms = postMaterial.uniforms;
    uniforms.uCamNear.value = camera.near;
    uniforms.uCamFar.value = camera.far;
    uniforms.uHeightCenter.value = -modelCenter.copy(floatGroup.position).applyMatrix4(camera.matrixWorldInverse).z;
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.render(postScene, postCamera);
  }
  function startLoop() {
    if (loopRunning || !inView || !pageVisible || disposed) return;
    loopRunning = true;
    renderer.setAnimationLoop(tick);
  }
  function stopLoop() {
    if (!loopRunning) return;
    loopRunning = false;
    renderer.setAnimationLoop(null);
  }
  const observers = bindStandardObservers({
    output: canvas,
    onResize: resize,
    onVisibleChange: (v) => { inView = v; if (v) startLoop(); else stopLoop(); },
    onMotionChange: (r) => { reducedMotion = r; if (r) floatGroup.rotation.set(0, 0, 0); applyOptions(); },
  });
  reducedMotion = observers.initialReducedMotion;
  const onVisibilityChange = () => {
    pageVisible = document.visibilityState !== "hidden";
    if (pageVisible) { lastTime = 0; startLoop(); } else stopLoop();
  };
  document.addEventListener("visibilitychange", onVisibilityChange);
  let lastTime = 0;
  let elapsed = Math.random() * 100;
  startLoop();
  return {
    setOptions(next: InkObjectOptions) {
      const changed = Object.entries(next).some(([k, v]) => typeof v !== "function" && (config as any)[k] !== v);
      if (!changed) { Object.assign(config, next); return; }
      const previousHighlight = config.highlight;
      const previousDistance = config.cameraDistance;
      Object.assign(config, next);
      if (config.highlight !== previousHighlight) envDirty = true;
      if (config.cameraDistance !== previousDistance) {
        camera.position.copy(CAMERA_DIR).multiplyScalar(config.cameraDistance);
      }
      applyOptions();
      resize();
      loadAsset();
      startLoop();
    },
    resize,
    destroy() {
      disposed = true;
      loadToken += 1;
      imageSource = null;
      stopLoop();
      observers.dispose();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      controls.dispose(); clearModel(); if (roomScene) disposeThreeObject(roomScene); envTarget?.dispose(); pmrem.dispose(); draco.dispose();
      target.depthTexture?.dispose();
      target.dispose();
      postGeometry.dispose();
      postMaterial.dispose();
      renderer.dispose();
    },
  };
}
