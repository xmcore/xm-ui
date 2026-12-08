import * as THREE from "three";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { disposeThreeObject, createThreeStage } from "../shared/object3d/threeCommon";
import { buildStudioRoom } from "../shared/object3d/studioRoom";
import { bindStandardObservers } from "../shared/glCanvasLifecycle";
import { DEFAULTS, type AsciiObjectOptions, type AsciiObjectElements, type AsciiObjectInstance } from "./AsciiObjectTypes";
import { POST_VERT, CELL_FRAG, POST_FRAG, CAMERA_DIR, MODEL_LIFT } from "./AsciiObjectShaders";
import { ATLAS_PAD, clampAspect, applyAsciiRoughness, fetchAsciiAssetObject, buildAsciiAtlas } from "./AsciiObjectAtlas";
export * from "./AsciiObjectTypes";

export function createAsciiObject(
  elements: AsciiObjectElements,
  options: AsciiObjectOptions = {},
): AsciiObjectInstance | null {
  const { canvas } = elements;
  const config: Required<AsciiObjectOptions> = { ...DEFAULTS, ...options };
  const stage = createThreeStage(canvas, config.fov, CAMERA_DIR, config.cameraDistance, MODEL_LIFT, { antialias: true });
  if (!stage) return null;
  const { renderer, scene, camera, floatGroup, fitGroup, controls } = stage;
  const target = new THREE.WebGLRenderTarget(1, 1, { samples: 4 });
  target.texture.colorSpace = THREE.SRGBColorSpace;
  const sharedResolution = new THREE.Vector2(1, 1);
  const sharedCellPx = new THREE.Vector2(6, 10);
  const sharedGrid = new THREE.Vector2(1, 1);
  const cellTarget = new THREE.WebGLRenderTarget(1, 1, {
    depthBuffer: false,
    stencilBuffer: false,
    minFilter: THREE.NearestFilter,
    magFilter: THREE.NearestFilter,
  });
  const postMaterial = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: POST_VERT,
    fragmentShader: POST_FRAG,
    uniforms: {
      tScene: { value: target.texture },
      tCells: { value: cellTarget.texture },
      tAtlas: { value: null },
      uResolution: { value: sharedResolution },
      uCellPx: { value: sharedCellPx },
      uGrid: { value: sharedGrid },
      uAtlasGrid: { value: new THREE.Vector2(1, 1) },
      uAtlasPad: { value: new THREE.Vector2(0, 0) },
      uAtlasInner: { value: new THREE.Vector2(1, 1) },
      uAscii: { value: 1 },
      uColored: { value: 1 },
      uColor: { value: new THREE.Color(1, 1, 1) },
      uBackground: { value: new THREE.Color(0, 0, 0) },
      uHasBg: { value: 0 },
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
  const cellMaterial = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: POST_VERT,
    fragmentShader: CELL_FRAG,
    uniforms: {
      tScene: { value: target.texture },
      tShapes: { value: null },
      uResolution: { value: sharedResolution },
      uCellPx: { value: sharedCellPx },
      uGlyphCount: { value: 1 },
      uContrast: { value: 1.5 },
      uEdgeContrast: { value: 3 },
      uExposure: { value: 1 },
      uInvert: { value: 0 },
    },
    depthTest: false,
    depthWrite: false,
    blending: THREE.NoBlending,
  });
  const cellMesh = new THREE.Mesh(postGeometry, cellMaterial);
  cellMesh.frustumCulled = false;
  const cellScene = new THREE.Scene();
  cellScene.add(cellMesh);
  let atlasTexture: THREE.CanvasTexture | null = null;
  let shapeTexture: THREE.DataTexture | null = null;
  let builtCharset: string | null = null;
  let builtAspect = 0;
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
  function applyRoughness() { applyAsciiRoughness(model, config.roughness); }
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
      const obj = await fetchAsciiAssetObject(src, config.dracoDecoderPath, loader, draco, renderer.capabilities.getMaxAnisotropy(), () => disposed || token !== loadToken);
      if (obj) { adoptModel(obj); config.onLoad?.(); }
    } catch (e) { if (!disposed && token === loadToken) config.onError?.(e); }
  }
  let reducedMotion = false;
  function rebuildAtlas() {
    const aspect = clampAspect(config.cellAspect);
    if (builtCharset === config.charset && builtAspect === aspect) return;
    const built = buildAsciiAtlas(config.charset, aspect, atlasTexture, shapeTexture);
    if (!built) return;
    builtCharset = config.charset; builtAspect = aspect;
    atlasTexture = built.atlasTexture; shapeTexture = built.shapeTexture;
    postMaterial.uniforms.tAtlas.value = atlasTexture;
    (postMaterial.uniforms.uAtlasGrid.value as THREE.Vector2).set(built.cols, built.rows);
    (postMaterial.uniforms.uAtlasPad.value as THREE.Vector2).set(ATLAS_PAD / built.padW, ATLAS_PAD / built.padH);
    (postMaterial.uniforms.uAtlasInner.value as THREE.Vector2).set(built.cellW / built.padW, built.cellH / built.padH);
    cellMaterial.uniforms.tShapes.value = shapeTexture;
    cellMaterial.uniforms.uGlyphCount.value = built.glyphCount;
  }
  function syncCellGrid() {
    const pr = renderer.getPixelRatio();
    const cellH = Math.max(config.cellSize, 3) * pr;
    const cellW = cellH * clampAspect(config.cellAspect);
    sharedCellPx.set(cellW, cellH);
    const cols = Math.max(Math.ceil(sharedResolution.x / cellW), 1);
    const rows = Math.max(Math.ceil(sharedResolution.y / cellH), 1);
    sharedGrid.set(cols, rows);
    if (cellTarget.width !== cols || cellTarget.height !== rows) {
      cellTarget.setSize(cols, rows);
    }
  }
  function applyOptions() {
    scene.environmentIntensity = config.environmentIntensity;
    controls.enableRotate = config.orbit;
    controls.enableZoom = config.zoom;
    controls.autoRotate = config.autoRotate && !reducedMotion;
    controls.autoRotateSpeed = config.autoRotateSpeed;
    camera.fov = config.fov;
    camera.updateProjectionMatrix();
    floatGroup.position.x = config.xOffset;
    floatGroup.position.y = MODEL_LIFT + config.yOffset;
    cellMaterial.uniforms.uContrast.value = Math.max(config.contrast, 0.05);
    cellMaterial.uniforms.uEdgeContrast.value = Math.max(
      config.edgeContrast,
      0.05,
    );
    cellMaterial.uniforms.uExposure.value = Math.max(config.exposure, 0);
    cellMaterial.uniforms.uInvert.value = config.invert ? 1 : 0;
    postMaterial.uniforms.uAscii.value = config.ascii ? 1 : 0;
    postMaterial.uniforms.uColored.value = config.colored ? 1 : 0;
    (postMaterial.uniforms.uColor.value as THREE.Color).setStyle(
      config.color || "#ffffff",
      THREE.NoColorSpace,
    );
    postMaterial.uniforms.uHasBg.value = config.background ? 1 : 0;
    if (config.background) {
      (postMaterial.uniforms.uBackground.value as THREE.Color).setStyle(
        config.background,
        THREE.NoColorSpace,
      );
    }
    rebuildAtlas();
    syncCellGrid();
    applyRoughness();
    applyFit();
  }
  function resize() {
    const width = Math.max(canvas.clientWidth, 1);
    const height = Math.max(canvas.clientHeight, 1);
    const pr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(pr);
    renderer.setSize(width, height, false);
    const deviceW = Math.round(width * pr);
    const deviceH = Math.round(height * pr);
    target.setSize(deviceW, deviceH);
    sharedResolution.set(deviceW, deviceH);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    syncCellGrid();
  }
  resize();
  applyOptions();
  loadAsset();
  let inView = true;
  let loopRunning = false;
  function tick(time: number) {
    if (!inView) { lastTime = 0; stopLoop(); return; }
    const delta = lastTime ? Math.min((time - lastTime) / 1000, 0.1) : 0;
    lastTime = time;
    if (envDirty) { envDirty = false; refreshEnvironment(); }
    controls.update();
    if (!reducedMotion) {
      elapsed += delta * config.floatSpeed;
      floatGroup.rotation.set((Math.cos(elapsed / 4) / 8) * config.rotationIntensity, (Math.sin(elapsed / 4) / 8) * config.rotationIntensity, (Math.sin(elapsed / 4) / 20) * config.rotationIntensity);
      floatGroup.position.y = MODEL_LIFT + config.yOffset + (Math.sin(elapsed / 1.5) / 10) * config.floatIntensity;
    }
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    if (config.ascii) { renderer.setRenderTarget(cellTarget); renderer.render(cellScene, postCamera); }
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
  const observers = bindStandardObservers({
    output: canvas,
    onResize: resize,
    onVisibleChange: (v) => { inView = v; if (v) startLoop(); else stopLoop(); },
    onMotionChange: (r) => { reducedMotion = r; if (r) floatGroup.rotation.set(0, 0, 0); applyOptions(); },
  });
  reducedMotion = observers.initialReducedMotion;
  let lastTime = 0;
  let elapsed = Math.random() * 100;
  startLoop();
  return {
    setOptions(next: AsciiObjectOptions) {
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
      stopLoop(); observers.dispose();
      controls.dispose(); clearModel(); if (roomScene) disposeThreeObject(roomScene); envTarget?.dispose(); pmrem.dispose(); draco.dispose();
      target.dispose(); cellTarget.dispose(); cellMaterial.dispose();
      atlasTexture?.dispose(); shapeTexture?.dispose();
      postGeometry.dispose(); postMaterial.dispose(); renderer.dispose();
    },
  };
}
