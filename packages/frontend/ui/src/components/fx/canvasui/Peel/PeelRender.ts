import { SIDE_INDEX, type PeelOptions } from "./PeelShaders";

export function detectShineColor(content: Element, shineColor: PeelOptions["shineColor"]): [number, number, number] {
  if (shineColor && shineColor !== "auto") return shineColor;
  const probe = document.createElement("canvas");
  probe.width = probe.height = 1;
  const probeCtx = probe.getContext("2d", { willReadFrequently: true });
  let luminance = 1;
  if (probeCtx) {
    let el: Element | null = content;
    while (el) {
      const bg = getComputedStyle(el).backgroundColor;
      if (bg && bg !== "transparent") {
        probeCtx.clearRect(0, 0, 1, 1);
        probeCtx.fillStyle = bg;
        probeCtx.fillRect(0, 0, 1, 1);
        const [r, g, b, a] = probeCtx.getImageData(0, 0, 1, 1).data;
        if (a > 0) { luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; break; }
      }
      el = el.parentElement;
    }
  }
  return luminance > 0.5 ? [0, 0, 0] : [1, 1, 1];
}

export function drawPeelFrame(
  gl: WebGL2RenderingContext,
  sheet: { program: WebGLProgram; uniforms: Record<string, WebGLUniformLocation> },
  sheetVao: WebGLVertexArrayObject | null,
  contentTexture: WebGLTexture,
  output: HTMLCanvasElement,
  config: Required<PeelOptions>,
  peelA: number,
  shineRgb: [number, number, number],
  pointerSu: number,
  pointerSv: number,
  contentMaxX: number,
  gridIndicesLen: number,
) {
  const w = Math.max(output.clientWidth, 1), h = Math.max(output.clientHeight, 1);
  const side = SIDE_INDEX[config.side] ?? 0;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, output.width, output.height);
  gl.clearColor(0, 0, 0, 0); gl.clearDepth(1);
  gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  gl.useProgram(sheet.program);
  gl.bindVertexArray(sheetVao);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, contentTexture);
  gl.uniform1i(sheet.uniforms.uContent, 0);
  gl.uniform2f(sheet.uniforms.uRes, w, h);
  gl.uniform1f(sheet.uniforms.uSide, side);
  gl.uniform1f(sheet.uniforms.uPeel, peelA);
  gl.uniform1f(sheet.uniforms.uReveal, Math.max(config.reveal, 0));
  gl.uniform1f(sheet.uniforms.uCurl, Math.max(config.curl, 1));
  gl.uniform1f(sheet.uniforms.uBow, config.bow);
  gl.uniform1f(sheet.uniforms.uFocal, Math.max(config.perspective, 200));
  gl.uniform1f(sheet.uniforms.uShade, config.shade);
  gl.uniform1f(sheet.uniforms.uZone, Math.max(config.zone, 1));
  gl.uniform1f(sheet.uniforms.uBulge, Math.max(config.bulge, 0));
  gl.uniform1f(sheet.uniforms.uShine, Math.max(config.shine, 0));
  gl.uniform3f(sheet.uniforms.uShineColor, shineRgb[0], shineRgb[1], shineRgb[2]);
  gl.uniform1f(sheet.uniforms.uCross, side < 1.5 ? h : w);
  gl.uniform1f(sheet.uniforms.uSpan, config.shineDistance > 0 ? config.shineDistance : side < 1.5 ? w : h);
  gl.uniform2f(sheet.uniforms.uPointer, pointerSu, pointerSv);
  gl.uniform1f(sheet.uniforms.uMaxX, contentMaxX);
  gl.drawElements(gl.TRIANGLES, gridIndicesLen, gl.UNSIGNED_INT, 0);
  gl.bindVertexArray(null);
  gl.disable(gl.DEPTH_TEST);
}

export function createPeelSheetMesh(gl: WebGL2RenderingContext, seg: number) {
  const gridVerts = new Float32Array((seg + 1) * (seg + 1) * 2);
  let offset = 0;
  for (let row = 0; row <= seg; row++) {
    for (let col = 0; col <= seg; col++) {
      gridVerts[offset++] = col / seg;
      gridVerts[offset++] = row / seg;
    }
  }
  const gridIndices = new Uint32Array(seg * seg * 6);
  offset = 0;
  for (let row = 0; row < seg; row++) {
    for (let col = 0; col < seg; col++) {
      const a = row * (seg + 1) + col, b = a + 1, c = a + seg + 1, d = c + 1;
      gridIndices[offset++] = a; gridIndices[offset++] = c; gridIndices[offset++] = b;
      gridIndices[offset++] = b; gridIndices[offset++] = c; gridIndices[offset++] = d;
    }
  }
  const sheetVao = gl.createVertexArray();
  gl.bindVertexArray(sheetVao);
  const gridBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, gridBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, gridVerts, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const indexBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, gridIndices, gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  return { sheetVao, gridBuffer, indexBuffer, indexCount: gridIndices.length };
}
