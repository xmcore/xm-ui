import { createRectCache } from "../rect-cache";
import { initCanvasUiBase, linkGlProgram, supportsHtmlInCanvas } from "../shared/glVanillaUtils";
import { syncHtmlInCanvasSize, uploadHtmlContentTexture, bindStandardObservers } from "../shared/glCanvasLifecycle";
import { drawGridPasses } from "./GridRender";
import { createGlTarget, createGlDoubleTarget, disposeGlTarget } from "../shared/glTargets";
import { DEFAULTS, MAX_TRAIL, TRAIL_SPACING, IDLE_DELAY, type GridOptions, type GridElements, type GridInstance } from "./GridTypes";
import { VERT, TILE_FRAG, FRAG } from "./GridShaders";
export * from "./GridTypes";
export * from "./GridShaders";
export { supportsHtmlInCanvas };

export function createGrid(
  elements: GridElements,
  options: GridOptions = {},
): GridInstance | null {
  const config = { ...DEFAULTS, ...options };
  const { source, content, output } = elements;

  let contentDirty = false;
  let wake = () => {};
  const glBase = initCanvasUiBase(source, content, output, {
    mipmap: false,
    onPaintDirty: () => { contentDirty = true; wake(); },
  });
  if (!glBase) return null;
  const { gl, sourceCtx, paintable, htmlInCanvas, contentTexture } = glBase;
  const link = (fragSource: string) => linkGlProgram(gl!, VERT, fragSource, "Grid");
  const tilePass = link(TILE_FRAG);
  const mainPass = link(FRAG);
  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    gl.STATIC_DRAW,
  );
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);


  const trailData = new Float32Array(MAX_TRAIL * 4);
  const trailTexture = gl.createTexture()!;
  gl.bindTexture(gl.TEXTURE_2D, trailTexture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA32F,
    MAX_TRAIL,
    1,
    0,
    gl.RGBA,
    gl.FLOAT,
    trailData,
  );

  function dpr() {
    return Math.min(window.devicePixelRatio || 1, 2);
  }

  let tileTarget: ReturnType<typeof createGlTarget> | null = null;
  let tileTexture: WebGLTexture | null = null;
  let tileFbo: WebGLFramebuffer | null = null;
  let tilesX = 0;
  let tilesY = 0;

  function ensureTileTarget() {
    const tilePx = Math.max(config.tileSize, 8) * dpr();
    const nx = Math.max(1, Math.ceil(output.width / tilePx));
    const ny = Math.max(1, Math.ceil(output.height / tilePx));
    if (tileTexture && nx === tilesX && ny === tilesY) return;
    tilesX = nx;
    tilesY = ny;
    disposeGlTarget(gl!, tileTarget);
    tileTarget = createGlTarget(gl!, tilesX, tilesY, { filter: gl!.NEAREST });
    tileTexture = tileTarget.texture;
    tileFbo = tileTarget.fbo;
  }

  let contentMaxX = 1;

  function syncCanvasSize() {
    contentMaxX = syncHtmlInCanvasSize(output, source, paintable, htmlInCanvas, content).contentMaxX;
    ensureTileTarget();
  }

  syncCanvasSize();

  function uploadContent() {
    if (!contentDirty) return;
    if (uploadHtmlContentTexture(gl!, contentTexture, source, sourceCtx, htmlInCanvas)) contentDirty = false;
  }

  type TrailPoint = { x: number; y: number; age: number; strength: number };
  const trail: TrailPoint[] = [];
  let lastPoint: { x: number; y: number } | null = null;
  let timeSinceMove = IDLE_DELAY;
  let idleTimer = 0;

  function addTrailPoint(point: TrailPoint) {
    if (trail.length >= MAX_TRAIL) trail.shift();
    trail.push(point);
  }

  function updateTrail(delta: number) {
    const expiry = Math.max(config.fadeTime, 0.1) * 4;
    for (let i = trail.length - 1; i >= 0; i--) {
      trail[i].age += delta;
      if (trail[i].age > expiry) trail.splice(i, 1);
    }

    timeSinceMove += delta;
    if (config.idleRipples > 0 && timeSinceMove >= IDLE_DELAY) {
      idleTimer += delta;
      if (idleTimer >= config.idleRipples) {
        idleTimer = 0;
        const aspect =
          Math.max(output.clientWidth, 1) / Math.max(output.clientHeight, 1);
        addTrailPoint({
          x: (0.2 + Math.random() * 0.6) * aspect,
          y: 0.2 + Math.random() * 0.6,
          age: 0,
          strength: 0.8 + Math.random() * 0.3,
        });
      }
    }

    const count = Math.min(trail.length, MAX_TRAIL);
    for (let i = 0; i < count; i++) {
      const ti = i * 4;
      trailData[ti] = trail[i].x;
      trailData[ti + 1] = trail[i].y;
      trailData[ti + 2] = trail[i].age;
      trailData[ti + 3] = trail[i].strength;
    }
    gl!.bindTexture(gl!.TEXTURE_2D, trailTexture);
    gl!.texSubImage2D(
      gl!.TEXTURE_2D,
      0,
      0,
      0,
      MAX_TRAIL,
      1,
      gl!.RGBA,
      gl!.FLOAT,
      trailData,
    );
    return count;
  }

  let vanishX = 0.5;
  let vanishY = 0.5;
  let vanishTargetX = 0.5;
  let vanishTargetY = 0.5;

  function render(trailCount: number, delta: number) {
    uploadContent(); ensureTileTarget();
    const ease = 1 - Math.exp(-delta * 4);
    vanishX += (vanishTargetX - vanishX) * ease; vanishY += (vanishTargetY - vanishY) * ease;
    gl!.bindTexture(gl!.TEXTURE_2D, trailTexture);
    gl!.texSubImage2D(gl!.TEXTURE_2D, 0, 0, 0, MAX_TRAIL, 1, gl!.RGBA, gl!.FLOAT, trailData);
    drawGridPasses(gl!, tilePass, mainPass, tileFbo, tileTexture, contentTexture, trailTexture, output, tilesX, tilesY, vanishX, vanishY, trailCount, htmlInCanvas, contentMaxX, config);
  }

  let raf = 0;
  let lastTime = performance.now();
  let destroyed = false;
  let running = false;
  let visible = true;

  let reducedMotion = false;

  function frame(now: number) {
    if (destroyed) return;
    if (!visible) {
      running = false;
      return;
    }
    const delta = Math.min((now - lastTime) / 1000, 1 / 30);
    lastTime = now;
    const trailCount = reducedMotion ? 0 : updateTrail(delta);
    render(trailCount, delta);
    const settling =
      Math.abs(vanishX - vanishTargetX) + Math.abs(vanishY - vanishTargetY) >
      0.001;
    const animating =
      !reducedMotion && (trailCount > 0 || config.idleRipples > 0 || settling);
    if (!animating && !contentDirty) {
      running = false;
      return;
    }
    raf = requestAnimationFrame(frame);
  }

  function start() {
    if (destroyed || running || !visible) return;
    running = true;
    lastTime = performance.now();
    raf = requestAnimationFrame(frame);
  }

  wake = start;
  start();

  const lifecycle = bindStandardObservers({
    output, content,
    onResize: () => { syncCanvasSize(); start(); },
    onVisibleChange: (v) => { visible = v; if (visible) start(); },
    onMotionChange: (r) => { reducedMotion = r; if (reducedMotion) trail.length = 0; start(); },
  });
  reducedMotion = lifecycle.initialReducedMotion;

  const listenTarget = output.parentElement ?? output;

  const rectCache = createRectCache(output);

  function onPointerMove(event: PointerEvent) {
    if (reducedMotion) return;
    const rect = rectCache.current;
    const aspect = Math.max(rect.width, 1) / Math.max(rect.height, 1);
    const fx = (event.clientX - rect.left) / Math.max(rect.width, 1);
    const fy = (event.clientY - rect.top) / Math.max(rect.height, 1);
    vanishTargetX = fx;
    vanishTargetY = fy;
    const x = fx * aspect;
    const y = 1 - fy;

    let distDelta = 0.2;
    if (lastPoint) {
      const dx = x - lastPoint.x;
      const dy = y - lastPoint.y;
      distDelta = Math.hypot(dx, dy);
      if (distDelta < TRAIL_SPACING) {
        start();
        return;
      }
    }

    addTrailPoint({
      x,
      y,
      age: 0,
      strength: Math.min(Math.max(distDelta * 6, 0.25), 1.2),
    });
    lastPoint = { x, y };
    timeSinceMove = 0;
    idleTimer = 0;
    start();
  }

  function onPointerLeave() {
    vanishTargetX = 0.5;
    vanishTargetY = 0.5;
    start();
  }

  listenTarget.addEventListener("pointermove", onPointerMove, { passive: true });
  listenTarget.addEventListener("pointerleave", onPointerLeave, { passive: true });

  return {
    setOptions(next) {
      if (
        !Object.entries(next).some(
          ([key, value]) => config[key as keyof GridOptions] !== value,
        )
      )
        return;
      Object.assign(config, next);
      start();
    },
    resize() {
      syncCanvasSize();
      start();
    },
    destroy() {
      destroyed = true;
      rectCache.destroy();
      cancelAnimationFrame(raf);
      lifecycle.dispose();
      listenTarget.removeEventListener("pointermove", onPointerMove);
      listenTarget.removeEventListener("pointerleave", onPointerLeave);
      gl!.deleteTexture(contentTexture);
      gl!.deleteTexture(trailTexture);
      if (tileTexture) gl!.deleteTexture(tileTexture);
      if (tileFbo) gl!.deleteFramebuffer(tileFbo);
      for (const pass of [mainPass, tilePass]) {
        gl!.deleteProgram(pass.program);
        gl!.deleteShader(pass.vertexShader);
        gl!.deleteShader(pass.fragmentShader);
      }
      gl!.deleteBuffer(quad);
      if (htmlInCanvas) paintable.onpaint = null;
    },
  };
}
