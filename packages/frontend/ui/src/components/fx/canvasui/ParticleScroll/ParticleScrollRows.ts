import type { ParticleScrollOptions } from "./ParticleScrollShaders";

export function detectBgRgb(content: Element): [number, number, number] {
  const probe = document.createElement("canvas");
  probe.width = probe.height = 1;
  const probeCtx = probe.getContext("2d", { willReadFrequently: true });
  let bgColor: [number, number, number] = [0, 0, 0];
  if (!probeCtx) return bgColor;
  let el: Element | null = content;
  while (el) {
    const bg = getComputedStyle(el).backgroundColor;
    if (bg && bg !== "transparent") {
      probeCtx.clearRect(0, 0, 1, 1);
      probeCtx.fillStyle = bg;
      probeCtx.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = probeCtx.getImageData(0, 0, 1, 1).data;
      if (a > 0) { bgColor = [r / 255, g / 255, b / 255]; break; }
    }
    el = el.parentElement;
  }
  return bgColor;
}

export function calcRowTarget(
  docRowY: number, reducedMotion: boolean, introDone: boolean,
  outputH: number, scrollH: number, clientH: number, scrollSmooth: number,
  config: Required<ParticleScrollOptions>,
): number {
  if (reducedMotion || !introDone) return 1;
  const h = Math.max(outputH, 1), band = Math.max(config.band, 1), max = scrollH - clientH;
  let line = Math.min(Math.max(config.point, 0), 1) * h;
  if (max <= 1) line = h + band;
  else {
    const endP = Math.min(Math.max((scrollSmooth - (max - h * 0.5)) / (h * 0.5), 0), 1);
    line += (h + band - line) * endP * endP;
  }
  return Math.min(Math.max((line + band - (docRowY - scrollSmooth)) / band, 0), 1);
}

export function drawParticleScrollPass(
  gl: WebGL2RenderingContext,
  baseProg: { program: WebGLProgram; uniforms: Record<string, WebGLUniformLocation> },
  pointsProg: { program: WebGLProgram; uniforms: Record<string, WebGLUniformLocation> },
  quadVao: WebGLVertexArrayObject | null,
  pointVao: WebGLVertexArrayObject | null,
  contentTexture: WebGLTexture,
  rowTex: WebGLTexture,
  outputW: number, outputH: number, w: number, h: number, dpr: number,
  density: number, winLen: number, stagger: number, contentMaxX: number,
  htmlInCanvas: boolean, scrollTop: number, winStart: number,
  bg: [number, number, number], rowsAssembled: boolean, gridX: number,
  time: number, lag: number, config: Required<ParticleScrollOptions>,
) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, outputW, outputH);
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, rowTex);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, contentTexture);
  gl.disable(gl.BLEND);
  gl.useProgram(baseProg.program); gl.bindVertexArray(quadVao);
  gl.uniform1i(baseProg.uniforms.uContent, 0); gl.uniform1i(baseProg.uniforms.uRowTex, 1);
  gl.uniform2f(baseProg.uniforms.uRes, w, h); gl.uniform1f(baseProg.uniforms.uDensity, density);
  gl.uniform1f(baseProg.uniforms.uRowCount, winLen); gl.uniform1f(baseProg.uniforms.uStagger, stagger);
  gl.uniform1f(baseProg.uniforms.uMaxX, contentMaxX); gl.uniform1f(baseProg.uniforms.uCover, htmlInCanvas ? 1 : 0);
  gl.uniform1f(baseProg.uniforms.uScroll, scrollTop); gl.uniform1f(baseProg.uniforms.uWinStart, winStart);
  gl.uniform3f(baseProg.uniforms.uBg, bg[0], bg[1], bg[2]);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  if (!htmlInCanvas || rowsAssembled) return;
  gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE);
  gl.useProgram(pointsProg.program); gl.bindVertexArray(pointVao);
  gl.uniform1i(pointsProg.uniforms.uRowTex, 1); gl.uniform2f(pointsProg.uniforms.uRes, w, h);
  gl.uniform2f(pointsProg.uniforms.uGrid, gridX, winLen); gl.uniform1f(pointsProg.uniforms.uDensity, density);
  gl.uniform1f(pointsProg.uniforms.uStagger, stagger); gl.uniform1f(pointsProg.uniforms.uSpread, Math.max(config.spread, 0));
  gl.uniform1f(pointsProg.uniforms.uGravity, Math.min(Math.max(config.gravity, -1), 1));
  gl.uniform1f(pointsProg.uniforms.uDrift, Math.max(config.drift, 0));
  gl.uniform1f(pointsProg.uniforms.uSwirl, Math.max(config.swirl, 0));
  gl.uniform1f(pointsProg.uniforms.uTime, time);
  gl.uniform1f(pointsProg.uniforms.uFade, Math.min(Math.max(config.fade, 0), 1));
  gl.uniform1f(pointsProg.uniforms.uSize, Math.max(config.size, 0.5));
  gl.uniform1f(pointsProg.uniforms.uDpr, dpr); gl.uniform1f(pointsProg.uniforms.uMaxX, contentMaxX);
  gl.uniform1i(pointsProg.uniforms.uContent, 0); gl.uniform1f(pointsProg.uniforms.uLag, lag);
  gl.uniform1f(pointsProg.uniforms.uScroll, scrollTop); gl.uniform1f(pointsProg.uniforms.uWinStart, winStart);
  gl.drawArrays(gl.POINTS, 0, gridX * winLen);
  gl.bindVertexArray(quadVao); gl.disable(gl.BLEND);
}

export function syncScrollRowsTexture(
  gl: WebGL2RenderingContext,
  rowTex: WebGLTexture,
  rowProgressIn: Float32Array,
  rowWindowIn: Float32Array,
  dt: number, density: number, winStart: number, winLen: number,
  scrollHeight: number, settleCfg: number, reducedMotion: boolean,
  rowTargetFor: (docRowY: number) => number,
) {
  const docRows = Math.max(1, Math.ceil(scrollHeight / density));
  let rowProgress = rowProgressIn;
  if (rowProgress.length !== docRows) {
    const next = new Float32Array(docRows);
    for (let i = 0; i < docRows; i++) next[i] = rowTargetFor((i + 0.5) * density);
    rowProgress = next;
  }
  const rowWindow = rowWindowIn.length !== winLen ? new Float32Array(winLen) : rowWindowIn;
  let rowsAnimating = false, minP = 1;
  const settle = Math.max(settleCfg, 0.05);
  for (let i = 0; i < docRows; i++) {
    const target = rowTargetFor((i + 0.5) * density);
    let p = rowProgress[i];
    const inWin = i >= winStart - 4 && i < winStart + winLen + 4;
    if (p !== target) {
      if (reducedMotion || !inWin) p = target;
      else {
        p = p < target ? Math.min(p + dt / settle, target) : Math.max(p - dt / (settle * 0.6), target);
        if (p !== target) rowsAnimating = true;
      }
      rowProgress[i] = p;
    }
    if (inWin && p < minP) minP = p;
  }
  const rowsAssembled = minP >= 0.9995;
  rowWindow.fill(1);
  const from = Math.min(Math.max(winStart, 0), docRows), to = Math.min(winStart + winLen, docRows);
  if (to > from) rowWindow.set(rowProgress.subarray(from, to), from - winStart);
  gl.bindTexture(gl.TEXTURE_2D, rowTex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, winLen, 1, 0, gl.RED, gl.FLOAT, rowWindow);
  return { rowProgress, rowWindow, rowsAnimating, rowsAssembled };
}
