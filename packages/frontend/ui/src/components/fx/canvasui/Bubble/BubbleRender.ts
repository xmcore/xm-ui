import type { BubbleOptions } from "./BubbleShaders";

export function drawBubbleFrame(
  gl: WebGL2RenderingContext,
  program: WebGLProgram,
  uniforms: Record<string, WebGLUniformLocation>,
  contentTexture: WebGLTexture,
  output: HTMLCanvasElement,
  config: Required<BubbleOptions>,
  trailX: Float32Array,
  trailY: Float32Array,
  trailData: Float32Array,
  count: number,
  presence: number,
  time: number,
  contentMaxX: number,
  htmlInCanvas: boolean,
) {
  const dpr = output.width / Math.max(output.clientWidth, 1);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, output.width, output.height);
  gl.disable(gl.SCISSOR_TEST);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  if (presence <= 0.004) return;
  const minRes = Math.min(output.width, output.height);
  const headRadius = Math.max(config.size, 4) * dpr * presence;
  const baseRadius = (headRadius * 2) / (minRes * count);
  const blend = Math.max(config.blend, 0.5);
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (let i = 0; i < count; i++) {
    const dx = trailX[i] * dpr, dy = output.height - trailY[i] * dpr;
    trailData[i * 2] = (dx * 2 - output.width) / minRes;
    trailData[i * 2 + 1] = (dy * 2 - output.height) / minRes;
    minX = Math.min(minX, dx); maxX = Math.max(maxX, dx);
    minY = Math.min(minY, dy); maxY = Math.max(maxY, dy);
  }
  const pad = headRadius + ((Math.log(count + 1) / blend) * minRes) / 2 + Math.abs(config.refraction) * dpr * 0.5 + 32 * dpr;
  const sx = Math.max(0, Math.floor(minX - pad)), sy = Math.max(0, Math.floor(minY - pad));
  gl.enable(gl.SCISSOR_TEST);
  gl.scissor(sx, sy, Math.min(output.width - sx, Math.ceil(maxX - minX + pad * 2)), Math.min(output.height - sy, Math.ceil(maxY - minY + pad * 2)));
  gl.useProgram(program);
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, contentTexture);
  gl.uniform1i(uniforms.uContent, 0);
  gl.uniform2f(uniforms.uResolution, output.width, output.height);
  gl.uniform1f(uniforms.uMaxX, contentMaxX);
  gl.uniform1f(uniforms.uDpr, dpr);
  gl.uniform1f(uniforms.uTime, time);
  gl.uniform1f(uniforms.uHasContent, htmlInCanvas ? 1 : 0);
  gl.uniform1i(uniforms.uCount, count);
  gl.uniform2fv(uniforms["uTrail[0]"], trailData);
  gl.uniform1f(uniforms.uBaseRadius, baseRadius);
  gl.uniform1f(uniforms.uBlend, blend);
  gl.uniform1f(uniforms.uRefraction, config.refraction);
  gl.uniform1f(uniforms.uDispersion, Math.max(config.dispersion, 0));
  gl.uniform1f(uniforms.uFrost, Math.min(Math.max(config.frost, 0), 1));
  gl.uniform1f(uniforms.uShine, Math.max(config.shine, 0));
  gl.uniform1f(uniforms.uRim, Math.min(Math.max(config.rim, 0), 2));
  gl.uniform1f(uniforms.uIridescence, Math.max(config.iridescence, 0));
  gl.uniform1f(uniforms.uIntensity, Math.max(config.intensity, 0));
  gl.uniform3f(uniforms.uTint, config.tint[0], config.tint[1], config.tint[2]);
  gl.uniform1f(uniforms.uTintStrength, Math.min(Math.max(config.tintStrength, 0), 1));
  gl.uniform3f(uniforms.uColorA, config.colorA[0], config.colorA[1], config.colorA[2]);
  gl.uniform3f(uniforms.uColorB, config.colorB[0], config.colorB[1], config.colorB[2]);
  gl.uniform1f(uniforms.uFallbackAlpha, Math.min(Math.max(config.fallbackOpacity, 0), 1));
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.disable(gl.SCISSOR_TEST);
}
