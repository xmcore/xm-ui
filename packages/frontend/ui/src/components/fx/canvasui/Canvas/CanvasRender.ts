import type { CanvasOptions } from "./CanvasShaders";

export function paintCanvasTextMask(
  maskCanvas: HTMLCanvasElement, maskCtx: CanvasRenderingContext2D | null,
  content: Element, output: HTMLCanvasElement, maskScale: number,
): boolean {
    if (!maskCtx) return;
    const bounds = output.getBoundingClientRect();
    const width = Math.max(1, Math.round(bounds.width * maskScale));
    const height = Math.max(1, Math.round(bounds.height * maskScale));
    if (maskCanvas.width !== width || maskCanvas.height !== height) {
      maskCanvas.width = width;
      maskCanvas.height = height;
    }
    maskCtx.clearRect(0, 0, width, height);
    maskCtx.fillStyle = "#fff";
    const walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    let node: Node | null;
    while ((node = walker.nextNode())) {
      if (!node.textContent?.trim()) continue;
      const parent = node.parentElement;
      if (!parent || (parent.checkVisibility && !parent.checkVisibility())) {
        continue;
      }
      range.selectNodeContents(node);
      const rects = range.getClientRects();
      for (let i = 0; i < rects.length; i++) {
        const r = rects[i];
        if (r.width < 1 || r.height < 1) continue;
        if (r.bottom < bounds.top || r.top > bounds.bottom) continue;
        maskCtx.fillRect(
          (r.left - bounds.left - 1) * maskScale,
          (r.top - bounds.top - 1) * maskScale,
          (r.width + 2) * maskScale,
          (r.height + 2) * maskScale,
        );
      }
    }
    const fields = content.querySelectorAll("input, textarea, select");
    for (let i = 0; i < fields.length; i++) {
      const r = fields[i].getBoundingClientRect();
      if (r.width < 1 || r.height < 1) continue;
      if (r.bottom < bounds.top || r.top > bounds.bottom) continue;
      maskCtx.fillRect(
        (r.left - bounds.left) * maskScale,
        (r.top - bounds.top) * maskScale,
        r.width * maskScale,
        r.height * maskScale,
      );
    }
    return true;
  return false;
}

export function drawCanvasComposite(
  gl: WebGL2RenderingContext,
  program: WebGLProgram, uniforms: Record<string, WebGLUniformLocation>,
  contentTexture: WebGLTexture, paintReadTex: WebGLTexture, textMaskTexture: WebGLTexture,
  output: HTMLCanvasElement, content: Element, config: Required<CanvasOptions>,
  intro: number, paintW: number, paintH: number,
  contentMaxX: number, htmlInCanvas: boolean,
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
    gl.uniform1f(uniforms.uThreadSize, Math.max(config.threadSize, 1) * dpr);
    gl.uniform1f(uniforms.uThreadWidth, config.threadWidth);
    gl.uniform1f(uniforms.uTexture, config.texture);
    gl.uniform3f(
      uniforms.uTint,
      config.tint[0],
      config.tint[1],
      config.tint[2],
    );
    gl.uniform1f(uniforms.uTintStrength, config.tintStrength);
    gl.uniform1f(uniforms.uGrain, config.grain);
    gl.uniform1f(uniforms.uHalftone, config.halftone);
    gl.uniform1f(uniforms.uDotSize, Math.max(config.dotSize, 1.5) * dpr);
    gl.uniform1f(uniforms.uStrength, config.strength);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, paintReadTex);
    gl.uniform1i(uniforms.uPaint, 2);
    gl.uniform2f(
      uniforms.uPaintTexel,
      1 / Math.max(paintW, 1),
      1 / Math.max(paintH, 1),
    );
    gl.uniform1f(uniforms.uRelief, config.relief);
    gl.uniform1f(uniforms.uGloss, config.gloss);
    gl.uniform1f(uniforms.uIntro, intro);
    gl.uniform1f(uniforms.uMaxX, contentMaxX);
    gl.uniform2f(
      uniforms.uScroll,
      content.scrollLeft * dpr,
      -content.scrollTop * dpr,
    );
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, output.width, output.height);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
}

export function drawPaintStepPass(
  gl: WebGL2RenderingContext,
  paintProgram: WebGLProgram, paintUniforms: Record<string, WebGLUniformLocation>,
  paintReadTex: WebGLTexture, paintWriteFbo: WebGLFramebuffer,
  paintW: number, paintH: number, cssW: number, cssH: number,
  shiftX: number, shiftY: number, px: number, py: number, prevX: number, prevY: number,
  deposit: number, dry: number, delta: number, config: Required<CanvasOptions>,
) {
  gl.useProgram(paintProgram);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, paintReadTex);
  gl.uniform1i(paintUniforms.uState, 0);
  gl.uniform2f(paintUniforms.uTexel, 1 / paintW, 1 / paintH);
  gl.uniform2f(paintUniforms.uShift, shiftX, shiftY);
  gl.uniform2f(paintUniforms.uPoint, px, py);
  gl.uniform2f(paintUniforms.uPrevPoint, prevX, prevY);
  gl.uniform1f(paintUniforms.uAspect, cssW / cssH);
  gl.uniform1f(paintUniforms.uRadius, Math.max(config.radius, 0.005));
  gl.uniform1f(paintUniforms.uDeposit, deposit);
  gl.uniform1f(paintUniforms.uBristle, config.bristle);
  gl.uniform1f(paintUniforms.uLevel, 1 - Math.exp(-delta * 2));
  gl.uniform1f(paintUniforms.uDecay, Math.exp((-delta / dry) * 3));
  gl.uniform1f(paintUniforms.uDryRate, Math.exp((-delta / (dry * 0.6)) * 3));
  gl.bindFramebuffer(gl.FRAMEBUFFER, paintWriteFbo);
  gl.viewport(0, 0, paintW, paintH);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
}
