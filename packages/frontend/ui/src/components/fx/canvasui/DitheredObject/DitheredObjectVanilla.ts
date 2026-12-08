import * as THREE from "three";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { disposeThreeObject, createThreeStage } from "../shared/object3d/threeCommon";
import { buildStudioRoom } from "../shared/object3d/studioRoom";
import { DEFAULTS, METHOD_INDEX, POST_VERT, POST_FRAG, LEVEL_FRAG, type DitherMethod, type DitheredObjectOptions, type DitheredObjectElements, type DitheredObjectInstance } from "./DitheredObjectTypes";
import { CAMERA_DIR, MODEL_LIFT } from "./DitheredObjectShaders";
import { releaseDiffusionState, runDiffusionPass } from "./DitheredObjectDiffusion";
import { applyObjectRoughness, loadDitherAssetObject } from "./DitheredObjectModel";
export * from "./DitheredObjectTypes";
export function createDitheredObject(
  elements: DitheredObjectElements,
  options: DitheredObjectOptions = {},
): DitheredObjectInstance | null {
  const { canvas } = elements;
  const config: Required<DitheredObjectOptions> = { ...DEFAULTS, ...options };
  const stage = createThreeStage(canvas, config.fov, CAMERA_DIR, config.cameraDistance, MODEL_LIFT, { antialias: true });
  if (!stage) return null;
  const { renderer, scene, camera, floatGroup, fitGroup, controls } = stage;
  const target = new THREE.WebGLRenderTarget(1, 1, { samples: 4 });
  target.texture.colorSpace = THREE.SRGBColorSpace;
  const postMaterial = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: POST_VERT,
    fragmentShader: POST_FRAG,
    uniforms: {
      tDiffuse: { value: target.texture },
      uResolution: { value: new THREE.Vector2(1, 1) },
      uGridSize: { value: 4 },
      uPixelSizeRatio: { value: 1 },
      uGrayscale: { value: 1 },
      uInvert: { value: 0 },
      uDither: { value: 1 },
      uMethod: { value: 0 },
      tMask: { value: null },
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
  const levelMaterial = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: POST_VERT,
    fragmentShader: LEVEL_FRAG,
    uniforms: {
      tDiffuse: { value: target.texture },
      uResolution: postMaterial.uniforms.uResolution,
      uGridSize: postMaterial.uniforms.uGridSize,
      uPixelSizeRatio: postMaterial.uniforms.uPixelSizeRatio,
    },
    depthTest: false,
    depthWrite: false,
    blending: THREE.NoBlending,
  });
  const levelMesh = new THREE.Mesh(postGeometry, levelMaterial);
  levelMesh.frustumCulled = false;
  const levelScene = new THREE.Scene();
  levelScene.add(levelMesh);
  const diffusion = {
    target: null as THREE.WebGLRenderTarget | null,
    texture: null as THREE.DataTexture | null,
    pixels: new Uint8Array(0),
    mask: new Uint8Array(0),
    rows: [new Float32Array(0), new Float32Array(0)] as [
      Float32Array,
      Float32Array,
    ],
    width: 0,
    height: 0,
    generation: 0,
    pending: false,
    ready: false,
  };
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
  let disposed = false;
  const loader = new GLTFLoader();
  const draco = new DRACOLoader();
  draco.setDecoderPath(config.dracoDecoderPath);
  loader.setDRACOLoader(draco);
  function applyRoughness() { applyObjectRoughness(model, config.roughness); }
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
  async function loadAsset() {
    const src = config.src; if (src === loadedSrc) return;
    loadedSrc = src; const token = ++loadToken;
    if (!src) { clearModel(); return; }
    try {
      const obj = await loadDitherAssetObject(src, config.dracoDecoderPath, loader, draco, renderer.capabilities.getMaxAnisotropy(), () => disposed || token !== loadToken);
      if (obj) { adoptModel(obj); config.onLoad?.(); }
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
  function releaseDiffusion() { releaseDiffusionState(diffusion); }
  function methodIndex() {
    const index = METHOD_INDEX[config.method] ?? 0;
    return index === 2 && !diffusion.ready ? 0 : index;
  }
  function updateDiffusion() { runDiffusionPass(diffusion, renderer, levelScene, postCamera, postMaterial, () => disposed, methodIndex); }
  function applyOptions() {
    renderer.setClearColor(
      new THREE.Color(config.background || "#000000"),
      config.background ? 1 : 0,
    );
    scene.environmentIntensity = config.environmentIntensity;
    controls.enableRotate = config.orbit;
    controls.enableZoom = config.zoom;
    controls.autoRotate = config.autoRotate && !reducedMotion;
    controls.autoRotateSpeed = config.autoRotateSpeed;
    camera.fov = config.fov;
    camera.updateProjectionMatrix();
    floatGroup.position.x = config.xOffset;
    floatGroup.position.y = MODEL_LIFT + config.yOffset;
    const pr = renderer.getPixelRatio();
    postMaterial.uniforms.uGridSize.value = Math.max(config.gridSize, 1) * pr;
    postMaterial.uniforms.uPixelSizeRatio.value = Math.max(
      config.pixelSizeRatio,
      1,
    );
    postMaterial.uniforms.uGrayscale.value = config.grayscale ? 1 : 0;
    postMaterial.uniforms.uInvert.value = config.invert ? 1 : 0;
    postMaterial.uniforms.uDither.value = config.dither ? 1 : 0;
    postMaterial.uniforms.uMethod.value = methodIndex();
    applyRoughness();
    applyFit();
  }
  function resize() {
    const width = Math.max(canvas.clientWidth, 1);
    const height = Math.max(canvas.clientHeight, 1);
    const pr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(pr);
    renderer.setSize(width, height, false);
    const pixelSize = config.dither
      ? Math.max(config.gridSize, 1) * Math.max(config.pixelSizeRatio, 1) * pr
      : 1;
    const targetScale = Math.min(1, 2 / pixelSize);
    target.setSize(
      Math.max(Math.round(width * pr * targetScale), 1),
      Math.max(Math.round(height * pr * targetScale), 1),
    );
    postMaterial.uniforms.uResolution.value.set(
      Math.round(width * pr),
      Math.round(height * pr),
    );
    postMaterial.uniforms.uGridSize.value = Math.max(config.gridSize, 1) * pr;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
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
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    if (config.dither && config.method === "floyd") updateDiffusion();
    renderer.setRenderTarget(null);
    renderer.render(postScene, postCamera);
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
    setOptions(next: DitheredObjectOptions) {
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
      stopLoop(); observer.disconnect(); viewObserver?.disconnect(); motionQuery.removeEventListener("change", onMotionChange);
      controls.dispose(); clearModel(); if (roomScene) disposeThreeObject(roomScene); envTarget?.dispose(); pmrem.dispose(); draco.dispose();
      target.dispose(); releaseDiffusion(); levelMaterial.dispose(); postGeometry.dispose(); postMaterial.dispose(); renderer.dispose();
    },
  };
}
