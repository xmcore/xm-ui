import { PATTERNS, TRAIL_N, RIPPLE_N, type RetroDitherOptions } from "./RetroDitherShaders";

export function paintTextMaskCanvas(
  maskCanvas: HTMLCanvasElement,
  maskCtx: CanvasRenderingContext2D | null,
  content: Element,
  output: HTMLCanvasElement,
  dpr: number,
): boolean {
  if (!maskCtx) return false;
  const w = Math.max(1, output.width), h = Math.max(1, output.height);
  if (maskCanvas.width !== w || maskCanvas.height !== h) { maskCanvas.width = w; maskCanvas.height = h; }
  maskCtx.setTransform(1, 0, 0, 1, 0, 0); maskCtx.clearRect(0, 0, w, h);
  const hostRect = content.getBoundingClientRect();
  const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  maskCtx.fillStyle = "#fff";
  let node: Text | null;
  while ((node = walker.nextNode() as Text | null)) {
    const raw = node.nodeValue;
    if (!raw || !raw.trim()) continue;
    const parent = node.parentElement;
    if (!parent) continue;
    const cs = getComputedStyle(parent);
    if (cs.visibility === "hidden" || parseFloat(cs.opacity) <= 0.01) continue;
    const pad = Math.max(2, parseFloat(cs.fontSize) * 0.25);
    let i = 0;
    while (i < raw.length) {
      while (i < raw.length && /\s/.test(raw[i])) i++;
      if (i >= raw.length) break;
      let j = i;
      while (j < raw.length && !/\s/.test(raw[j])) j++;
      range.setStart(node, i); range.setEnd(node, j);
      const rects = range.getClientRects();
      for (let k = 0; k < rects.length; k++) {
        const r = rects[k];
        if (r.width <= 0 || r.height <= 0) continue;
        maskCtx.fillRect((r.left - hostRect.left - pad) * dpr, (r.top - hostRect.top - pad) * dpr, (r.width + pad * 2) * dpr, (r.height + pad * 2) * dpr);
      }
      i = j;
    }
  }
  return true;
}

export function drawRetroDitherFrame(
  gl: WebGL2RenderingContext, program: WebGLProgram, uniforms: Record<string, WebGLUniformLocation>,
  contentTexture: WebGLTexture, textMaskTexture: WebGLTexture, output: HTMLCanvasElement,
  config: Required<RetroDitherOptions>, timeSec: number, contentMaxX: number, htmlInCanvas: boolean,
  pointer: { x: number; y: number; active: number }, trailData: Float32Array, rippleData: Float32Array,
) {
    gl.useProgram(program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, contentTexture);
    gl.uniform1i(uniforms.uContent, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, textMaskTexture);
    gl.uniform1i(uniforms.uTextMask, 1);
    gl.uniform2f(uniforms.uResolution, output.width, output.height);
    const dpr = output.width / Math.max(output.clientWidth, 1);
    gl.uniform1f(uniforms.uPixelSize, Math.max(config.pixelSize, 1) * dpr);
    gl.uniform1f(uniforms.uLevels, Math.max(config.levels, 1));
    gl.uniform1f(uniforms.uRadius, Math.max(config.radius, 0.01));
    gl.uniform1f(uniforms.uSoftness, config.softness);
    gl.uniform2f(uniforms.uPointer, pointer.x, pointer.y);
    gl.uniform1f(uniforms.uActive, pointer.active);
    gl.uniform3f(
      uniforms.uDark,
      config.darkColor[0],
      config.darkColor[1],
      config.darkColor[2],
    );
    gl.uniform3f(
      uniforms.uLight,
      config.lightColor[0],
      config.lightColor[1],
      config.lightColor[2],
    );
    gl.uniform1f(uniforms.uColorize, config.colorize);
    gl.uniform1f(uniforms.uContrast, Math.max(config.contrast, 0));
    gl.uniform1f(uniforms.uBrightness, config.brightness);
    gl.uniform1f(uniforms.uStrength, config.strength);
    gl.uniform1f(uniforms.uBase, config.baseStrength);
    gl.uniform1f(uniforms.uInvert, config.invert);
    gl.uniform1f(uniforms.uScanlines, config.scanlines);
    gl.uniform1i(uniforms.uPattern, PATTERNS[config.pattern] ?? 0);
    gl.uniform3fv(uniforms["uTrail[0]"], trailData);
    gl.uniform4fv(uniforms["uRipples[0]"], rippleData);
    gl.uniform1f(uniforms.uMaxX, contentMaxX);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, output.width, output.height);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}
