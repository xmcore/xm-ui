import * as THREE from "three";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { disposeThreeObject, createThreeStage } from "../shared/object3d/threeCommon";
import { buildStudioRoom } from "../shared/object3d/studioRoom";
import { DEFAULTS, RASTER_SIZE, CAMERA_DIR, MODEL_LIFT, BACKDROP_DISTANCE, type GlassObjectOptions, type GlassObjectElements, type GlassObjectInstance, type AssetSource } from "./GlassObjectTypes";
import { buildGlassExtrudedMesh, applyGlassToScene, layoutBackdropPlane, buildEnvFromBackdrop, fetchGlassAssetSource } from "./GlassObjectModel";
export * from "./GlassObjectTypes";
export function createGlassObject(
  elements: GlassObjectElements,
  options: GlassObjectOptions = {},
): GlassObjectInstance | null {
  const { canvas } = elements;
  const config: Required<GlassObjectOptions> = { ...DEFAULTS, ...options };
  const stage = createThreeStage(canvas, config.fov, CAMERA_DIR, config.cameraDistance, MODEL_LIFT, { antialias: true });
  if (!stage) return null;
  const { renderer, scene, camera, floatGroup, fitGroup, controls } = stage;
  scene.add(camera);
  const backdropMaterial = new THREE.MeshBasicMaterial();
  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    backdropMaterial,
  );
  backdrop.position.set(0, 0, -BACKDROP_DISTANCE);
  backdrop.visible = false;
  camera.add(backdrop);
  const textureLoader = new THREE.TextureLoader();
  textureLoader.setCrossOrigin("anonymous");
  let backdropTexture: THREE.Texture | null = null;
  let backdropSrc: string | null = null;
  function layoutBackdrop() { layoutBackdropPlane(backdrop, backdropTexture, camera, canvas, BACKDROP_DISTANCE); }
  function loadBackdrop() {
    const src = config.backgroundImage;
    if (src === backdropSrc) return;
    backdropSrc = src;
    if (!src) {
      backdrop.visible = false;
      backdropMaterial.map = null;
      backdropTexture?.dispose();
      backdropTexture = null;
      envDirty = true;
      return;
    }
    textureLoader.load(src, (texture) => {
      if (disposed || config.backgroundImage !== src) {
        texture.dispose();
        return;
      }
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
      texture.generateMipmaps = false;
      texture.minFilter = THREE.LinearFilter;
      backdropTexture?.dispose();
      backdropTexture = texture;
      backdropMaterial.map = texture;
      backdropMaterial.needsUpdate = true;
      backdrop.visible = true;
      layoutBackdrop();
      envDirty = true;
    });
  }
  const glass = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    metalness: 0,
    transmission: 1,
    clearcoatRoughness: 0.06,
    specularIntensity: 1,
  });
  const pmrem = new THREE.PMREMGenerator(renderer);
  let roomScene: THREE.Scene | null = null;
  let ringMaterial: THREE.MeshBasicMaterial | null = null;
  let envTarget: THREE.WebGLRenderTarget | null = null;
  let envDirty = true;
  function buildRoom() { const r = buildStudioRoom(config.highlight); roomScene = r.roomScene; ringMaterial = r.ringMaterial; }
  function refreshEnvironment() {
    if (backdropTexture) { envTarget = buildEnvFromBackdrop(pmrem, backdropTexture, envTarget); scene.environment = envTarget.texture; return; }
    if (!roomScene) buildRoom();
    if (ringMaterial) {
      ringMaterial.color.set(config.highlight).multiplyScalar(15);
    }
    envTarget?.dispose();
    envTarget = pmrem.fromScene(roomScene!, 0.6, 0.1, 1000);
    scene.environment = envTarget.texture;
  }
  let model: THREE.Object3D | null = null;
  let modelMaxDim = 1;
  let assetSource: AssetSource | null = null;
  let builtDepth = -1;
  let builtBevel = -1;
  let loadedSrc: string | null = null;
  let loadToken = 0;
  let disposed = false;
  const loader = new GLTFLoader();
  const draco = new DRACOLoader();
  draco.setDecoderPath(config.dracoDecoderPath);
  loader.setDRACOLoader(draco);
  function applyFit() {
    if (!model) return;
    fitGroup.scale.setScalar(config.scale / modelMaxDim);
    glass.thickness = Math.max(config.thickness, 0) / fitGroup.scale.x;
  }
  function clearModel() {
    if (!model) return;
    fitGroup.remove(model);
    disposeThreeObject(model, glass);
    model = null;
  }
  function clearAsset() {
    if (assetSource?.kind === "mesh") disposeThreeObject(assetSource.scene, glass);
    assetSource = null;
    builtDepth = -1;
    builtBevel = -1;
    clearModel();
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
      applyGlassToScene(assetSource.scene, glass);
      mountModel(assetSource.scene);
      return;
    }
    const depth = Math.min(Math.max(config.depth, 0.02), 1), bevel = Math.min(Math.max(config.bevel, 0), 1);
    if (model && depth === builtDepth && bevel === builtBevel) return;
    const res = buildGlassExtrudedMesh(assetSource.shapes, depth, bevel, glass);
    builtDepth = res.depth; builtBevel = res.bevel;
    mountModel(res.mesh);
  }
  async function loadAsset() {
    const src = config.src; if (src === loadedSrc) return;
    loadedSrc = src; const token = ++loadToken;
    if (!src) { clearAsset(); return; }
    try {
      const next = await fetchGlassAssetSource(src, config.dracoDecoderPath, loader, draco, () => disposed || token !== loadToken);
      if (!next) return;
      clearAsset(); assetSource = next; buildModel(); config.onLoad?.();
    } catch (e) { if (!disposed && token === loadToken) config.onError?.(e); }
  }
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reducedMotion = motionQuery.matches;
  const onMotionChange = () => {
    reducedMotion = motionQuery.matches;
    if (reducedMotion) floatGroup.rotation.set(0, 0, 0);
    applyOptions();
  };
  motionQuery.addEventListener("change", onMotionChange);
  const backgroundColor = new THREE.Color();
  function applyOptions() {
    if (config.background) {
      backgroundColor.set(config.background);
      scene.background = backgroundColor;
      renderer.setClearColor(backgroundColor, 1);
    } else {
      scene.background = null;
      renderer.setClearColor(0x000000, 0);
    }
    scene.environmentIntensity = config.environmentIntensity;
    controls.enableRotate = config.orbit;
    controls.enableZoom = config.zoom;
    controls.autoRotate = config.autoRotate && !reducedMotion;
    controls.autoRotateSpeed = config.autoRotateSpeed;
    camera.fov = config.fov;
    camera.updateProjectionMatrix();
    loadBackdrop();
    layoutBackdrop();
    floatGroup.position.x = config.xOffset;
    floatGroup.position.y = MODEL_LIFT + config.yOffset;
    glass.ior = Math.min(Math.max(config.ior, 1), 2.333);
    glass.roughness = Math.min(Math.max(config.roughness, 0), 1);
    glass.dispersion = Math.max(config.dispersion, 0);
    glass.clearcoat = Math.min(Math.max(config.clearcoat, 0), 1);
    if (config.tint) {
      glass.attenuationColor.set(config.tint);
      glass.attenuationDistance = 1.5 / Math.max(config.tintDensity, 0.01);
    } else {
      glass.attenuationColor.set(0xffffff);
      glass.attenuationDistance = Infinity;
    }
    applyFit();
    buildModel();
  }
  function resize() {
    const width = Math.max(canvas.clientWidth, 1);
    const height = Math.max(canvas.clientHeight, 1);
    const pr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(pr);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    layoutBackdrop();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  applyOptions();
  loadAsset();
  let inView = true;
  let loopRunning = false;
  function tick(time: number) {
    if (!inView) {
      lastTime = 0;
      stopLoop();
      return;
    }
    const delta = lastTime ? Math.min((time - lastTime) / 1000, 0.1) : 0;
    lastTime = time;
    if (envDirty) {
      envDirty = false;
      refreshEnvironment();
    }
    controls.update();
    if (!reducedMotion) {
      elapsed += delta * config.floatSpeed;
      floatGroup.rotation.x =
        (Math.cos(elapsed / 4) / 8) * config.rotationIntensity;
      floatGroup.rotation.y =
        (Math.sin(elapsed / 4) / 8) * config.rotationIntensity;
      floatGroup.rotation.z =
        (Math.sin(elapsed / 4) / 20) * config.rotationIntensity;
      floatGroup.position.y =
        MODEL_LIFT +
        config.yOffset +
        (Math.sin(elapsed / 1.5) / 10) * config.floatIntensity;
    }
    renderer.render(scene, camera);
  }
  function startLoop() {
    if (loopRunning || !inView || disposed) return;
    loopRunning = true;
    renderer.setAnimationLoop(tick);
  }
  function stopLoop() {
    if (!loopRunning) return;
    loopRunning = false;
    renderer.setAnimationLoop(null);
  }
  const viewObserver = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver((entries) => { inView = entries[entries.length - 1]?.isIntersecting ?? true; if (inView) startLoop(); else stopLoop(); }) : null;
  viewObserver?.observe(canvas);
  let lastTime = 0;
  let elapsed = Math.random() * 100;
  startLoop();
  return {
    setOptions(next: GlassObjectOptions) {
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
      loadAsset();
      startLoop();
    },
    resize,
    destroy() {
      disposed = true;
      loadToken += 1;
      stopLoop(); observer.disconnect(); viewObserver?.disconnect(); motionQuery.removeEventListener("change", onMotionChange);
      controls.dispose();
      clearAsset();
      backdrop.geometry.dispose();
      backdropMaterial.dispose();
      backdropTexture?.dispose();
      if (roomScene) disposeThreeObject(roomScene);
      envTarget?.dispose();
      pmrem.dispose();
      draco.dispose();
      glass.dispose();
      renderer.dispose();
    },
  };
}
