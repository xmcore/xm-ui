import { NODES, SEG, BLEED, type ClothOptions } from "./ClothShaders";

export function detectClothBacking(content: Element, color: ClothOptions["backing"]): [number, number, number] {
  if (color && color !== "auto") return color;
  const probe = document.createElement("canvas");
  probe.width = probe.height = 1;
  const pCtx = probe.getContext("2d", { willReadFrequently: true });
  let lum = 1;
  if (pCtx) {
    let el: Element | null = content;
    while (el) {
      const bg = getComputedStyle(el).backgroundColor;
      if (bg && bg !== "transparent") {
        pCtx.clearRect(0, 0, 1, 1); pCtx.fillStyle = bg; pCtx.fillRect(0, 0, 1, 1);
        const [r, g, b, a] = pCtx.getImageData(0, 0, 1, 1).data;
        if (a > 0) { lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; break; }
      }
      el = el.parentElement;
    }
  }
  return lum > 0.5 ? [0.92, 0.92, 0.92] : [0.12, 0.12, 0.12];
}

export function createClothMesh(gl: WebGL2RenderingContext) {
  const gridVerts = new Float32Array(NODES * NODES * 2);
  for (let y = 0; y < NODES; y++) {
    for (let x = 0; x < NODES; x++) {
      const i = (y * NODES + x) * 2;
      gridVerts[i] = x / SEG;
      gridVerts[i + 1] = y / SEG;
    }
  }
  const gridIndices = new Uint32Array(SEG * SEG * 6);
  let offset = 0;
  for (let y = 0; y < SEG; y++) {
    for (let x = 0; x < SEG; x++) {
      const a = y * NODES + x;
      const b = a + 1;
      const c = a + NODES;
      const d = c + 1;
      gridIndices[offset++] = a;
      gridIndices[offset++] = c;
      gridIndices[offset++] = b;
      gridIndices[offset++] = b;
      gridIndices[offset++] = c;
      gridIndices[offset++] = d;
    }
  }

  const clothVao = gl.createVertexArray();
  gl.bindVertexArray(clothVao);
  const gridBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, gridBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, gridVerts, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const dataBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, dataBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, NODES * NODES * 4 * 4, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 0, 0);
  const offsetBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, offsetBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, NODES * NODES * 2 * 4, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(2);
  gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 0, 0);
  const indexBuffer = gl.createBuffer();
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, gridIndices, gl.STATIC_DRAW);
  gl.bindVertexArray(null);


  return { clothVao, gridBuffer, dataBuffer, offsetBuffer, indexBuffer, indexCount: gridIndices.length };
}

export function drawClothFrame(
  gl: WebGL2RenderingContext,
  cloth: { program: WebGLProgram; uniforms: Record<string, WebGLUniformLocation> },
  shadow: { program: WebGLProgram; uniforms: Record<string, WebGLUniformLocation> },
  clothVao: WebGLVertexArrayObject | null,
  dataBuffer: WebGLBuffer | null, offsetBuffer: WebGLBuffer | null,
  vertexData: Float32Array, offsetData: Float32Array, indexCount: number,
  contentTexture: WebGLTexture, output: HTMLCanvasElement,
  wrapW: number, wrapH: number, config: Required<ClothOptions>,
  backingRgb: [number, number, number], contentMaxX: number,
) {
    const resW = Math.max(wrapW, 1);
    const resH = Math.max(wrapH, 1);
    const outW = Math.max(output.clientWidth, 1);
    const outH = Math.max(output.clientHeight, 1);
    const light = Math.min(Math.max(config.light, 0), 1);
    const radius = Math.max(config.cornerRadius, 0);
    const shadowAlpha = Math.min(Math.max(config.shadow, 0), 1);
    const lum =
      0.299 * backingRgb[0] + 0.587 * backingRgb[1] + 0.114 * backingRgb[2];
    const dark = Math.min(Math.max((0.5 - lum) / 0.35, 0), 1);

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, output.width, output.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    gl.bindVertexArray(clothVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, dataBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, vertexData);
    gl.bindBuffer(gl.ARRAY_BUFFER, offsetBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, offsetData);

    gl.useProgram(shadow.program);
    gl.uniform2f(shadow.uniforms.uRes, resW, resH);
    gl.uniform2f(shadow.uniforms.uOut, outW, outH);
    gl.uniform1f(shadow.uniforms.uBleed, BLEED);
    gl.uniform1f(shadow.uniforms.uShadow, shadowAlpha);
    gl.uniform1f(shadow.uniforms.uRadius, radius);
    gl.uniform1f(shadow.uniforms.uDark, dark);
    gl.drawElements(gl.TRIANGLES, indexCount, gl.UNSIGNED_INT, 0);

    gl.useProgram(cloth.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, contentTexture);
    gl.uniform1i(cloth.uniforms.uContent, 0);
    gl.uniform2f(cloth.uniforms.uRes, resW, resH);
    gl.uniform2f(cloth.uniforms.uOut, outW, outH);
    gl.uniform1f(cloth.uniforms.uBleed, BLEED);
    gl.uniform1f(cloth.uniforms.uFocal, Math.max(config.perspective, 200));
    gl.uniform1f(cloth.uniforms.uMaxX, contentMaxX);
    gl.uniform1f(cloth.uniforms.uLight, light);
    gl.uniform1f(cloth.uniforms.uSheen, Math.max(config.sheen, 0));
    gl.uniform1f(cloth.uniforms.uRadius, radius);
    gl.uniform1f(cloth.uniforms.uDark, dark);
    gl.uniform3f(
      cloth.uniforms.uBacking,
      backingRgb[0],
      backingRgb[1],
      backingRgb[2],
    );
    gl.drawElements(gl.TRIANGLES, indexCount, gl.UNSIGNED_INT, 0);
    gl.bindVertexArray(null);
}

