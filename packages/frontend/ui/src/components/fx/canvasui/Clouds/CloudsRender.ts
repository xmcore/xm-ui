import type { CloudsOptions } from "./CloudsShaders";

export function detectCloudsBaseColor(content: Element, color: CloudsOptions["color"]): [number, number, number] {
  if (color && color !== "auto") return color;
  const probe = document.createElement("canvas");
  probe.width = probe.height = 1;
  const probeCtx = probe.getContext("2d", { willReadFrequently: true });
  if (!probeCtx) return [1, 1, 1];
  let el: Element | null = content;
  while (el) {
    const bg = getComputedStyle(el).backgroundColor;
    if (bg && bg !== "transparent") {
      probeCtx.clearRect(0, 0, 1, 1); probeCtx.fillStyle = bg; probeCtx.fillRect(0, 0, 1, 1);
      const [r, g, b, a] = probeCtx.getImageData(0, 0, 1, 1).data;
      if (a > 0) return [r / 255, g / 255, b / 255];
    }
    el = el.parentElement;
  }
  return [1, 1, 1];
}

export function drawCloudsPasses(
  gl: WebGL2RenderingContext,
  field: { program: WebGLProgram; uniforms: Record<string, WebGLUniformLocation> },
  windPass: { program: WebGLProgram; uniforms: Record<string, WebGLUniformLocation> },
  composite: { program: WebGLProgram; uniforms: Record<string, WebGLUniformLocation> },
  fbo: WebGLFramebuffer | null, fieldTexture: WebGLTexture, contentTexture: WebGLTexture,
  windTextures: WebGLTexture[], windIndexIn: number,
  output: HTMLCanvasElement, content: Element,
  fieldW: number, fieldH: number, contentScaleX: number, contentScaleY: number,
  baseColor: [number, number, number], htmlInCanvas: boolean, hasCapturedContent: boolean,
  time: number, delta: number,
  pointerX: number, pointerY: number, prevPointerX: number, prevPointerY: number, hasPointer: boolean,
  config: Required<CloudsOptions>,
): number {
  let windIndex = windIndexIn;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      fieldTexture,
      0,
    );
    gl.viewport(0, 0, fieldW, fieldH);
    gl.useProgram(field.program);
    gl.uniform2f(field.uniforms.uResolution, fieldW, fieldH);
    gl.uniform2f(
      field.uniforms.uOffset,
      content.scrollLeft / Math.max(content.clientWidth, 1),
      -content.scrollTop / Math.max(content.clientHeight, 1),
    );
    gl.uniform1f(field.uniforms.uTime, time);
    gl.uniform1f(field.uniforms.uScale, Math.max(config.scale, 0.05));
    gl.uniform1f(field.uniforms.uCover, Math.max(config.cover, 0));
    gl.uniform1f(field.uniforms.uDensity, Math.max(config.density, 0));
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    const prevWind = windTextures[windIndex];
    const nextWind = windTextures[1 - windIndex];
    windIndex = 1 - windIndex;
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      nextWind,
      0,
    );
    gl.useProgram(windPass.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, prevWind);
    gl.uniform1i(windPass.uniforms.uPrev, 0);
    gl.uniform2f(windPass.uniforms.uResolution, fieldW, fieldH);
    gl.uniform1f(windPass.uniforms.uDecay, Math.pow(0.5, delta / 0.7));
    const moved = Math.hypot(pointerX - prevPointerX, pointerY - prevPointerY);
    const stamping = hasPointer && moved > 0;
    gl.uniform2f(windPass.uniforms.uA, prevPointerX, prevPointerY);
    gl.uniform2f(windPass.uniforms.uB, pointerX, pointerY);
    gl.uniform1f(
      windPass.uniforms.uRadius,
      Math.max(config.windRadius, 1) / Math.max(output.clientHeight, 1),
    );
    gl.uniform1f(
      windPass.uniforms.uStrength,
      stamping ? Math.min(0.2 + moved * 12, 1) * 0.5 : 0,
    );
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    prevPointerX = pointerX;
    prevPointerY = pointerY;

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, fieldTexture);
    gl.generateMipmap(gl.TEXTURE_2D);

    gl.viewport(0, 0, output.width, output.height);
    gl.useProgram(composite.program);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, fieldTexture);
    gl.uniform1i(composite.uniforms.uField, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, contentTexture);
    gl.uniform1i(composite.uniforms.uContent, 1);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, nextWind);
    gl.uniform1i(composite.uniforms.uWind, 2);
    gl.uniform2f(composite.uniforms.uResolution, output.width, output.height);
    gl.uniform2f(
      composite.uniforms.uContentScale,
      contentScaleX,
      contentScaleY,
    );
    gl.uniform3f(
      composite.uniforms.uBase,
      baseColor[0],
      baseColor[1],
      baseColor[2],
    );
    gl.uniform1f(
      composite.uniforms.uOpacity,
      Math.min(Math.max(config.opacity, 0), 1),
    );
    gl.uniform1f(composite.uniforms.uShading, Math.max(config.shading, 0));
    gl.uniform1f(
      composite.uniforms.uShadow,
      Math.min(Math.max(config.shadow, 0), 1),
    );
    gl.uniform2f(
      composite.uniforms.uShadowShift,
      -config.shadowOffsetX / Math.max(output.clientWidth, 1),
      config.shadowOffsetY / Math.max(output.clientHeight, 1),
    );
    gl.uniform1f(
      composite.uniforms.uShadowLod,
      Math.min(Math.max(config.shadowSoftness, 0), 1) * 4,
    );
    gl.uniform1f(
      composite.uniforms.uWindAmt,
      Math.min(Math.max(config.wind, 0), 1),
    );
    gl.uniform1f(
      composite.uniforms.uRefraction,
      Math.max(config.refraction, 0) / Math.max(output.clientWidth, 1),
    );
    gl.uniform1f(
      composite.uniforms.uFogBlur,
      Math.min(Math.max(config.fogBlur, 0), 1),
    );
    gl.uniform1f(composite.uniforms.uHasContent, hasCapturedContent ? 1 : 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  return windIndex;
}
