import { createRectCache } from "../rect-cache";
import { initCanvasUiWebGL2, supportsHtmlInCanvas } from "../shared/glVanillaUtils";
import { syncHtmlInCanvasSize, uploadHtmlContentTexture } from "../shared/glCanvasLifecycle";
import { buildFallbackGlassTexture } from "./ShatterFallback";
import { DEFAULTS, TIME_WRAP, type ShatterOptions, type ShatterElements, type ShatterInstance } from "./ShatterTypes";
import { VERT, FRAG } from "./ShatterShaders";
export * from "./ShatterTypes";
export * from "./ShatterShaders";
export { supportsHtmlInCanvas };

export function createShatter(
  elements: ShatterElements,
  options: ShatterOptions = {},
): ShatterInstance | null {
  const config = { ...DEFAULTS, ...options };
  const { source, content, output } = elements;

  let contentDirty = false;
  let wake = () => {};
  const setup = initCanvasUiWebGL2(source, content, output, VERT, FRAG, {
    label: "Shatter",
    mipmap: false,
    onPaintDirty: () => { contentDirty = true; wake(); },
  });
  if (!setup) return null;
  const { gl, sourceCtx, paintable, htmlInCanvas, program, uniforms, quad, contentTexture, vertexShader, fragmentShader } = setup;

  let contentMaxX = 1;
  let fallbackTexW = 0;
  let fallbackTexH = 0;

  function uploadFallbackGlassTexture(w: number, h: number) {
    if (w === fallbackTexW && h === fallbackTexH) return;
    fallbackTexW = w; fallbackTexH = h;
    buildFallbackGlassTexture(gl!, contentTexture, w, h);
  }

  function syncCanvasSize() {
    const { width, height, contentMaxX: mx } = syncHtmlInCanvasSize(output, source, paintable, htmlInCanvas, content);
    contentMaxX = mx;
    if (!htmlInCanvas) uploadFallbackGlassTexture(width, height);
  }

  syncCanvasSize();

  const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, active: 0, target: 0, burst: 0 };
  let time = 0;

  function uploadContent() {
    if (!contentDirty) return;
    if (uploadHtmlContentTexture(gl!, contentTexture, source, sourceCtx, htmlInCanvas)) contentDirty = false;
  }

  function render() {
    uploadContent();
    gl!.useProgram(program);
    gl!.activeTexture(gl!.TEXTURE0);
    gl!.bindTexture(gl!.TEXTURE_2D, contentTexture);
    gl!.uniform1i(uniforms.uContent, 0);
    gl!.uniform2f(uniforms.uResolution, output.width, output.height);
    const dpr = output.width / Math.max(output.clientWidth, 1);
    const tilePx = Math.max(config.tileSize, 24) * dpr;
    gl!.uniform1f(uniforms.uTile, tilePx);
    gl!.uniform1f(uniforms.uCorner, Math.max(config.corner, 0) * dpr);
    gl!.uniform1f(uniforms.uLift, Math.max(config.lift, 0) * dpr);
    gl!.uniform1f(uniforms.uTilt, config.tilt);
    gl!.uniform1f(uniforms.uScatter, Math.max(config.scatter, 0) * dpr);
    gl!.uniform1f(uniforms.uPersp, Math.max(config.perspective, 200) * dpr);
    gl!.uniform3f(
      uniforms.uGap,
      config.gapColor[0],
      config.gapColor[1],
      config.gapColor[2],
    );
    gl!.uniform1f(uniforms.uShadow, config.shadow);
    gl!.uniform1f(uniforms.uShading, config.shading);
    gl!.uniform1f(uniforms.uShards, Math.min(Math.max(config.shards, 0), 1));
    gl!.uniform1f(uniforms.uRefract, Math.max(config.refraction, 0));
    gl!.uniform1f(
      uniforms.uDispersion,
      Math.min(Math.max(config.dispersion, 0), 1),
    );
    gl!.uniform1f(uniforms.uTime, time);
    gl!.uniform2f(uniforms.uPointer, pointer.x, pointer.y);
    gl!.uniform1f(uniforms.uActive, Math.max(pointer.active, pointer.burst));
    gl!.uniform1f(uniforms.uRadius, Math.max(config.radius, 0.01));
    gl!.uniform1f(uniforms.uSoftness, config.softness);
    gl!.uniform1f(uniforms.uStrength, config.strength);
    gl!.uniform1f(uniforms.uBase, config.baseStrength);
    gl!.uniform1f(uniforms.uMaxX, contentMaxX);
    gl!.uniform2f(
      uniforms.uScroll,
      content.scrollLeft * dpr,
      content.scrollTop * dpr,
    );
    gl!.bindFramebuffer(gl!.FRAMEBUFFER, null);
    gl!.viewport(0, 0, output.width, output.height);
    gl!.disable(gl!.BLEND);
    gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4);
  }

  let raf = 0;
  let lastTime = performance.now();
  let destroyed = false;
  let running = false;
  let visible = true;

  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reducedMotion = motionQuery.matches;

  function frame(now: number) {
    if (destroyed) return;
    if (!visible) {
      running = false;
      return;
    }
    const delta = Math.min((now - lastTime) / 1000, 1 / 30);
    lastTime = now;
    const ease = reducedMotion
      ? 1
      : 1 - Math.exp(-delta * Math.max(config.followSpeed, 0.5));
    pointer.x += (pointer.tx - pointer.x) * ease;
    pointer.y += (pointer.ty - pointer.y) * ease;
    pointer.active += (pointer.target - pointer.active) * ease;
    if (pointer.burst > 1e-3) {
      pointer.burst = Math.max(0, pointer.burst - delta * 1.4);
    } else {
      pointer.burst = 0;
    }
    const effectiveActive = Math.max(pointer.active, pointer.burst);
    const floating =
      !reducedMotion &&
      config.floatSpeed > 0.001 &&
      Math.min(config.strength, 1) > 0.001 &&
      (effectiveActive > 1e-3 || Math.min(config.baseStrength, 1) > 0.001);
    if (floating) {
      time += delta * config.floatSpeed;
      if (time >= TIME_WRAP) time -= TIME_WRAP;
    }
    const settled =
      !floating &&
      pointer.burst === 0 &&
      Math.abs(pointer.tx - pointer.x) < 5e-4 &&
      Math.abs(pointer.ty - pointer.y) < 5e-4 &&
      Math.abs(pointer.target - pointer.active) < 1e-3;
    if (settled) {
      pointer.x = pointer.tx;
      pointer.y = pointer.ty;
      pointer.active = pointer.target;
    }
    render();
    if (settled && !contentDirty) {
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

  function onMotionChange() {
    reducedMotion = motionQuery.matches;
    start();
  }
  motionQuery.addEventListener("change", onMotionChange);

  const observer = new ResizeObserver(() => {
    syncCanvasSize();
    start();
  });
  observer.observe(output);
  observer.observe(content);

  const intersection = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1]?.isIntersecting ?? true;
    if (visible) start();
  });
  intersection.observe(output);

  const listenTarget = output.parentElement ?? output;

  const rectCache = createRectCache(output);

  function onPointerMove(event: PointerEvent) {
    const rect = rectCache.current;
    pointer.tx = (event.clientX - rect.left) / Math.max(rect.width, 1);
    pointer.ty = 1 - (event.clientY - rect.top) / Math.max(rect.height, 1);
    pointer.target = 1;
    start();
  }

  function onPointerLeave() {
    pointer.target = 0;
    start();
  }

  function onPointerDown(event: PointerEvent) {
    const rect = rectCache.current;
    pointer.tx = (event.clientX - rect.left) / Math.max(rect.width, 1);
    pointer.ty = 1 - (event.clientY - rect.top) / Math.max(rect.height, 1);
    pointer.x = pointer.tx;
    pointer.y = pointer.ty;
    pointer.burst = 1;
    start();
  }

  listenTarget.addEventListener("pointermove", onPointerMove, { passive: true });
  listenTarget.addEventListener("pointerdown", onPointerDown, { passive: true });
  listenTarget.addEventListener("pointerleave", onPointerLeave, { passive: true });
  content.addEventListener("scroll", start, { passive: true });

  return {
    setOptions(next) {
      if (
        !Object.entries(next).some(
          ([key, value]) => config[key as keyof ShatterOptions] !== value,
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
      observer.disconnect();
      intersection.disconnect();
      motionQuery.removeEventListener("change", onMotionChange);
      listenTarget.removeEventListener("pointermove", onPointerMove);
      listenTarget.removeEventListener("pointerdown", onPointerDown);
      listenTarget.removeEventListener("pointerleave", onPointerLeave);
      content.removeEventListener("scroll", start);
      gl!.deleteTexture(contentTexture);
      gl!.deleteProgram(program);
      gl!.deleteShader(vertexShader);
      gl!.deleteShader(fragmentShader);
      gl!.deleteBuffer(quad);
      if (htmlInCanvas) paintable.onpaint = null;
    },
  };
}
